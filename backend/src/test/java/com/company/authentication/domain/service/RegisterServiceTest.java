package com.company.authentication.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.authentication.interfaces.rest.dto.RegisterRequest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class RegisterServiceTest {

    @Mock
    private AuthenticationRepository authenticationRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private RegisterService registerService;

    @BeforeEach
    void setUp() {
        registerService = new RegisterService(authenticationRepository, passwordEncoder);
    }

    @Test
    void register_emailAlreadyRegistered_throwsConflictAndDoesNotSave() {
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(new User()));
        var request = new RegisterRequest("customer@example.com", "password123", "Jane", "Doe", "0123456789");

        HttpStatusException ex = assertThrows(HttpStatusException.class, () -> registerService.register(request));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(authenticationRepository, never()).save(any());
    }

    @Test
    void register_newEmail_savesEnabledCustomerWithEncodedPassword() {
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.encode("password123")).thenReturn("hashed-password");
        when(authenticationRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        var request = new RegisterRequest("customer@example.com", "password123", "Jane", "Doe", "0123456789");

        User saved = registerService.register(request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(authenticationRepository).save(captor.capture());
        User persisted = captor.getValue();
        assertEquals("customer@example.com", persisted.getEmail());
        assertEquals("hashed-password", persisted.getPasswordHash());
        assertEquals("CUSTOMER", persisted.getRole());
        assertTrue(persisted.getEnabled());
        assertEquals(saved, persisted);
    }
}
