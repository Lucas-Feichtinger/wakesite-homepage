package com.company.platform.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.Instant;

@Serdeable
public record ErrorResponse(
        Instant timestamp,
        int status,
        String error,
        String message) {

    public static ErrorResponse of(int status, String error, String message) {
        return new ErrorResponse(Instant.now(), status, error, message);
    }
}
