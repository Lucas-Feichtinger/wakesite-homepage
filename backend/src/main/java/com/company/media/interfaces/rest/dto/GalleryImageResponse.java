package com.company.media.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

import java.util.UUID;

@Serdeable
public record GalleryImageResponse(
        UUID id,
        String category,
        String slotKey,
        String title,
        String altText,
        String filePath,
        Integer sortOrder) {
}
