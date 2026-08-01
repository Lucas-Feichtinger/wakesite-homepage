package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

@Serdeable
public record UserAdminUpdateRequest(
        @NotNull @Pattern(regexp = "CUSTOMER|EMPLOYEE|ADMIN") String role,
        @NotNull Boolean enabled) {
}
