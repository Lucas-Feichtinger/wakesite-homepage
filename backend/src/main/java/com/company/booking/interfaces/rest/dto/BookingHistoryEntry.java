package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * One entry of the customer's booking history.
 *
 * @param cancellableUntil deadline for online cancellation (start minus 24 h shared / 48 h exclusive), computed by
 *                         the backend; null if the booking is not CONFIRMED, has no session (product order) or the
 *                         deadline has passed. Clients show the cancel button exactly when this is non-null.
 */
@Serdeable
public record BookingHistoryEntry(
        UUID bookingId,
        UUID sessionId,
        String title,
        String sessionType,
        LocalDateTime startTime,
        LocalDateTime endTime,
        String location,
        Integer partySize,
        Boolean exclusive,
        String status,
        LocalDateTime createdAt,
        LocalDateTime cancellableUntil) {
}
