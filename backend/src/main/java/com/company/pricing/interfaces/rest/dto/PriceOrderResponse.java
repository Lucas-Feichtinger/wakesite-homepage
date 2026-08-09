package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Serdeable
public record PriceOrderResponse(
        UUID id,
        UUID priceId,
        String priceName,
        String contactName,
        String contactPhone,
        Integer quantity,
        String ticketType,
        String recipientFirstName,
        String recipientLastName,
        String recipientEmail,
        String giftMessage,
        Integer couponValue,
        LocalDateTime createdAt,
        List<String> couponCodes) {
}
