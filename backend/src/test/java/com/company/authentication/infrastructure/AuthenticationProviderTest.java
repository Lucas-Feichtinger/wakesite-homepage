package com.company.authentication.infrastructure;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;

import io.micronaut.security.authentication.AuthenticationFailed;
import io.micronaut.security.authentication.AuthenticationFailureReason;
import io.micronaut.security.authentication.AuthenticationResponse;
import io.micronaut.security.authentication.UsernamePasswordCredentials;

@ExtendWith(MockitoExtension.class)
class AuthenticationProviderTest {

    @Mock
    private AuthenticationRepository authenticationRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private AuthenticationProvider authenticationProvider;

    @BeforeEach
    void setUp() {
        authenticationProvider = new AuthenticationProvider(authenticationRepository, passwordEncoder);
    }

    private User user(Boolean enabled) {
        User user = new User();
        user.setEmail("customer@example.com");
        user.setPasswordHash("hashed-password");
        user.setEnabled(enabled);
        user.setRole("CUSTOMER");
        return user;
    }

    @Test
    void authenticate_unknownEmail_returnsCredentialsDoNotMatch() {
        when(authenticationRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());
        var credentials = new UsernamePasswordCredentials("ghost@example.com", "password123");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertFalse(response.isAuthenticated());
        assertEquals(AuthenticationFailureReason.CREDENTIALS_DO_NOT_MATCH,
                ((AuthenticationFailed) response).getReason());
    }

    @Test
    void authenticate_disabledUser_returnsUserDisabledWithoutCheckingPassword() {
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(user(false)));
        var credentials = new UsernamePasswordCredentials("customer@example.com", "password123");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertFalse(response.isAuthenticated());
        assertEquals(AuthenticationFailureReason.USER_DISABLED, ((AuthenticationFailed) response).getReason());
    }

    @Test
    void authenticate_nullEnabledFlag_failsClosedAsUserDisabled() {
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(user(null)));
        var credentials = new UsernamePasswordCredentials("customer@example.com", "password123");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertFalse(response.isAuthenticated());
        assertEquals(AuthenticationFailureReason.USER_DISABLED, ((AuthenticationFailed) response).getReason());
    }

    @Test
    void authenticate_wrongPassword_returnsCredentialsDoNotMatch() {
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(user(true)));
        when(passwordEncoder.matches("wrong-password", "hashed-password")).thenReturn(false);
        var credentials = new UsernamePasswordCredentials("customer@example.com", "wrong-password");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertFalse(response.isAuthenticated());
        assertEquals(AuthenticationFailureReason.CREDENTIALS_DO_NOT_MATCH,
                ((AuthenticationFailed) response).getReason());
    }

    @Test
    void authenticate_validCredentials_returnsSuccessWithRole() {
        when(authenticationRepository.findByEmail("customer@example.com")).thenReturn(Optional.of(user(true)));
        when(passwordEncoder.matches("password123", "hashed-password")).thenReturn(true);
        var credentials = new UsernamePasswordCredentials("customer@example.com", "password123");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertTrue(response.isAuthenticated());
        assertEquals("customer@example.com", response.getAuthentication().orElseThrow().getName());
        assertTrue(response.getAuthentication().orElseThrow().getRoles().contains("CUSTOMER"));
    }
}
