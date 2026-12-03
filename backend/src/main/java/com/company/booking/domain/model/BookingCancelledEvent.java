package com.company.booking.domain.model;

import com.company.authentication.domain.model.User;

/**
 * Published inside the cancellation transaction; the cancellation mail is sent only after it commits.
 *
 * @param customer the booking's customer (recipient of the mail)
 * @param session  the session after the cancellation was applied
 * @param booking  the cancelled booking
 * @param byAdmin  true if the park cancelled (admin action or session cascade), false for customer self-service
 */
public record BookingCancelledEvent(User customer, ScheduledSession session, Booking booking, boolean byAdmin) {
}
