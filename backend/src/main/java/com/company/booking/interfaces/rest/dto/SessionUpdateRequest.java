package com.company.booking.interfaces.rest.dto;

import java.time.LocalDateTime;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable

public record SessionUpdateRequest(
            String title,
            String sessionType,
            String description,
            LocalDateTime startTime,
            LocalDateTime endTime,
            Integer capacity,
            Integer bookedCount,
            String status,
            Boolean isPublic) {
}