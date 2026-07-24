package com.company.newsevents.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.LocalDate;

@Serdeable
public record NewsEventUpdateRequest(
        String title,
        LocalDate eventDate,
        String description,
        String imageUrl,
        Integer sortOrder) {
}
