package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record PriceUpdateRequest(
        String name,
        String priceChild,
        String priceAdult,
        String hours,
        Integer sortOrder,
        String description,
        String bookingType) {
}
