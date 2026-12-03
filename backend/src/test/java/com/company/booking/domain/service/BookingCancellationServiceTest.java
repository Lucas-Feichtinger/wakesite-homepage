package com.company.booking.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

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
import com.company.authentication.domain.service.AccountService;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.BookingCancelledEvent;
import com.company.booking.domain.model.ScheduledSession;
import com.company.booking.domain.repository.BookingRepository;
import com.company.booking.domain.repository.ScheduledSessionRepository;
import com.company.pricing.domain.service.CouponService;

import io.micronaut.context.event.ApplicationEventPublisher;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class BookingCancellationServiceTest {

    private static final String EMAIL = "jane@example.com";
    private static final String DEADLINE_MSG = "The cancellation deadline has passed. Please contact us to cancel.";

    @Mock
    private ScheduledSessionRepository sessionRepository;
    @Mock
    private BookingRepository bookingRepository;
    @Mock
    private AuthenticationRepository authenticationRepository;
    @Mock
    private CouponService couponService;
    @Mock
    private ApplicationEventPublisher<BookingCancelledEvent> publisher;

    private BookingCancellationService service;
    private User customer;
    private ScheduledSession session;
    private Booking booking;

    @BeforeEach
    void setUp() {
        service = new BookingCancellationService(sessionRepository, bookingRepository,
                new AccountService(authenticationRepository, null), authenticationRepository, couponService, publisher);

        customer = new User();
        customer.setId(UUID.randomUUID());
        customer.setEmail(EMAIL);

        session = new ScheduledSession();
        session.setId(UUID.randomUUID());
        session.setStartTime(LocalDateTime.now().plusDays(10));
        session.setEndTime(LocalDateTime.now().plusDays(10).plusHours(2));
        session.setCapacity(10);
        session.setBookedCount(6);
        session.setStatus("ACTIVE");

        booking = new Booking();
        booking.setId(UUID.randomUUID());
        booking.setScheduledSessionId(session.getId());
        booking.setCustomerId(customer.getId());
        booking.setPartySize(2);
        booking.setExclusive(false);
        booking.setStatus("CONFIRMED");
    }

    /** Stubs only what the customer path needs; lenient-free: callers use the stubs they need. */
    private void stubOwn() {
        when(authenticationRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(booking.getId())).thenReturn(Optional.of(booking));
    }

    private void stubSession() {
        when(sessionRepository.findById(session.getId())).thenReturn(Optional.of(session));
    }

    private HttpStatusException cancelOwnExpectingError() {
        return assertThrows(HttpStatusException.class, () -> service.cancelOwnBooking(booking.getId(), EMAIL));
    }

    // ---- customer path ----

    @Test
    void cancelOwnBooking_ok_updatesBookingSessionAndPublishesEvent() {
        stubOwn();
        stubSession();

        service.cancelOwnBooking(booking.getId(), EMAIL);

        assertEquals("CANCELLED", booking.getStatus());
        assertNotNull(booking.getCancelledAt());
        assertEquals(4, session.getBookedCount());
        assertEquals("ACTIVE", session.getStatus());
        verify(bookingRepository).update(booking);
        verify(sessionRepository).update(session);
        verify(sessionRepository).lockBookingWrites(ScheduledSessionRepository.BOOKING_WRITE_LOCK_KEY);
        verify(couponService).restoreForBooking(booking.getId());

        ArgumentCaptor<BookingCancelledEvent> captor = ArgumentCaptor.forClass(BookingCancelledEvent.class);
        verify(publisher).publishEvent(captor.capture());
        assertFalse(captor.getValue().byAdmin());
        assertEquals(customer, captor.getValue().customer());
        assertEquals(booking, captor.getValue().booking());
    }

    @Test
    void cancelOwnBooking_fullSession_becomesActive() {
        session.setStatus("FULL");
        session.setBookedCount(10);
        stubOwn();
        stubSession();

        service.cancelOwnBooking(booking.getId(), EMAIL);

        assertEquals(8, session.getBookedCount());
        assertEquals("ACTIVE", session.getStatus());
    }

    @Test
    void cancelOwnBooking_bookedCountNeverBelowZero() {
        session.setBookedCount(1);
        stubOwn();
        stubSession();

        service.cancelOwnBooking(booking.getId(), EMAIL);

        assertEquals(0, session.getBookedCount());
    }

    @Test
    void cancelOwnBooking_completedSession_keepsStatus() {
        session.setStatus("COMPLETED");
        stubOwn();
        stubSession();

        service.cancelOwnBooking(booking.getId(), EMAIL);

        assertEquals("COMPLETED", session.getStatus());
    }

    @Test
    void cancelOwnBooking_someoneElsesBooking_throwsNotFound() {
        booking.setCustomerId(UUID.randomUUID());
        stubOwn();

        HttpStatusException ex = cancelOwnExpectingError();

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        assertEquals("Booking not found.", ex.getMessage());
        verify(bookingRepository, never()).update(any());
        verify(couponService, never()).restoreForBooking(any());
    }

    @Test
    void cancelOwnBooking_unknownBooking_throwsNotFound() {
        when(authenticationRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
        when(bookingRepository.findById(booking.getId())).thenReturn(Optional.empty());

        HttpStatusException ex = cancelOwnExpectingError();

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        assertEquals("Booking not found.", ex.getMessage());
    }

    @Test
    void cancelOwnBooking_alreadyCancelled_throwsConflict() {
        booking.setStatus("CANCELLED");
        stubOwn();
        stubSession();

        HttpStatusException ex = cancelOwnExpectingError();

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("This booking is already cancelled.", ex.getMessage());
        verify(publisher, never()).publishEvent(any());
    }

    @Test
    void cancelOwnBooking_alreadyCancelledAndPastDeadline_statusCheckWins() {
        booking.setStatus("CANCELLED");
        session.setStartTime(LocalDateTime.now().plusHours(1));
        stubOwn();
        stubSession();

        HttpStatusException ex = cancelOwnExpectingError();

        assertEquals("This booking is already cancelled.", ex.getMessage());
    }

    @Test
    void cancelOwnBooking_sharedJustBefore24h_ok() {
        session.setStartTime(LocalDateTime.now().plusHours(24).plusMinutes(1));
        stubOwn();
        stubSession();

        service.cancelOwnBooking(booking.getId(), EMAIL);

        assertEquals("CANCELLED", booking.getStatus());
    }

    @Test
    void cancelOwnBooking_sharedJustAfter24h_throwsConflictDeadline() {
        session.setStartTime(LocalDateTime.now().plusHours(24).minusMinutes(1));
        stubOwn();
        stubSession();

        HttpStatusException ex = cancelOwnExpectingError();

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals(DEADLINE_MSG, ex.getMessage());
        verify(bookingRepository, never()).update(any());
    }

    @Test
    void cancelOwnBooking_exclusiveBetween24hAnd48h_throwsConflictDeadline() {
        booking.setExclusive(true);
        session.setStartTime(LocalDateTime.now().plusHours(47));
        stubOwn();
        stubSession();

        HttpStatusException ex = cancelOwnExpectingError();

        assertEquals(DEADLINE_MSG, ex.getMessage());
    }

    @Test
    void cancelOwnBooking_exclusiveJustBefore48h_okAndSessionCancelled() {
        booking.setExclusive(true);
        booking.setPartySize(1);
        session.setStartTime(LocalDateTime.now().plusHours(48).plusMinutes(1));
        session.setBookedCount(1);
        stubOwn();
        stubSession();

        service.cancelOwnBooking(booking.getId(), EMAIL);

        assertEquals("CANCELLED", booking.getStatus());
        assertEquals("CANCELLED", session.getStatus());
        assertEquals(0, session.getBookedCount());
        verify(sessionRepository).update(session);
    }

    // ---- admin path ----

    @Test
    void cancelByAdmin_ignoresDeadlineAndPublishesByAdminEvent() {
        session.setStartTime(LocalDateTime.now().minusDays(1)); // already past
        when(bookingRepository.findById(booking.getId())).thenReturn(Optional.of(booking));
        stubSession();
        when(authenticationRepository.findById(customer.getId())).thenReturn(Optional.of(customer));

        service.cancelByAdmin(session.getId(), booking.getId());

        assertEquals("CANCELLED", booking.getStatus());
        assertEquals(4, session.getBookedCount());
        verify(sessionRepository).lockBookingWrites(ScheduledSessionRepository.BOOKING_WRITE_LOCK_KEY);
        verify(couponService).restoreForBooking(booking.getId());
        ArgumentCaptor<BookingCancelledEvent> captor = ArgumentCaptor.forClass(BookingCancelledEvent.class);
        verify(publisher).publishEvent(captor.capture());
        assertTrue(captor.getValue().byAdmin());
    }

    @Test
    void cancelByAdmin_bookingInOtherSession_throwsNotFound() {
        when(bookingRepository.findById(booking.getId())).thenReturn(Optional.of(booking));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.cancelByAdmin(UUID.randomUUID(), booking.getId()));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
        assertEquals("Booking not found.", ex.getMessage());
        verify(bookingRepository, never()).update(any());
    }

    @Test
    void cancelByAdmin_alreadyCancelled_throwsConflict() {
        booking.setStatus("CANCELLED");
        when(bookingRepository.findById(booking.getId())).thenReturn(Optional.of(booking));
        stubSession();

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.cancelByAdmin(session.getId(), booking.getId()));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        assertEquals("This booking is already cancelled.", ex.getMessage());
    }

    // ---- cascade ----

    @Test
    void cancelAllForSession_cancelsOnlyConfirmedBookings() {
        Booking already = new Booking();
        already.setId(UUID.randomUUID());
        already.setStatus("CANCELLED");
        when(bookingRepository.findByScheduledSessionId(session.getId())).thenReturn(List.of(booking, already));
        when(authenticationRepository.findById(customer.getId())).thenReturn(Optional.of(customer));

        service.cancelAllForSession(session);

        assertEquals("CANCELLED", booking.getStatus());
        verify(bookingRepository).update(booking);
        verify(bookingRepository, never()).update(already);
        verify(couponService).restoreForBooking(booking.getId());
        verify(publisher).publishEvent(any(BookingCancelledEvent.class));
    }

    // ---- cancellableUntil helper ----

    @Test
    void cancellableUntil_confirmedBeforeDeadline_returnsDeadline() {
        LocalDateTime now = LocalDateTime.now();
        session.setStartTime(now.plusDays(3));

        assertEquals(session.getStartTime().minusHours(24), BookingCancellationService.cancellableUntil(booking, session, now));

        booking.setExclusive(true);
        assertEquals(session.getStartTime().minusHours(48), BookingCancellationService.cancellableUntil(booking, session, now));
    }

    @Test
    void cancellableUntil_cancelledBooking_returnsNull() {
        booking.setStatus("CANCELLED");

        assertNull(BookingCancellationService.cancellableUntil(booking, session, LocalDateTime.now()));
    }

    @Test
    void cancellableUntil_pastDeadlineOrNoSession_returnsNull() {
        LocalDateTime now = LocalDateTime.now();
        session.setStartTime(now.plusHours(10));

        assertNull(BookingCancellationService.cancellableUntil(booking, session, now));
        assertNull(BookingCancellationService.cancellableUntil(booking, null, now));
    }
}
