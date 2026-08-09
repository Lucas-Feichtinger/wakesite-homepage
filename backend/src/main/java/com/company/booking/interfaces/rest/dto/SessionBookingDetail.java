package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Serdeable
public record SessionBookingDetail(
        UUID bookingId,
        String contactName,
        String contactPhone,
        Integer partySize,
        Boolean exclusive,
        String liftPreference,
        String status,
        LocalDateTime createdAt,
        List<BookingTicketDetail> tickets) {
}
