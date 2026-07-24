package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record RegisterRequest(
        String email,
        String password,
        String firstName,
        String lastName,
        String phone) {
}
