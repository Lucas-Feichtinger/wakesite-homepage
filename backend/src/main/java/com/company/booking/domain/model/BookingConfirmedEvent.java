package com.company.booking.domain.model;

import com.company.authentication.domain.model.User;

/** Published inside the booking transaction; the confirmation mail is sent only after it commits. */
public record BookingConfirmedEvent(User customer, ScheduledSession session, Booking booking) {
}
