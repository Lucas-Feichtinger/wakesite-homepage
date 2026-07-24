package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.util.UUID;

@Serdeable
public record PriceResponse(
        UUID id,
        String name,
        String priceChild,
        String priceAdult,
        String hours,
        Integer sortOrder,
        String description,
        String bookingType) {
}
