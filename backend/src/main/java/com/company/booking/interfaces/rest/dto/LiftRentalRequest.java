package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Serdeable
public record LiftRentalRequest(
                LocalDateTime startTime,
                LocalDateTime endTime,
                String contactName,
                String contactPhone,
                String liftPreference,
                List<TicketGearRequest> tickets,
                String couponCode,
                BigDecimal ticketAmount,
                BigDecimal orderTotal) {
}
