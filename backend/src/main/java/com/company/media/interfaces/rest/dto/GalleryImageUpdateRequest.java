package com.company.media.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Serdeable
public record GalleryImageUpdateRequest(
        @Size(max = 100) String slotKey,
        @Size(max = 200) String title,
        @Size(max = 300) String altText,
        @NotNull Integer sortOrder) {
}
