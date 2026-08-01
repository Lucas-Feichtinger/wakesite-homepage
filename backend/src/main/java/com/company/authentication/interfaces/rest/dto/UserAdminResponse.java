package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.LocalDateTime;
import java.util.UUID;

@Serdeable
public record UserAdminResponse(
        UUID id,
        String email,
        String firstName,
        String lastName,
        String phone,
        String role,
        Boolean enabled,
        LocalDateTime createdAt) {
}
