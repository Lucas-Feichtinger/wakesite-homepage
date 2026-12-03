package com.company.booking.domain.service;

import com.company.authentication.domain.model.User;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.BookingCancelledEvent;
import com.company.booking.domain.model.ScheduledSession;
import com.company.platform.domain.service.EmailMessage;
import com.company.platform.domain.service.EmailService;
import io.micronaut.transaction.annotation.TransactionalEventListener;
import jakarta.inject.Singleton;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.time.format.DateTimeFormatter;
import java.util.Locale;

/**
 * Sends the German cancellation mail for a {@link BookingCancelledEvent}. The text differs depending on whether the
 * customer or the park cancelled. Mirrors {@code BookingConfirmationMailer}.
 */
@Singleton
public class BookingCancellationMailer {

    private static final Logger log = LoggerFactory.getLogger(BookingCancellationMailer.class);
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("EEEE, d MMMM yyyy", Locale.GERMAN);
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm", Locale.GERMAN);

    private final EmailService emailService;

    public BookingCancellationMailer(EmailService emailService) {
        this.emailService = emailService;
    }

    /** Sends the cancellation mail after the transaction commits; failures are logged, never rethrown. */
    @TransactionalEventListener(TransactionalEventListener.TransactionPhase.AFTER_COMMIT)
    public void onBookingCancelled(BookingCancelledEvent event) {
        // The cancellation is already committed: a mail failure must not turn the response into an error.
        try {
            sendCancellation(event.customer(), event.session(), event.booking(), event.byAdmin());
        } catch (RuntimeException e) {
            log.error("Booking cancellation mail failed for booking {}", event.booking().getId(), e);
        }
    }

    public void sendCancellation(User customer, ScheduledSession session, Booking booking, boolean byAdmin) {
        String subject = "Deine Buchung wurde storniert – " + session.getTitle();

        String reason = byAdmin
                ? "leider mussten wir deine Buchung von Seiten des Parks stornieren. "
                        + "Bei Fragen oder für einen Ersatztermin melde dich bitte bei uns."
                : "deine Buchung wurde wie gewünscht storniert.";

        String body = """
                Hallo %s,

                %s

                Titel: %s
                Datum: %s
                Uhrzeit: %s – %s
                Personen: %d

                Wir hoffen, dich bald am Neusiedler See zu sehen!
                """.formatted(
                booking.getContactName(),
                reason,
                session.getTitle(),
                session.getStartTime().format(DATE_FMT),
                session.getStartTime().format(TIME_FMT),
                session.getEndTime().format(TIME_FMT),
                booking.getPartySize());

        emailService.send(new EmailMessage(customer.getEmail(), subject, body));
    }
}
