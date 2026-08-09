package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Serdeable
public record PasswordResetConfirmRequest(
      @NotBlank String token,
      @NotBlank @Size(min = 8, max = 128) String newPassword) {
}
