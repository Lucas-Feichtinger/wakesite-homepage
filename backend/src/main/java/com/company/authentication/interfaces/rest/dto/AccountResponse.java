package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record AccountResponse(
        String email,
        String firstName,
        String lastName,
        String phone,
        String role,
        String preferredLanguage) {
}
