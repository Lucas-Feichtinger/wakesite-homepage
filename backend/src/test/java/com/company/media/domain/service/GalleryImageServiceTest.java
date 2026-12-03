package com.company.media.domain.service;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;
import java.util.stream.Stream;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.media.domain.model.GalleryImage;
import com.company.media.domain.repository.GalleryImageRepository;
import com.company.media.interfaces.rest.dto.GalleryImageResponse;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.http.multipart.CompletedFileUpload;

@ExtendWith(MockitoExtension.class)
class GalleryImageServiceTest {

    private static final byte[] JPEG = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 1, 2, 3};
    private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 9, 9};
    private static final byte[] GIF87 = "GIF87a-data".getBytes(StandardCharsets.US_ASCII);
    private static final byte[] GIF89 = "GIF89a-data".getBytes(StandardCharsets.US_ASCII);
    private static final byte[] WEBP = "RIFF\u0001\u0002\u0003\u0004WEBPVP8 ".getBytes(StandardCharsets.ISO_8859_1);

    @Mock
    private GalleryImageRepository galleryImageRepository;

    @Mock
    private AuthenticationRepository authenticationRepository;

    @Mock
    private CompletedFileUpload file;

    @TempDir
    private Path uploadDir;

    private GalleryImageService service;

    @BeforeEach
    void setUp() {
        service = new GalleryImageService(galleryImageRepository, authenticationRepository, uploadDir.toString());
    }

    private GalleryImageResponse upload(String filename, byte[] content) throws IOException {
        when(file.getFilename()).thenReturn(filename);
        when(file.getBytes()).thenReturn(content);
        when(galleryImageRepository.save(any(GalleryImage.class))).thenAnswer(inv -> {
            GalleryImage img = inv.getArgument(0);
            img.setId(UUID.randomUUID());
            return img;
        });
        return service.upload(file, "gallery", null, null, null, null, "a@b.c");
    }

    private List<Path> storedFiles() throws IOException {
        try (Stream<Path> s = Files.list(uploadDir)) {
            return s.toList();
        }
    }

    private void assertAccepted(String filename, byte[] content, String expectedExt) throws IOException {
        GalleryImageResponse response = upload(filename, content);

        List<Path> files = storedFiles();
        assertEquals(1, files.size());
        assertTrue(files.get(0).getFileName().toString().endsWith("." + expectedExt));
        assertArrayEquals(content, Files.readAllBytes(files.get(0)));
        assertEquals("/uploads/gallery/" + files.get(0).getFileName(), response.filePath());
    }

    private void assertRejected(String filename, byte[] content, String message) throws IOException {
        when(file.getFilename()).thenReturn(filename);
        when(file.getBytes()).thenReturn(content);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.upload(file, "GALLERY", null, null, null, null, "a@b.c"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals(message, ex.getMessage());
        assertTrue(storedFiles().isEmpty());
        verify(galleryImageRepository, never()).save(any());
    }

    @Test
    void acceptsJpg() throws IOException {
        assertAccepted("a.jpg", JPEG, "jpg");
    }

    @Test
    void acceptsJpegStoredAsJpg() throws IOException {
        assertAccepted("a.jpeg", JPEG, "jpg");
    }

    @Test
    void acceptsPng() throws IOException {
        assertAccepted("a.png", PNG, "png");
    }

    @Test
    void acceptsGif87a() throws IOException {
        assertAccepted("a.gif", GIF87, "gif");
    }

    @Test
    void acceptsGif89a() throws IOException {
        assertAccepted("a.gif", GIF89, "gif");
    }

    @Test
    void acceptsWebp() throws IOException {
        assertAccepted("a.webp", WEBP, "webp");
    }

    @Test
    void acceptsUppercaseExtension() throws IOException {
        assertAccepted("A.PNG", PNG, "png");
    }

    @Test
    void rejectsExtensionContentMismatch() throws IOException {
        assertRejected("a.png", JPEG, "Unsupported image file type.");
    }

    @Test
    void rejectsUnknownContent() throws IOException {
        assertRejected("a.jpg", "hello world".getBytes(StandardCharsets.US_ASCII), "Unsupported image file type.");
    }

    @Test
    void rejectsEmptyFile() throws IOException {
        assertRejected("a.jpg", new byte[0], "Unsupported image file type.");
    }

    @Test
    void rejectsTooShortFile() throws IOException {
        assertRejected("a.jpg", new byte[] {(byte) 0xFF, (byte) 0xD8}, "Unsupported image file type.");
    }

    @Test
    void rejectsRiffWithoutWebpMarker() throws IOException {
        byte[] wave = "RIFF\u0001\u0002\u0003\u0004WAVEfmt ".getBytes(StandardCharsets.ISO_8859_1);
        assertRejected("a.webp", wave, "Unsupported image file type.");
    }

    @Test
    void rejectsRiffTooShortForWebpMarker() throws IOException {
        assertRejected("a.webp", "RIFF1234WEB".getBytes(StandardCharsets.US_ASCII), "Unsupported image file type.");
    }

    @Test
    void rejectsDisallowedExtension() throws IOException {
        when(file.getFilename()).thenReturn("a.svg");

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.upload(file, "GALLERY", null, null, null, null, "a@b.c"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals("Unsupported image file type.", ex.getMessage());
        assertTrue(storedFiles().isEmpty());
    }

    @Test
    void rejectsMissingExtension() throws IOException {
        when(file.getFilename()).thenReturn("noextension");

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.upload(file, "GALLERY", null, null, null, null, "a@b.c"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        assertEquals("Uploaded file must have an extension.", ex.getMessage());
        assertTrue(storedFiles().isEmpty());
    }

    @Test
    void readFailureReturns500() throws IOException {
        when(file.getFilename()).thenReturn("a.jpg");
        when(file.getBytes()).thenThrow(new IOException("boom"));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> service.upload(file, "GALLERY", null, null, null, null, "a@b.c"));

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, ex.getStatus());
        assertTrue(storedFiles().isEmpty());
    }

    @Test
    void saveFailureRethrowsAndRemovesFile() throws IOException {
        when(file.getFilename()).thenReturn("a.png");
        when(file.getBytes()).thenReturn(PNG);
        RuntimeException failure = new RuntimeException("db down");
        when(galleryImageRepository.save(any(GalleryImage.class))).thenThrow(failure);

        RuntimeException thrown = assertThrows(RuntimeException.class,
                () -> service.upload(file, "GALLERY", null, null, null, null, "a@b.c"));

        assertSame(failure, thrown);
        assertTrue(storedFiles().isEmpty());
    }
}
