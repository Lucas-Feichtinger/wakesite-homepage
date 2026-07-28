package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Serdeable
public record LanguageUpdateRequest(
        @NotBlank @Size(max = 10) String language) {
}
