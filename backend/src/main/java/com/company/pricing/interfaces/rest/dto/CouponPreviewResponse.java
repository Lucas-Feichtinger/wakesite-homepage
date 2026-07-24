package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.math.BigDecimal;

@Serdeable
public record CouponPreviewResponse(
        String code,
        String type,
        BigDecimal discountAmount,
        BigDecimal remainingAfter) {
}
