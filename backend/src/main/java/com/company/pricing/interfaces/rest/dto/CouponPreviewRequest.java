package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.DecimalMin;

import java.math.BigDecimal;

@Serdeable
public record CouponPreviewRequest(
        @DecimalMin("0.0") BigDecimal ticketAmount,
        @DecimalMin("0.0") BigDecimal orderTotal) {
}
