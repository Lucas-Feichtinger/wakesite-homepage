package com.company.booking.domain.service;

import com.company.authentication.domain.model.User;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.BookingConfirmedEvent;
import com.company.booking.domain.model.ScheduledSession;
import com.company.platform.domain.service.EmailMessage;
import com.company.platform.domain.service.EmailService;
import io.micronaut.transaction.annotation.TransactionalEventListener;
import jakarta.inject.Singleton;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Singleton
public class BookingConfirmationMailer {

    private static final Logger log = LoggerFactory.getLogger(BookingConfirmationMailer.class);
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("EEEE, d MMMM yyyy", Locale.GERMAN);
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm", Locale.GERMAN);

    private final EmailService emailService;

    public BookingConfirmationMailer(EmailService emailService) {
        this.emailService = emailService;
    }

    /** Sends the confirmation mail after the booking transaction commits; failures are logged, never rethrown. */
    @TransactionalEventListener(TransactionalEventListener.TransactionPhase.AFTER_COMMIT)
    public void onBookingConfirmed(BookingConfirmedEvent event) {
        // The booking is already committed: a mail failure must not turn the response into an error.
        try {
            sendConfirmation(event.customer(), event.session(), event.booking());
        } catch (RuntimeException e) {
            log.error("Booking confirmation mail failed for booking {}", event.booking().getId(), e);
        }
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
