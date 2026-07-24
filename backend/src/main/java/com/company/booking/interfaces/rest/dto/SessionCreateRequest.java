package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.time.LocalDateTime;

@Serdeable
public record SessionCreateRequest(
                String title,
                String sessionType,
                String description,
                LocalDateTime startTime,
                LocalDateTime endTime,
                Integer capacity,
                Boolean isPublic) {
}