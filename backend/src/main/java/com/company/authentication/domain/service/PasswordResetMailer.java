package com.company.authentication.domain.service;

import com.company.authentication.domain.model.User;
import com.company.platform.domain.service.EmailMessage;
import com.company.platform.domain.service.EmailService;

import jakarta.inject.Singleton;

@Singleton
public class PasswordResetMailer {

    private final EmailService emailService;

    public PasswordResetMailer(EmailService emailService) {
        this.emailService = emailService;
    }

    public void sendResetLink(User user, String resetLink, int ttlMinutes) {
        String body = """
                Hallo %s,

                du hast eine Passwort-Zurücksetzung angefordert. Klicke auf den folgenden Link, um ein neues Passwort zu vergeben:

                %s

                Der Link ist %d Minuten gültig. Falls du das nicht warst, kannst du diese E-Mail ignorieren.
                """.formatted(
                user.getFirstName() != null ? user.getFirstName() : user.getEmail(),
                resetLink,
                ttlMinutes);

        emailService.send(new EmailMessage(user.getEmail(), "Passwort zurücksetzen", body));
    }
}
