package com.company.authentication.domain.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.repository.AuthenticationRepository;
import com.company.authentication.interfaces.rest.dto.AccountUpdateRequest;
import com.company.authentication.interfaces.rest.dto.PasswordUpdateRequest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

@ExtendWith(MockitoExtension.class)
class AccountServiceTest {

    @Mock
    private AuthenticationRepository authenticationRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private AccountService accountService;

    @BeforeEach
    void setUp() {
        accountService = new AccountService(authenticationRepository, passwordEncoder);
    }

    private User existingUser() {
        User user = new User();
        user.setId(UUID.randomUUID());
        user.setEmail("user@example.com");
        user.setPasswordHash("hashed-password");
        user.setFirstName("Jane");
        user.setLastName("Doe");
        return user;
    }

    @Test
    void getCurrentUser_notFound_throwsNotFound() {
        when(authenticationRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> accountService.getCurrentUser("ghost@example.com"));

        assertEquals(HttpStatus.NOT_FOUND, ex.getStatus());
    }

    @Test
    void updateProfile_newEmailAlreadyRegistered_throwsConflictAndDoesNotUpdate() {
        User user = existingUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(authenticationRepository.findByEmail("taken@example.com"))
                .thenReturn(Optional.of(existingUser()));
        var request = new AccountUpdateRequest("taken@example.com", "Jane", "Doe", null);

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> accountService.updateProfile("user@example.com", request));

        assertEquals(HttpStatus.CONFLICT, ex.getStatus());
        verify(authenticationRepository, never()).update(any());
    }

    @Test
    void updateProfile_newUniqueEmail_updatesEmailAndProfileFields() {
        User user = existingUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(authenticationRepository.findByEmail("new@example.com")).thenReturn(Optional.empty());
        when(authenticationRepository.update(any())).thenAnswer(inv -> inv.getArgument(0));
        var request = new AccountUpdateRequest("new@example.com", "Janet", "Doe", "123456");

        User updated = accountService.updateProfile("user@example.com", request);

        assertEquals("new@example.com", updated.getEmail());
        assertEquals("Janet", updated.getFirstName());
        assertEquals("123456", updated.getPhone());
    }

    @Test
    void updateProfile_sameEmailDifferentCase_doesNotTreatAsConflict() {
        User user = existingUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(authenticationRepository.update(any())).thenAnswer(inv -> inv.getArgument(0));
        var request = new AccountUpdateRequest("USER@example.com", "Jane", "Doe", null);

        accountService.updateProfile("user@example.com", request);

        verify(authenticationRepository, never()).findByEmail("USER@example.com");
        verify(authenticationRepository, times(1)).update(any());
    }

    @Test
    void updateProfile_nullEmail_keepsExistingEmail() {
        User user = existingUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(authenticationRepository.update(any())).thenAnswer(inv -> inv.getArgument(0));
        var request = new AccountUpdateRequest(null, "Jane", "Smith", null);

        User updated = accountService.updateProfile("user@example.com", request);

        assertEquals("user@example.com", updated.getEmail());
        assertEquals("Smith", updated.getLastName());
    }

    @Test
    void updatePassword_wrongCurrentPassword_throwsBadRequest() {
        User user = existingUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", user.getPasswordHash())).thenReturn(false);
        var request = new PasswordUpdateRequest("wrong", "new-password-123");

        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> accountService.updatePassword("user@example.com", request));

        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
        verify(authenticationRepository, never()).update(any());
    }

    @Test
    void updatePassword_correctCurrentPassword_encodesAndPersistsNewHash() {
        User user = existingUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("current", user.getPasswordHash())).thenReturn(true);
        when(passwordEncoder.encode("new-password-123")).thenReturn("new-hashed-password");
        var request = new PasswordUpdateRequest("current", "new-password-123");

        accountService.updatePassword("user@example.com", request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(authenticationRepository).update(captor.capture());
        assertEquals("new-hashed-password", captor.getValue().getPasswordHash());
    }

    @Test
    void updateLanguage_persistsPreferredLanguage() {
        User user = existingUser();
        when(authenticationRepository.findByEmail("user@example.com")).thenReturn(Optional.of(user));
        when(authenticationRepository.update(any())).thenAnswer(inv -> inv.getArgument(0));

        User updated = accountService.updateLanguage("user@example.com", "de");

        assertEquals("de", updated.getPreferredLanguage());
    }
}
