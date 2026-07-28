package com.company.authentication.domain.service;

import org.springframework.security.crypto.password.PasswordEncoder;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.authentication.interfaces.rest.dto.AccountUpdateRequest;
import com.company.authentication.interfaces.rest.dto.PasswordUpdateRequest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

@Singleton
public class AccountService {

    private final AuthenticationRepository authenticationRepository;
    private final PasswordEncoder passwordEncoder;

    public AccountService(AuthenticationRepository authenticationRepository,
            PasswordEncoder passwordEncoder) {
        this.authenticationRepository = authenticationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public User getCurrentUser(String email) {
        return authenticationRepository.findByEmail(email)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "Account not found."));
    }

    @Transactional
    public User updateProfile(String email, AccountUpdateRequest request) {
        User user = getCurrentUser(email);

        if (request.email() != null && !request.email().equalsIgnoreCase(user.getEmail())) {
            authenticationRepository.findByEmail(request.email()).ifPresent(existing -> {
                throw new HttpStatusException(HttpStatus.CONFLICT, "Email already registered.");
            });
            user.setEmail(request.email());
        }
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setPhone(request.phone());

        return authenticationRepository.update(user);
    }

    @Transactional
    public void updatePassword(String email, PasswordUpdateRequest request) {
        User user = getCurrentUser(email);

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        authenticationRepository.update(user);
    }

    @Transactional
    public User updateLanguage(String email, String language) {
        User user = getCurrentUser(email);
        user.setPreferredLanguage(language);
        return authenticationRepository.update(user);
    }
}
