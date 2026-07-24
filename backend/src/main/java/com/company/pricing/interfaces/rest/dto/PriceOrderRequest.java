package com.company.pricing.interfaces.rest.dto;

import com.company.booking.interfaces.rest.dto.TicketGearRequest;
import io.micronaut.serde.annotation.Serdeable;

import java.util.List;
import java.util.UUID;

@Serdeable
public record PriceOrderRequest(
        UUID priceId,
        String contactName,
        String contactPhone,
        Integer quantity,
        String ticketType,
        String recipientFirstName,
        String recipientLastName,
        Integer couponValue,
        List<TicketGearRequest> tickets) {
}
