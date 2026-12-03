package com.company.booking.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.BookingTicket;
import com.company.booking.domain.model.ScheduledSession;
import com.company.booking.domain.repository.BookingRepository;
import com.company.booking.domain.repository.BookingTicketRepository;
import com.company.booking.domain.repository.ScheduledSessionRepository;
import com.company.booking.domain.repository.SessionTypeRepository;
import com.company.booking.interfaces.rest.dto.AssignEmployeesRequest;
import com.company.booking.interfaces.rest.dto.SessionBookingDetail;
import com.company.booking.interfaces.rest.dto.SessionUpdateRequest;
import com.company.pricing.domain.service.PriceService;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class SessionAdminServiceTest {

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
    private PriceService priceService;
    @Mock
    private BookingCancellationService bookingCancellationService;

    private AvailabilityService availabilityService;
    private SessionAdminService sessionAdminService;

    @BeforeEach
    void setUp() {
        availabilityService = new AvailabilityService(sessionRepository, sessionTypeRepository, priceService);
        sessionAdminService = new SessionAdminService(sessionRepository, bookingRepository, bookingTicketRepository,
                authenticationRepository, availabilityService, bookingCancellationService);
    }

    private ScheduledSession deletedSession() {
        ScheduledSession session = new ScheduledSession();
        session.setId(UUID.randomUUID());
        session.setSessionTypeId(UUID.randomUUID());
        session.setDeletedAt(LocalDateTime.now().minusDays(1));
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        return session;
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

        List<SessionBookingDetail> result = sessionAdminService.getSessionBookings(sessionId);

        assertEquals(1, result.size());
        SessionBookingDetail detail = result.get(0);
        assertEquals(booking.getId(), detail.bookingId());
        assertEquals("Jane", detail.contactName());
        assertEquals(1, detail.tickets().size());
        assertEquals("beginner", detail.tickets().get(0).boardChoice());
    }

    // ---- B7: soft-deleted sessions ----

    @Test
    void update_softDeletedSession_throwsNotFound() {
        ScheduledSession session = deletedSession();
        SessionUpdateRequest request = new SessionUpdateRequest("T", "SESSION", null,
                LocalDateTime.now().plusDays(1), null, null, null, null, null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> sessionAdminService.update(session.getId(), request));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        verify(sessionRepository, never()).update(any());
    }

    @Test
    void delete_softDeletedSession_throwsNotFound() {
        ScheduledSession session = deletedSession();

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> sessionAdminService.delete(session.getId()));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        verify(sessionRepository, never()).update(any());
    }

    @Test
    void assignEmployees_softDeletedSession_throwsNotFound() {
        ScheduledSession session = deletedSession();
        AssignEmployeesRequest request = new AssignEmployeesRequest(Set.of(UUID.randomUUID()));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> sessionAdminService.assignEmployees(session.getId(), request));
        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        verify(sessionRepository, never()).update(any());
    }

    @Test
    void delete_activeSession_setsDeletedAt() {
        ScheduledSession session = new ScheduledSession();
        session.setId(UUID.randomUUID());
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));

        sessionAdminService.delete(session.getId());

        verify(sessionRepository).update(session);
        assertEquals(true, session.getDeletedAt() != null);
    }

    // ---- L-05: cascade ----

    private ScheduledSession sessionWithStatus(String status) {
        ScheduledSession session = new ScheduledSession();
        session.setId(UUID.randomUUID());
        session.setSessionTypeId(UUID.randomUUID());
        session.setStatus(status);
        session.setBookedCount(5);
        session.setCapacity(12);
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
        when(sessionRepository.update(session)).thenReturn(session);
        return session;
    }

    private void stubType(ScheduledSession session) {
        com.company.booking.domain.model.SessionType type = new com.company.booking.domain.model.SessionType();
        type.setId(session.getSessionTypeId());
        type.setCode("SESSION");
        when(sessionTypeRepository.findByCode("SESSION")).thenReturn(Optional.of(type));
    }

    private SessionUpdateRequest updateTo(String status) {
        // (title, sessionType, description, startTime, endTime, capacity, bookedCount, status, isPublic)
        return new SessionUpdateRequest("T", "SESSION", null, LocalDateTime.now().plusDays(3), null, null, 5, status, null);
    }

    @Test
    void update_toCancelled_cascadesAndZeroesBookedCount() {
        ScheduledSession session = sessionWithStatus("ACTIVE");
        stubType(session);

        sessionAdminService.update(session.getId(), updateTo("CANCELLED"));

        verify(bookingCancellationService).cancelAllForSession(session);
        assertEquals(0, session.getBookedCount());
        assertEquals("CANCELLED", session.getStatus());
        verify(sessionRepository).update(session);
    }

    @Test
    void update_cancelledToCancelled_doesNotCascadeAgain() {
        ScheduledSession session = sessionWithStatus("CANCELLED");
        stubType(session);

        sessionAdminService.update(session.getId(), updateTo("CANCELLED"));

        verify(bookingCancellationService, never()).cancelAllForSession(any());
    }

    @Test
    void update_otherStatus_doesNotCascade() {
        ScheduledSession session = sessionWithStatus("ACTIVE");
        stubType(session);

        sessionAdminService.update(session.getId(), updateTo("FULL"));

        verify(bookingCancellationService, never()).cancelAllForSession(any());
    }

    @Test
    void delete_cascadesBeforeSoftDelete() {
        ScheduledSession session = sessionWithStatus("ACTIVE");

        sessionAdminService.delete(session.getId());

        verify(bookingCancellationService).cancelAllForSession(session);
        assertEquals(true, session.getDeletedAt() != null);
    }
}
