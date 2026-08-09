package com.company.authentication.domain.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;

import com.company.authentication.domain.model.PasswordResetToken;
import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.authentication.domain.repository.PasswordResetTokenRepository;

import io.micronaut.context.annotation.Value;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

@Singleton
public class PasswordResetService {

    static final int TOKEN_TTL_MINUTES = 30;
    private static final int TOKEN_BYTES = 32;

    private final AuthenticationRepository authenticationRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordResetMailer passwordResetMailer;
    private final PasswordEncoder passwordEncoder;
    private final String frontendUrl;
    private final SecureRandom secureRandom = new SecureRandom();

    public PasswordResetService(AuthenticationRepository authenticationRepository,
            PasswordResetTokenRepository passwordResetTokenRepository,
            PasswordResetMailer passwordResetMailer,
            PasswordEncoder passwordEncoder,
            @Value("${app.frontend-url}") String frontendUrl) {
        this.authenticationRepository = authenticationRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.passwordResetMailer = passwordResetMailer;
        this.passwordEncoder = passwordEncoder;
        this.frontendUrl = frontendUrl;
    }

    @Transactional
    public void requestReset(String email) {
        Optional<User> userOpt = authenticationRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            // Do not reveal whether the email is registered.
            return;
        }
        User user = userOpt.get();

        String rawToken = generateToken();
        passwordResetTokenRepository.invalidateActiveTokensForUser(user.getId());

        PasswordResetToken resetToken = new PasswordResetToken();
        resetToken.setUserId(user.getId());
        resetToken.setTokenHash(hash(rawToken));
        resetToken.setExpiresAt(LocalDateTime.now().plusMinutes(TOKEN_TTL_MINUTES));
        resetToken.setCreatedAt(LocalDateTime.now());
        passwordResetTokenRepository.save(resetToken);

        String resetLink = frontendUrl + "/reset-password?token=" + rawToken;
        passwordResetMailer.sendResetLink(user, resetLink, TOKEN_TTL_MINUTES);
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByTokenHash(hash(rawToken))
                .orElseThrow(() -> new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset link."));

        if (resetToken.getUsedAt() != null || resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset link.");
        }

        User user = authenticationRepository.findById(resetToken.getUserId())
                .orElseThrow(() -> new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired reset link."));

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        user.setUpdatedAt(LocalDateTime.now());
        authenticationRepository.update(user);

        resetToken.setUsedAt(LocalDateTime.now());
        passwordResetTokenRepository.update(resetToken);
    }

    private String generateToken() {
        byte[] bytes = new byte[TOKEN_BYTES];
        secureRandom.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    static String hash(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hashed);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
