package com.company.media.domain.service;

import io.micronaut.context.annotation.Value;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.http.multipart.CompletedFileUpload;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.media.domain.model.GalleryImage;
import com.company.media.domain.repository.GalleryImageRepository;
import com.company.media.interfaces.rest.dto.GalleryImageResponse;
import com.company.media.interfaces.rest.dto.GalleryImageUpdateRequest;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Singleton
public class GalleryImageService {

    private static final Set<String> ALLOWED_CATEGORIES = Set.of("HERO", "OBSTACLE", "GALLERY", "EVENT");
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("jpg", "jpeg", "png", "webp", "gif");

    private final GalleryImageRepository galleryImageRepository;
    private final AuthenticationRepository authenticationRepository;
    private final String uploadDir;

    public GalleryImageService(
            GalleryImageRepository galleryImageRepository,
            AuthenticationRepository authenticationRepository,
            @Value("${gallery.upload-dir}") String uploadDir) {
        this.galleryImageRepository = galleryImageRepository;
        this.authenticationRepository = authenticationRepository;
        this.uploadDir = uploadDir;
    }

    @Transactional(readOnly = true)
    public List<GalleryImageResponse> findByCategory(String category) {
        String normalized = normalizeCategory(category);
        return galleryImageRepository.findAllByCategoryOrderBySortOrder(normalized)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<GalleryImageResponse> findAll() {
        return galleryImageRepository.findAllOrderByCategoryAndSortOrder()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public GalleryImageResponse upload(
            CompletedFileUpload file,
            String category,
            String slotKey,
            String title,
            String altText,
            Integer sortOrder,
            String uploaderEmail) {
        String normalizedCategory = normalizeCategory(category);
        String extension = extractExtension(file.getFilename());

        UUID createdBy = authenticationRepository.findByEmail(uploaderEmail)
                .map(user -> user.getId())
                .orElse(null);

        String storedFileName = UUID.randomUUID() + "." + extension;

        try {
            Path targetDir = Path.of(uploadDir);
            Files.createDirectories(targetDir);
            Path targetFile = targetDir.resolve(storedFileName);
            Files.write(targetFile, file.getBytes());
        } catch (IOException e) {
            throw new HttpStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store uploaded file.");
        }

        GalleryImage image = new GalleryImage();
        image.setCategory(normalizedCategory);
        image.setSlotKey(blankToNull(slotKey));
        image.setTitle(blankToNull(title));
        image.setAltText(blankToNull(altText));
        image.setFilePath("/uploads/gallery/" + storedFileName);
        image.setSortOrder(sortOrder != null ? sortOrder : 0);
        image.setCreatedBy(createdBy);
        image.setCreatedAt(LocalDateTime.now());
        image.setUpdatedAt(LocalDateTime.now());

        return toResponse(galleryImageRepository.save(image));
    }

    @Transactional
    public GalleryImageResponse update(UUID id, GalleryImageUpdateRequest request) {
        GalleryImage image = galleryImageRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Gallery image not found."));

        image.setSlotKey(blankToNull(request.slotKey()));
        image.setTitle(blankToNull(request.title()));
        image.setAltText(blankToNull(request.altText()));
        image.setSortOrder(request.sortOrder());
        image.setUpdatedAt(LocalDateTime.now());

        return toResponse(galleryImageRepository.update(image));
    }

    @Transactional
    public void delete(UUID id) {
        GalleryImage image = galleryImageRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Gallery image not found."));

        image.setDeletedAt(LocalDateTime.now());
        galleryImageRepository.update(image);
    }

    private String normalizeCategory(String category) {
        if (category == null || !ALLOWED_CATEGORIES.contains(category.toUpperCase())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid gallery category.");
        }
        return category.toUpperCase();
    }

    private String extractExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Uploaded file must have an extension.");
        }
        String extension = filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Unsupported image file type.");
        }
        return extension;
    }

    private String blankToNull(String value) {
        return (value == null || value.isBlank()) ? null : value;
    }

    private GalleryImageResponse toResponse(GalleryImage image) {
        return new GalleryImageResponse(
                image.getId(),
                image.getCategory(),
                image.getSlotKey(),
                image.getTitle(),
                image.getAltText(),
                image.getFilePath(),
                image.getSortOrder());
    }
}
