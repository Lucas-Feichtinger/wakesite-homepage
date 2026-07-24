package com.company.authentication.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record LanguageUpdateRequest(
        String language) {
}
