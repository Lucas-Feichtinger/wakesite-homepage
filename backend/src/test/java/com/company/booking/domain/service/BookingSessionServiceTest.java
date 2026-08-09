package com.company.booking.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.BookingTicket;
import com.company.booking.domain.model.ScheduledSession;
import com.company.booking.domain.model.SessionType;
import com.company.booking.domain.repository.BookingRepository;
import com.company.booking.domain.repository.BookingTicketRepository;
import com.company.booking.domain.repository.ScheduledSessionRepository;
import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.booking.interfaces.rest.dto.LiftRentalRequest;
import com.company.booking.interfaces.rest.dto.SessionBookingDetail;
import com.company.booking.interfaces.rest.dto.SessionBookingRequest;
import com.company.booking.interfaces.rest.dto.TicketGearRequest;
import com.company.pricing.domain.repository.ProductOrderRepository;
import com.company.pricing.domain.repository.ProductRepository;
import com.company.pricing.domain.service.CouponService;
import com.company.pricing.domain.service.PriceService;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class BookingSessionServiceTest {

    @Mock
    private ScheduledSessionRepository sessionRepository;
    @Mock
    private SessionTypeRepository sessionTypeRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private BookingTicketRepository bookingTicketRepository;
    @Mock
    private AuthenticationRepository authenticationRepository;
    @Mock
    private BookingConfirmationMailer confirmationMailer;
    @Mock
    private ProductOrderRepository productOrderRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private CouponService couponService;
    @Mock
    private PriceService priceService;

    private BookingSessionService service;

    private static final UUID SHARED_TYPE_ID = UUID.randomUUID();
    private static final UUID RENTAL_TYPE_ID = UUID.randomUUID();

    @BeforeEach
    void setUp() {
        service = new BookingSessionService(sessionRepository, sessionTypeRepository, bookingRepository,
                bookingTicketRepository, authenticationRepository, confirmationMailer, productOrderRepository,
                productRepository, couponService, priceService);
    }

    private SessionType sharedSessionType() {
        SessionType type = new SessionType();
        type.setId(SHARED_TYPE_ID);
        type.setCode("SESSION");
        type.setPriceAdult(new BigDecimal("50.00"));
        type.setPriceChild(new BigDecimal("30.00"));
        return type;
    }

    private SessionType rentalSessionType() {
        SessionType type = new SessionType();
        type.setId(RENTAL_TYPE_ID);
        type.setCode("RENTAL");
        type.setPriceAdult(new BigDecimal("100.00"));
        type.setPriceChild(new BigDecimal("100.00"));
        return type;
    }

    private ScheduledSession activeSession(UUID typeId, int capacity, int bookedCount) {
        ScheduledSession session = new ScheduledSession();
        session.setId(UUID.randomUUID());
        session.setSessionTypeId(typeId);
        session.setStartTime(LocalDateTime.now().plusDays(1));
        session.setEndTime(LocalDateTime.now().plusDays(1).plusHours(1));
        session.setCapacity(capacity);
        session.setBookedCount(bookedCount);
        session.setStatus("ACTIVE");
        return session;
    }

    private User customer() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("customer@example.com");
        return user;
    }

    private void stubExistingSessionSaves() {
        when(sessionRepository.update(any())).thenAnswer(inv -> inv.getArgument(0));
        when(bookingRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
    }

    private void stubNewSessionSaves() {
        when(sessionRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        stubExistingSessionSaves();
    }

    @Test
    void book_throwsConflictWhenSessionNotActive() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 10, 0);
        session.setStatus("CANCELLED");
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));

        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 1, false, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.book(session.getId(), "customer@example.com", request));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void book_throwsConflictWhenSessionNotPublic() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 10, 0);
        session.setIsPublic(false);
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));

        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 1, false, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.book(session.getId(), "customer@example.com", request));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void book_exclusiveOnNonRentalType_throwsBadRequest() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 10, 0);
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));

        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 1, true, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.book(session.getId(), "customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void book_sharedBooking_emptyTickets_throwsBadRequest() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 10, 0);
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionTypeRepository.findByCode("SESSION")).thenReturn(Optional.of(type));

        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 1, false, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.book(session.getId(), "customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void book_sharedBooking_invalidBoardChoice_throwsBadRequest() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 10, 0);
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionTypeRepository.findByCode("SESSION")).thenReturn(Optional.of(type));

        List<TicketGearRequest> tickets = List.of(new TicketGearRequest("supreme", false, false, false, "ADULT"));
        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 1, false, tickets, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.book(session.getId(), "customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void book_sharedBooking_conflictWhenExclusiveBookingExists() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 10, 0);
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionTypeRepository.findByCode("SESSION")).thenReturn(Optional.of(type));
        when(bookingRepository.existsByScheduledSessionIdAndExclusive(session.getId(), true)).thenReturn(true);

        List<TicketGearRequest> tickets = List.of(new TicketGearRequest("none", false, false, false, "ADULT"));
        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 1, false, tickets, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.book(session.getId(), "customer@example.com", request));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void book_sharedBooking_conflictWhenCapacityExceeded() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 2, 2);
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionTypeRepository.findByCode("SESSION")).thenReturn(Optional.of(type));
        when(bookingRepository.existsByScheduledSessionIdAndExclusive(session.getId(), true)).thenReturn(false);

        List<TicketGearRequest> tickets = List.of(new TicketGearRequest("none", false, false, false, "ADULT"));
        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 1, false, tickets, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.book(session.getId(), "customer@example.com", request));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void book_sharedBooking_conflictWhenRentalOverlapBlocksCapacity() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 4, 0);
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionTypeRepository.findByCode("SESSION")).thenReturn(Optional.of(type));
        when(bookingRepository.existsByScheduledSessionIdAndExclusive(session.getId(), true)).thenReturn(false);

        ScheduledSession exclusiveRental = activeSession(RENTAL_TYPE_ID, 4, 4);
        exclusiveRental.setStartTime(session.getStartTime());
        exclusiveRental.setEndTime(session.getEndTime());
        when(sessionRepository.findExclusiveOverlapping(session.getStartTime(), session.getEndTime()))
                .thenReturn(List.of(exclusiveRental));

        List<TicketGearRequest> tickets = List.of(
                new TicketGearRequest("none", false, false, false, "ADULT"),
                new TicketGearRequest("none", false, false, false, "ADULT"),
                new TicketGearRequest("none", false, false, false, "ADULT"));
        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 3, false, tickets, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.book(session.getId(), "customer@example.com", request));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void findBetween_appliesDynamicRentalBlockToOverlappingSharedSession() {
        LocalDate day = LocalDate.now().plusDays(1);
        ScheduledSession sharedSession = activeSession(SHARED_TYPE_ID, 12, 3);
        SessionType type = sharedSessionType();

        ScheduledSession exclusiveRental = activeSession(RENTAL_TYPE_ID, 4, 4);
        exclusiveRental.setStartTime(sharedSession.getStartTime());
        exclusiveRental.setEndTime(sharedSession.getEndTime());

        when(sessionRepository.findBetween(any(), any())).thenReturn(List.of(sharedSession));
        when(sessionRepository.findExclusiveOverlapping(any(), any())).thenReturn(List.of(exclusiveRental));
        when(sessionTypeRepository.findAll()).thenReturn(List.of(type));

        List<ScheduledSession> result = service.findBetween(day, day);

        assertEquals(1, result.size());
        assertEquals(5, result.get(0).getBookedCount());
    }

    @Test
    void findBetween_excludesRentalSessionsFromResults() {
        LocalDate day = LocalDate.now().plusDays(1);
        ScheduledSession sharedSession = activeSession(SHARED_TYPE_ID, 12, 3);
        SessionType sharedType = sharedSessionType();

        ScheduledSession exclusiveRental = activeSession(RENTAL_TYPE_ID, 4, 4);
        SessionType rentalType = rentalSessionType();

        when(sessionRepository.findBetween(any(), any()))
                .thenReturn(List.of(sharedSession, exclusiveRental));
        when(sessionRepository.findExclusiveOverlapping(any(), any())).thenReturn(List.of(exclusiveRental));
        when(sessionTypeRepository.findAll()).thenReturn(List.of(sharedType, rentalType));

        List<ScheduledSession> result = service.findBetween(day, day);

        assertEquals(1, result.size());
        assertEquals(sharedSession.getId(), result.get(0).getId());
    }

    @Test
    void book_sharedBooking_computesServerSideAmountAndRedeemsCoupon() {
        ScheduledSession session = activeSession(SHARED_TYPE_ID, 10, 0);
        SessionType type = sharedSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(SHARED_TYPE_ID)).thenReturn(Optional.of(type));
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionTypeRepository.findByCode("SESSION")).thenReturn(Optional.of(type));
        when(bookingRepository.existsByScheduledSessionIdAndExclusive(session.getId(), true)).thenReturn(false);
        when(priceService.getGearAddonAmount(anyString(), anyBoolean(), anyBoolean(), anyBoolean())).thenReturn(BigDecimal.ZERO);
        stubExistingSessionSaves();

        List<TicketGearRequest> tickets = List.of(
                new TicketGearRequest("none", false, false, false, "ADULT"),
                new TicketGearRequest("none", false, false, false, "CHILD"));
        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", 2, false, tickets, "SAVE10");

        service.book(session.getId(), "customer@example.com", request);

        ArgumentCaptor<BigDecimal> amountCaptor = ArgumentCaptor.forClass(BigDecimal.class);
        verify(couponService).redeem(eq("SAVE10"), amountCaptor.capture(), amountCaptor.capture(), any());
        // 50.00 (adult) + 30.00 (child) = 80.00
        assertEquals(0, new BigDecimal("80.00").compareTo(amountCaptor.getAllValues().get(0)));
        verify(bookingTicketRepository).saveAll(any());
        verify(confirmationMailer).sendConfirmation(any(), any(), any());
    }

    @Test
    void book_exclusiveBooking_computesRentalAmountAndRedeemsCoupon() {
        ScheduledSession session = activeSession(RENTAL_TYPE_ID, 6, 0);
        session.setStartTime(LocalDateTime.now().plusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0));
        session.setEndTime(session.getStartTime().plusHours(3));
        SessionType type = rentalSessionType();
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionTypeRepository.findById(RENTAL_TYPE_ID)).thenReturn(Optional.of(type));
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionTypeRepository.findByCode("RENTAL")).thenReturn(Optional.of(type));
        when(priceService.getRentalExtraHourPrice()).thenReturn(new BigDecimal("95.00"));
        when(priceService.getGearAddonAmount(anyString(), anyBoolean(), anyBoolean(), anyBoolean())).thenReturn(BigDecimal.ZERO);
        stubExistingSessionSaves();

        List<TicketGearRequest> tickets = List.of(new TicketGearRequest("none", false, false, false, "ADULT"));
        SessionBookingRequest request = new SessionBookingRequest("Jane", "12345", null, true, tickets, "GUT-1");

        service.book(session.getId(), "customer@example.com", request);

        ArgumentCaptor<BigDecimal> amountCaptor = ArgumentCaptor.forClass(BigDecimal.class);
        verify(couponService).redeem(eq("GUT-1"), amountCaptor.capture(), amountCaptor.capture(), any());
        // 100.00 base + 2 extra hours * 95.00 = 290.00
        assertEquals(0, new BigDecimal("290.00").compareTo(amountCaptor.getAllValues().get(0)));
    }

    @Test
    void bookLiftRental_nullTimes_throwsBadRequest() {
        LiftRentalRequest request = new LiftRentalRequest(null, null, "Jane", "12345", null, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.bookLiftRental("customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void bookLiftRental_endBeforeStart_throwsBadRequest() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(12).withMinute(0).withSecond(0).withNano(0);
        LiftRentalRequest request = new LiftRentalRequest(start, start.minusHours(1), "Jane", "12345", null, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.bookLiftRental("customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void bookLiftRental_notOnHourBoundary_throwsBadRequest() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(12).withMinute(15).withSecond(0).withNano(0);
        LiftRentalRequest request = new LiftRentalRequest(start, start.plusHours(1), "Jane", "12345", null, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.bookLiftRental("customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void bookLiftRental_differentDays_throwsBadRequest() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(19).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime end = start.plusDays(1).withHour(9).withMinute(0);
        LiftRentalRequest request = new LiftRentalRequest(start, end, "Jane", "12345", null, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.bookLiftRental("customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void bookLiftRental_outsideOpeningHours_throwsBadRequest() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(7).withMinute(0).withSecond(0).withNano(0);
        LiftRentalRequest request = new LiftRentalRequest(start, start.plusHours(1), "Jane", "12345", null, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.bookLiftRental("customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void bookLiftRental_notInFuture_throwsBadRequest() {
        LocalDateTime start = LocalDateTime.now().minusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0);
        LiftRentalRequest request = new LiftRentalRequest(start, start.plusHours(1), "Jane", "12345", null, List.of(), null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.bookLiftRental("customer@example.com", request));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void bookLiftRental_noCapacity_throwsConflict() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime end = start.plusHours(1);
        List<TicketGearRequest> tickets = List.of(new TicketGearRequest("none", false, false, false, "ADULT"));
        LiftRentalRequest request = new LiftRentalRequest(start, end, "Jane", "12345", null, tickets, null);

        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionRepository.countExclusiveOverlaps(start, end)).thenReturn(2L);
        when(sessionRepository.sumSharedRidersOverlapping(start, end)).thenReturn(0L);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.bookLiftRental("customer@example.com", request));
        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
    }

    @Test
    void getSessionBookings_returnsBookingsWithTickets() {
        UUID sessionId = UUID.randomUUID();

        Booking booking = new Booking();
        booking.setId(UUID.randomUUID());
        booking.setScheduledSessionId(sessionId);
        booking.setContactName("Jane");
        booking.setContactPhone("12345");
        booking.setPartySize(1);
        booking.setExclusive(false);
        booking.setStatus("CONFIRMED");
        booking.setCreatedAt(LocalDateTime.now());

        BookingTicket ticket = new BookingTicket();
        ticket.setTicketNumber(1);
        ticket.setBoardChoice("beginner");
        ticket.setWetsuit(true);
        ticket.setCoaching(false);
        ticket.setFoil(false);
        ticket.setTicketType("ADULT");

        when(bookingRepository.findByScheduledSessionId(sessionId)).thenReturn(List.of(booking));
        when(bookingTicketRepository.findByBookingId(booking.getId())).thenReturn(List.of(ticket));

        List<SessionBookingDetail> result = service.getSessionBookings(sessionId);

        assertEquals(1, result.size());
        SessionBookingDetail detail = result.get(0);
        assertEquals(booking.getId(), detail.bookingId());
        assertEquals("Jane", detail.contactName());
        assertEquals(1, detail.tickets().size());
        assertEquals("beginner", detail.tickets().get(0).boardChoice());
    }

    @Test
    void bookLiftRental_success_computesExtraHourSurcharge() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime end = start.plusHours(4);
        List<TicketGearRequest> tickets = List.of(new TicketGearRequest("none", false, false, false, "ADULT"));
        LiftRentalRequest request = new LiftRentalRequest(start, end, "Jane", "12345", "left", tickets, "GUT-2");

        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionRepository.countExclusiveOverlaps(start, end)).thenReturn(0L);
        when(sessionRepository.sumSharedRidersOverlapping(start, end)).thenReturn(0L);
        SessionType rentalType = rentalSessionType();
        when(sessionTypeRepository.findByCode("RENTAL")).thenReturn(Optional.of(rentalType));
        when(sessionTypeRepository.findById(RENTAL_TYPE_ID)).thenReturn(Optional.of(rentalType));
        when(priceService.getRentalExtraHourPrice()).thenReturn(new BigDecimal("95.00"));
        when(priceService.getGearAddonAmount(anyString(), anyBoolean(), anyBoolean(), anyBoolean())).thenReturn(BigDecimal.ZERO);
        stubNewSessionSaves();

        service.bookLiftRental("customer@example.com", request);

        ArgumentCaptor<BigDecimal> amountCaptor = ArgumentCaptor.forClass(BigDecimal.class);
        verify(couponService).redeem(eq("GUT-2"), amountCaptor.capture(), amountCaptor.capture(), any());
        // 100.00 base + 3 extra hours * 95.00 = 385.00
        assertEquals(0, new BigDecimal("385.00").compareTo(amountCaptor.getAllValues().get(0)));
    }

    @Test
    void bookLiftRental_success_doesNotMutateSharedSessionCapacity() {
        LocalDateTime start = LocalDateTime.now().plusDays(1).withHour(10).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime end = start.plusHours(1);
        List<TicketGearRequest> tickets = List.of(new TicketGearRequest("none", false, false, false, "ADULT"));
        LiftRentalRequest request = new LiftRentalRequest(start, end, "Jane", "12345", null, tickets, null);

        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(customer()));
        when(sessionRepository.countExclusiveOverlaps(start, end)).thenReturn(0L);
        when(sessionRepository.sumSharedRidersOverlapping(start, end)).thenReturn(0L);
        SessionType rentalType = rentalSessionType();
        when(sessionTypeRepository.findByCode("RENTAL")).thenReturn(Optional.of(rentalType));
        when(sessionTypeRepository.findById(RENTAL_TYPE_ID)).thenReturn(Optional.of(rentalType));
        stubNewSessionSaves();

        service.bookLiftRental("customer@example.com", request);

        // capacity blocking is now computed dynamically at read time, not mutated on write
        verify(sessionRepository, times(1)).update(any());
    }
}
