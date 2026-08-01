package com.company.media.interfaces.rest;

import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.*;
import io.micronaut.http.multipart.CompletedFileUpload;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.authentication.Authentication;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;
import io.micronaut.core.annotation.Nullable;
import jakarta.validation.Valid;

import com.company.media.domain.service.GalleryImageService;
import com.company.media.interfaces.rest.dto.GalleryImageResponse;
import com.company.media.interfaces.rest.dto.GalleryImageUpdateRequest;

import java.util.List;
import java.util.UUID;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_AUTHENTICATED)
@Controller("/gallery")
public class GalleryController {

    private final GalleryImageService service;

    public GalleryController(GalleryImageService service) {
        this.service = service;
    }

    @Secured(SecurityRule.IS_ANONYMOUS)
    @Get
    public List<GalleryImageResponse> findAll(@Nullable String category) {
        return category == null ? service.findAll() : service.findByCategory(category);
    }

    @Secured("ADMIN")
    @Post(consumes = MediaType.MULTIPART_FORM_DATA)
    public GalleryImageResponse upload(
            CompletedFileUpload file,
            String category,
            @Nullable String slotKey,
            @Nullable String title,
            @Nullable String altText,
            @Nullable Integer sortOrder,
            Authentication authentication) {
        return service.upload(file, category, slotKey, title, altText, sortOrder, authentication.getName());
    }

    @Secured("ADMIN")
    @Put("/{id}")
    @Consumes(MediaType.APPLICATION_JSON)
    public GalleryImageResponse update(UUID id, @Valid @Body GalleryImageUpdateRequest request) {
        return service.update(id, request);
    }

    @Secured("ADMIN")
    @Delete("/{id}")
    @Status(io.micronaut.http.HttpStatus.NO_CONTENT)
    public void delete(UUID id) {
        service.delete(id);
    }
}
