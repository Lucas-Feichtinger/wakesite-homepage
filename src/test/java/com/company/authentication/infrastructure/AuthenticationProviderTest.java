package com.company.authentication.infrastructure;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;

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

    private User enabledUser() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("user@example.com");
        user.setPasswordHash("hashed-password");
        user.setEnabled(true);
        user.setRole("CUSTOMER");
        return user;
    }

    @Test
    void authenticate_unknownEmail_returnsCredentialsDoNotMatchFailure() {
        when(authenticationRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());
        var credentials = new UsernamePasswordCredentials("ghost@example.com", "any-password");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertFalse(response.isAuthenticated());
        assertEquals(AuthenticationFailureReason.CREDENTIALS_DO_NOT_MATCH,
                ((AuthenticationFailed) response).getReason());
    }

    @Test
    void authenticate_disabledUser_returnsUserDisabledFailureWithoutCheckingPassword() {
        User user = enabledUser();
        user.setEnabled(false);
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        var credentials = new UsernamePasswordCredentials("user@example.com", "correct-password");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertFalse(response.isAuthenticated());
        assertEquals(AuthenticationFailureReason.USER_DISABLED, ((AuthenticationFailed) response).getReason());
    }

    @Test
    void authenticate_nullEnabledFlag_failsClosedAsDisabled() {
        User user = enabledUser();
        user.setEnabled(null);
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        var credentials = new UsernamePasswordCredentials("user@example.com", "correct-password");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertFalse(response.isAuthenticated());
        assertEquals(AuthenticationFailureReason.USER_DISABLED, ((AuthenticationFailed) response).getReason());
    }

    @Test
    void authenticate_wrongPassword_returnsCredentialsDoNotMatchFailure() {
        User user = enabledUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", user.getPasswordHash())).thenReturn(false);
        var credentials = new UsernamePasswordCredentials("user@example.com", "wrong-password");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertFalse(response.isAuthenticated());
        assertEquals(AuthenticationFailureReason.CREDENTIALS_DO_NOT_MATCH,
                ((AuthenticationFailed) response).getReason());
    }

    @Test
    void authenticate_validCredentials_returnsSuccessWithUserRole() {
        User user = enabledUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("correct-password", user.getPasswordHash())).thenReturn(true);
        var credentials = new UsernamePasswordCredentials("user@example.com", "correct-password");

        AuthenticationResponse response = authenticationProvider.authenticate(null, credentials);

        assertTrue(response.isAuthenticated());
        var authentication = response.getAuthentication().orElseThrow();
        assertEquals("user@example.com", authentication.getName());
        assertTrue(authentication.getRoles().contains("CUSTOMER"));
    }
}
