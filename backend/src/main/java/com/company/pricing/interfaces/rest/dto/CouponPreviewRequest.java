package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.math.BigDecimal;

@Serdeable
public record CouponPreviewRequest(
        BigDecimal ticketAmount,
        BigDecimal orderTotal) {
}
