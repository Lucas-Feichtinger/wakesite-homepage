package com.company.authentication.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.company.authentication.domain.model.PasswordResetToken;
import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.authentication.domain.repository.PasswordResetTokenRepository;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class PasswordResetServiceTest {

    @Mock
    private AuthenticationRepository authenticationRepository;

    @Mock
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Mock
    private PasswordResetMailer passwordResetMailer;

    @Mock
    private PasswordEncoder passwordEncoder;

    private PasswordResetService passwordResetService;

    @BeforeEach
    void setUp() {
        passwordResetService = new PasswordResetService(authenticationRepository, passwordResetTokenRepository,
                passwordResetMailer, passwordEncoder, "http://localhost:5173");
    }

    @Test
    void requestReset_unknownEmail_doesNothingAndSendsNoEmail() {
        when(authenticationRepository.findByEmail("nobody@example.com")).thenReturn(Optional.empty());

        passwordResetService.requestReset("nobody@example.com");

        verify(passwordResetTokenRepository, never()).save(any());
        verify(passwordResetMailer, never()).sendResetLink(any(), any(), org.mockito.ArgumentMatchers.anyInt());
    }

    @Test
    void requestReset_knownEmail_invalidatesOldTokensSavesNewTokenAndSendsEmail() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("customer@example.com");
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(user));
        when(passwordResetTokenRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        passwordResetService.requestReset("customer@example.com");

        verify(passwordResetTokenRepository).invalidateActiveTokensForUser(user.getId());

        ArgumentCaptor<PasswordResetToken> tokenCaptor = ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(passwordResetTokenRepository).save(tokenCaptor.capture());
        PasswordResetToken savedToken = tokenCaptor.getValue();
        assertEquals(user.getId(), savedToken.getUserId());
        assertNotNull(savedToken.getTokenHash());
        assertEquals(LocalDateTime.now().plusMinutes(PasswordResetService.TOKEN_TTL_MINUTES).getMinute(),
                savedToken.getExpiresAt().getMinute());

        verify(passwordResetMailer).sendResetLink(org.mockito.ArgumentMatchers.eq(user), any(),
                org.mockito.ArgumentMatchers.eq(PasswordResetService.TOKEN_TTL_MINUTES));
    }

    @Test
    void resetPassword_unknownToken_throwsBadRequest() {
        when(passwordResetTokenRepository.findByTokenHash(any())).thenReturn(Optional.empty());

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> passwordResetService.resetPassword("raw-token", "newPassword123"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(authenticationRepository, never()).update(any());
    }

    @Test
    void resetPassword_expiredToken_throwsBadRequest() {
        PasswordResetToken token = new PasswordResetToken();
        token.setUserId(UUID.randomUUID());
        token.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        when(passwordResetTokenRepository.findByTokenHash(PasswordResetService.hash("raw-token")))
                .thenReturn(Optional.of(token));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> passwordResetService.resetPassword("raw-token", "newPassword123"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(authenticationRepository, never()).update(any());
    }

    @Test
    void resetPassword_alreadyUsedToken_throwsBadRequest() {
        PasswordResetToken token = new PasswordResetToken();
        token.setUserId(UUID.randomUUID());
        token.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        token.setUsedAt(LocalDateTime.now().minusMinutes(1));
        when(passwordResetTokenRepository.findByTokenHash(PasswordResetService.hash("raw-token")))
                .thenReturn(Optional.of(token));

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> passwordResetService.resetPassword("raw-token", "newPassword123"));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(authenticationRepository, never()).update(any());
    }

    @Test
    void resetPassword_validToken_updatesPasswordAndMarksTokenUsed() {
        UUID userId = UUID.randomUUID();
        PasswordResetToken token = new PasswordResetToken();
        token.setUserId(userId);
        token.setExpiresAt(LocalDateTime.now().plusMinutes(10));
        when(passwordResetTokenRepository.findByTokenHash(PasswordResetService.hash("raw-token")))
                .thenReturn(Optional.of(token));

        User user = new User();
        user.setId(userId);
        user.setEmail("customer@example.com");
        when(authenticationRepository.findById(userId)).thenReturn(Optional.of(user));
        when(passwordEncoder.encode("newPassword123")).thenReturn("hashed-password");

        passwordResetService.resetPassword("raw-token", "newPassword123");

        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(authenticationRepository).update(userCaptor.capture());
        assertEquals("hashed-password", userCaptor.getValue().getPasswordHash());

        ArgumentCaptor<PasswordResetToken> tokenCaptor = ArgumentCaptor.forClass(PasswordResetToken.class);
        verify(passwordResetTokenRepository).update(tokenCaptor.capture());
        assertNotNull(tokenCaptor.getValue().getUsedAt());
    }
}
