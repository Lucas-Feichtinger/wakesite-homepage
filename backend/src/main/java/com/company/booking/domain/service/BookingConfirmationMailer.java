package com.company.booking.domain.service;

import com.company.authentication.domain.model.User;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.ScheduledSession;
import jakarta.inject.Singleton;

import java.time.format.DateTimeFormatter;

@Singleton
public class BookingConfirmationMailer {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("EEEE, d MMMM yyyy");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final EmailService emailService;

    public BookingConfirmationMailer(EmailService emailService) {
        this.emailService = emailService;
    }

    public void sendConfirmation(User customer, ScheduledSession session, Booking booking) {
        String type = Boolean.TRUE.equals(booking.getExclusive())
                ? "Exklusive Lift-Miete"
                : "Gemeinsame Session";

        String subject = "Deine Buchungsbestätigung – " + session.getTitle();

        String body = """
                Hallo %s,

                deine Buchung wurde bestätigt.

                Titel: %s
                Datum: %s
                Uhrzeit: %s – %s
                Art: %s
                Personen: %d
                Kontakt: %s / %s

                Wir freuen uns auf dich am Neusiedler See!
                """.formatted(
                booking.getContactName(),
                session.getTitle(),
                session.getStartTime().format(DATE_FMT),
                session.getStartTime().format(TIME_FMT),
                session.getEndTime().format(TIME_FMT),
                type,
                booking.getPartySize(),
                booking.getContactName(),
                booking.getContactPhone());

        emailService.send(new EmailMessage(customer.getEmail(), subject, body));
    }
}
