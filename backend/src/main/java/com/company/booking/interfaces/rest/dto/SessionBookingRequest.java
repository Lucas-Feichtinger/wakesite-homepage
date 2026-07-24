package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.math.BigDecimal;
import java.util.List;

@Serdeable
public record SessionBookingRequest(
                String contactName,
                String contactPhone,
                Integer partySize,
                Boolean exclusive,
                List<TicketGearRequest> tickets,
                String couponCode,
                BigDecimal ticketAmount,
                BigDecimal orderTotal) {
}
