package com.company.newsevents.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.LocalDate;
import java.util.UUID;

@Serdeable
public record NewsEventResponse(
        UUID id,
        String title,
        LocalDate eventDate,
        String description,
        String imageUrl,
        Integer sortOrder) {
}
