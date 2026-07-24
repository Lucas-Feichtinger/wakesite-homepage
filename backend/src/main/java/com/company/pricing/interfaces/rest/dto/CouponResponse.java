package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Serdeable
public record CouponResponse(
        String code,
        String type,
        BigDecimal percentageOff,
        BigDecimal originalValue,
        BigDecimal remainingValue,
        String status,
        LocalDateTime createdAt) {
}
