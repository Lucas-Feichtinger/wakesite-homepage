package com.company.booking.domain.service;

import jakarta.inject.Singleton;

import java.time.LocalDateTime;
import java.util.UUID;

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
import io.micronaut.transaction.annotation.Transactional;

/**
 * Cancels bookings (customer self-service with deadline, admin without, and the session cascade).
 * Frees capacity / the lift, restores redeemed coupons and publishes a {@link BookingCancelledEvent}.
 *
 * <p>Rules: only whole CONFIRMED bookings can be cancelled (else 409). Customers may cancel until 24 h before the
 * session start (shared) or 48 h (exclusive lift rental); admins have no deadline. A shared booking returns its party
 * size to the session (FULL goes back to ACTIVE); an exclusive booking cancels its session, which frees the lift.
 *
 * <p>Every path takes the booking write lock first (same lock as booking creation) so concurrent cancels and
 * bookings can't overwrite {@code bookedCount}; a second cancel then fails with 409. {@link #cancelAllForSession}
 * is called by {@code SessionAdminService.update} (status to CANCELLED) and {@code delete}, which already hold the
 * lock and persist the session.
 */
@Singleton
public class BookingCancellationService {

    static final String STATUS_CONFIRMED = "CONFIRMED";
    static final String STATUS_CANCELLED = "CANCELLED";
    private static final long SHARED_DEADLINE_HOURS = 24;
    private static final long EXCLUSIVE_DEADLINE_HOURS = 48;

    private final ScheduledSessionRepository sessionRepository;
    private final BookingRepository bookingRepository;
    private final AccountService accountService;
    private final AuthenticationRepository authenticationRepository;
    private final CouponService couponService;
    private final ApplicationEventPublisher<BookingCancelledEvent> bookingCancelledPublisher;

    public BookingCancellationService(ScheduledSessionRepository sessionRepository,
            BookingRepository bookingRepository,
            AccountService accountService,
            AuthenticationRepository authenticationRepository,
            CouponService couponService,
            ApplicationEventPublisher<BookingCancelledEvent> bookingCancelledPublisher) {
        this.sessionRepository = sessionRepository;
        this.bookingRepository = bookingRepository;
        this.accountService = accountService;
        this.authenticationRepository = authenticationRepository;
        this.couponService = couponService;
        this.bookingCancelledPublisher = bookingCancelledPublisher;
    }

    /** Last moment the customer may cancel online: 24 h before start (shared), 48 h (exclusive rental). */
    public static LocalDateTime cancellationDeadline(Booking booking, ScheduledSession session) {
        long hours = Boolean.TRUE.equals(booking.getExclusive()) ? EXCLUSIVE_DEADLINE_HOURS : SHARED_DEADLINE_HOURS;
        return session.getStartTime().minusHours(hours);
    }

    /** Deadline if the customer can still cancel this booking online right now, else null. */
    public static LocalDateTime cancellableUntil(Booking booking, ScheduledSession session, LocalDateTime now) {
        if (!STATUS_CONFIRMED.equals(booking.getStatus()) || session == null || session.getStartTime() == null) {
            return null;
        }
        LocalDateTime deadline = cancellationDeadline(booking, session);
        return now.isBefore(deadline) ? deadline : null;
    }

    @Transactional
    public void cancelOwnBooking(UUID bookingId, String customerEmail) {
        sessionRepository.lockBookingWrites(ScheduledSessionRepository.BOOKING_WRITE_LOCK_KEY);
        User customer = accountService.getCurrentUser(customerEmail);
        // Someone else's booking is reported as not found so ids can't be probed.
        Booking booking = loadBooking(bookingId);
        if (!customer.getId().equals(booking.getCustomerId())) {
            throw bookingNotFound();
        }
        ScheduledSession session = sessionRepository.findById(booking.getScheduledSessionId())
                .orElseThrow(BookingCancellationService::bookingNotFound);
        requireConfirmed(booking);
        if (!LocalDateTime.now().isBefore(cancellationDeadline(booking, session))) {
            throw new HttpStatusException(HttpStatus.CONFLICT,
                    "The cancellation deadline has passed. Please contact us to cancel.");
        }
        cancel(booking, session, customer, false);
        sessionRepository.update(session);
    }

    @Transactional
    public void cancelByAdmin(UUID sessionId, UUID bookingId) {
        sessionRepository.lockBookingWrites(ScheduledSessionRepository.BOOKING_WRITE_LOCK_KEY);
        Booking booking = loadBooking(bookingId);
        if (!sessionId.equals(booking.getScheduledSessionId())) {
            throw bookingNotFound();
        }
        ScheduledSession session = sessionRepository.findById(sessionId)
                .orElseThrow(BookingCancellationService::bookingNotFound);
        requireConfirmed(booking);
        cancel(booking, session, findCustomer(booking), true);
        sessionRepository.update(session);
    }

    /**
     * Cancels every CONFIRMED booking of the session as the park. The caller must hold the booking write lock,
     * run inside a transaction and persist the (mutated) session afterwards.
     */
    public void cancelAllForSession(ScheduledSession session) {
        for (Booking booking : bookingRepository.findByScheduledSessionId(session.getId())) {
            if (STATUS_CONFIRMED.equals(booking.getStatus())) {
                cancel(booking, session, findCustomer(booking), true);
            }
        }
    }

    /** Cancels one booking and adjusts the given session in memory; the caller saves the session. */
    private void cancel(Booking booking, ScheduledSession session, User customer, boolean byAdmin) {
        LocalDateTime now = LocalDateTime.now();
        booking.setStatus(STATUS_CANCELLED);
        booking.setCancelledAt(now);
        booking.setUpdatedAt(now);
        bookingRepository.update(booking);

        if (Boolean.TRUE.equals(booking.getExclusive())) {
            // The slot only existed (or was blocked) for this rental; CANCELLED sessions are skipped by overlap queries.
            session.setBookedCount(0);
            session.setStatus(STATUS_CANCELLED);
        } else {
            int partySize = booking.getPartySize() != null ? booking.getPartySize() : 0;
            session.setBookedCount(Math.max(0, session.getBookedCount() - partySize));
            if ("FULL".equalsIgnoreCase(session.getStatus()) && session.getBookedCount() < session.getCapacity()) {
                session.setStatus("ACTIVE");
            }
        }
        session.setUpdatedAt(now);

        couponService.restoreForBooking(booking.getId());

        if (customer != null) {
            bookingCancelledPublisher.publishEvent(new BookingCancelledEvent(customer, session, booking, byAdmin));
        }
    }

    private Booking loadBooking(UUID bookingId) {
        return bookingRepository.findById(bookingId)
                .filter(booking -> booking.getDeletedAt() == null)
                .orElseThrow(BookingCancellationService::bookingNotFound);
    }

    private User findCustomer(Booking booking) {
        return booking.getCustomerId() == null
                ? null
                : authenticationRepository.findById(booking.getCustomerId()).orElse(null);
    }

    private static void requireConfirmed(Booking booking) {
        if (!STATUS_CONFIRMED.equals(booking.getStatus())) {
            throw new HttpStatusException(HttpStatus.CONFLICT, "This booking is already cancelled.");
        }
    }

    private static HttpStatusException bookingNotFound() {
        return new HttpStatusException(HttpStatus.NOT_FOUND, "Booking not found.");
    }
}
