package com.company.authentication.domain.service;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.authentication.interfaces.rest.dto.UserAdminResponse;
import com.company.authentication.interfaces.rest.dto.UserAdminUpdateRequest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.transaction.annotation.Transactional;
import jakarta.inject.Singleton;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Singleton
public class UserAdminService {

    private final AuthenticationRepository authenticationRepository;

    public UserAdminService(AuthenticationRepository authenticationRepository) {
        this.authenticationRepository = authenticationRepository;
    }

    @Transactional(readOnly = true)
    public List<UserAdminResponse> findAll() {
        return authenticationRepository.findAllOrderByEmail()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public UserAdminResponse update(UUID id, UserAdminUpdateRequest request, String actingEmail) {
        User user = authenticationRepository.findById(id)
                .orElseThrow(() -> new HttpStatusException(HttpStatus.NOT_FOUND, "User not found."));

        if (user.getEmail().equalsIgnoreCase(actingEmail)
                && (!request.enabled() || !"ADMIN".equals(request.role()))) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "You cannot change your own role or disable your own account.");
        }

        user.setRole(request.role());
        user.setEnabled(request.enabled());
        user.setUpdatedAt(LocalDateTime.now());

        return toResponse(authenticationRepository.update(user));
    }

    private UserAdminResponse toResponse(User user) {
        return new UserAdminResponse(
                user.getId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                user.getRole(),
                user.getEnabled(),
                user.getCreatedAt());
    }
}
