package com.company.booking.interfaces.rest.dto;

import java.time.LocalDateTime;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Serdeable

public record SessionUpdateRequest(
            @NotBlank @Size(max = 200) String title,
            @NotBlank String sessionType,
            @Size(max = 2000) String description,
            @NotNull LocalDateTime startTime,
            @NotNull LocalDateTime endTime,
            @NotNull @Min(1) Integer capacity,
            @Min(0) Integer bookedCount,
            String status,
            Boolean isPublic) {
}