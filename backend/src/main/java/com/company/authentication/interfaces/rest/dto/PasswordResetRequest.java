package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Serdeable
public record PasswordResetRequest(
      @NotBlank @Email @Size(max = 254) String email) {
}
