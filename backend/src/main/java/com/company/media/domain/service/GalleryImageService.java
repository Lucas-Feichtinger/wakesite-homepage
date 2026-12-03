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
import java.nio.charset.StandardCharsets;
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

    /**
     * Validates and stores an uploaded gallery image, then persists its metadata.
     *
     * <p>Validation order: category, filename extension, then magic bytes, which must match the
     * extension family. The file is stored under a random UUID with the detected extension (never
     * the client filename) and is deleted again if the DB save throws.
     *
     * @param uploaderEmail email of the uploading user; unknown emails leave {@code createdBy} null
     * @return the saved image
     * @throws HttpStatusException 400 for invalid category, extension or content; 500 if the file cannot be written
     */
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

        byte[] content;
        try {
            content = file.getBytes();
        } catch (IOException e) {
            throw new HttpStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to store uploaded file.");
        }
        String detectedExtension = detectImageExtension(content);
        if (!detectedExtension.equals(extensionFamily(extension))) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Unsupported image file type.");
        }

        String storedFileName = UUID.randomUUID() + "." + detectedExtension;

        Path targetFile;
        try {
            Path targetDir = Path.of(uploadDir);
            Files.createDirectories(targetDir);
            targetFile = targetDir.resolve(storedFileName);
            Files.write(targetFile, content);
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

        // shortcut: commit-time failures (after this method returns) leave an orphan file; add a rollback hook if it happens in practice.
        try {
            return toResponse(galleryImageRepository.save(image));
        } catch (RuntimeException e) {
            try {
                Files.deleteIfExists(targetFile);
            } catch (IOException cleanupError) {
                e.addSuppressed(cleanupError);
            }
            throw e;
        }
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

    // jpg and jpeg are the same family; the stored extension is always "jpg".
    private String extensionFamily(String extension) {
        return "jpeg".equals(extension) ? "jpg" : extension;
    }

    // Returns the canonical extension for the magic bytes, or 400 if none match (covers empty/too-short files).
    // Only the header is checked, the image is not decoded, so polyglot files are not detected.
    private String detectImageExtension(byte[] content) {
        if (startsWith(content, 0, new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF})) {
            return "jpg";
        }
        if (startsWith(content, 0, new byte[] {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A})) {
            return "png";
        }
        if (startsWith(content, 0, "GIF87a".getBytes(StandardCharsets.US_ASCII))
                || startsWith(content, 0, "GIF89a".getBytes(StandardCharsets.US_ASCII))) {
            return "gif";
        }
        if (startsWith(content, 0, "RIFF".getBytes(StandardCharsets.US_ASCII))
                && startsWith(content, 8, "WEBP".getBytes(StandardCharsets.US_ASCII))) {
            return "webp";
        }
        throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Unsupported image file type.");
    }

    private static boolean startsWith(byte[] content, int offset, byte[] signature) {
        if (content == null || content.length < offset + signature.length) {
            return false;
        }
        for (int i = 0; i < signature.length; i++) {
            if (content[offset + i] != signature[i]) {
                return false;
            }
        }
        return true;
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
