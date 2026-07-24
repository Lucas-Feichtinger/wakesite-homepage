package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.LocalDateTime;
import java.util.UUID;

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
        LocalDateTime createdAt) {
}
