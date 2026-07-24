package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record AccountUpdateRequest(
        String email,
        String firstName,
        String lastName,
        String phone) {
}
