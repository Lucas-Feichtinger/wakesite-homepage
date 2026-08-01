package com.company.pricing.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record AddonPriceResponse(String code, String amount) {
}
