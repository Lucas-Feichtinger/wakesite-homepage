package com.company.booking.domain.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;

import java.time.LocalDateTime;
import java.util.UUID;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.authentication.domain.model.User;
import com.company.booking.domain.model.Booking;
import com.company.booking.domain.model.BookingCancelledEvent;
import com.company.booking.domain.model.ScheduledSession;
import com.company.platform.domain.service.EmailMessage;
import com.company.platform.domain.service.EmailService;

@ExtendWith(MockitoExtension.class)
class BookingCancellationMailerTest {

    @Mock
    private EmailService emailService;

    private BookingCancellationMailer mailer;

    @BeforeEach
    void setUp() {
        mailer = new BookingCancellationMailer(emailService);
    }

    private BookingCancelledEvent event(boolean byAdmin) {
        User customer = new User();
        customer.setEmail("jane@example.com");
        ScheduledSession session = new ScheduledSession();
        session.setTitle("Cable Session");
        session.setStartTime(LocalDateTime.of(2026, 12, 10, 10, 0));
        session.setEndTime(LocalDateTime.of(2026, 12, 10, 12, 0));
        Booking booking = new Booking();
        booking.setId(UUID.randomUUID());
        booking.setContactName("Jane");
        booking.setPartySize(2);
        return new BookingCancelledEvent(customer, session, booking, byAdmin);
    }

    private EmailMessage sent(boolean byAdmin) {
        mailer.onBookingCancelled(event(byAdmin));
        ArgumentCaptor<EmailMessage> captor = ArgumentCaptor.forClass(EmailMessage.class);
        verify(emailService).send(captor.capture());
        return captor.getValue();
    }

    @Test
    void onBookingCancelled_sendsMailWithSubjectAndRecipient() {
        EmailMessage mail = sent(false);

        assertEquals("jane@example.com", mail.to());
        assertEquals("Deine Buchung wurde storniert – Cable Session", mail.subject());
        assertTrue(mail.body().contains("Hallo Jane"));
        assertTrue(mail.body().contains("wie gewünscht storniert"));
    }

    @Test
    void onBookingCancelled_byAdmin_usesParkCancelledText() {
        EmailMessage mail = sent(true);

        assertTrue(mail.body().contains("von Seiten des Parks"));
        assertFalse(mail.body().contains("wie gewünscht"));
    }

    @Test
    void onBookingCancelled_emailFailure_isSwallowed() {
        doThrow(new RuntimeException("smtp down")).when(emailService).send(any());

        assertDoesNotThrow(() -> mailer.onBookingCancelled(event(false)));
    }
}
