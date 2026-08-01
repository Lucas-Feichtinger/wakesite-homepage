package com.company.newsevents.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Serdeable
public record NewsEventCreateRequest(
        @NotBlank @Size(max = 200) String title,
        @NotNull LocalDate eventDate,
        @Size(max = 5000) String description,
        @Size(max = 1000) String imageUrl,
        @NotNull Integer sortOrder) {
}
