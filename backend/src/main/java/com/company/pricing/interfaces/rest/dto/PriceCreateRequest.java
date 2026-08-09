package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

@Serdeable
public record PriceCreateRequest(
        @NotBlank @Size(max = 50) String code,
        @NotBlank @Size(max = 200) String name,
        @NotNull @DecimalMin("0.0") BigDecimal priceChild,
        @NotNull @DecimalMin("0.0") BigDecimal priceAdult,
        String hours,
        @NotNull Integer sortOrder,
        @Size(max = 2000) String description,
        @NotBlank String bookingType) {
}
