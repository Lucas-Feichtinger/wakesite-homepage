package com.company.booking.domain.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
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
import com.company.booking.domain.model.BookingConfirmedEvent;
import com.company.booking.domain.model.ScheduledSession;
import com.company.platform.domain.service.EmailMessage;
import com.company.platform.domain.service.EmailService;

@ExtendWith(MockitoExtension.class)
class BookingConfirmationMailerTest {

    @Mock
    private EmailService emailService;

    private BookingConfirmationMailer mailer;

    @BeforeEach
    void setUp() {
        mailer = new BookingConfirmationMailer(emailService);
    }

    private BookingConfirmedEvent event() {
        User customer = new User();
        customer.setEmail("customer@example.com");
        ScheduledSession session = new ScheduledSession();
        session.setTitle("Evening Ride");
        session.setStartTime(LocalDateTime.of(2027, 3, 1, 18, 0));
        session.setEndTime(LocalDateTime.of(2027, 3, 1, 19, 0));
        Booking booking = new Booking();
        booking.setId(UUID.randomUUID());
        booking.setContactName("Jane");
        booking.setContactPhone("12345");
        booking.setPartySize(2);
        booking.setExclusive(false);
        return new BookingConfirmedEvent(customer, session, booking);
    }

    @Test
    void onBookingConfirmed_sendsGermanFormattedMail() {
        mailer.onBookingConfirmed(event());

        ArgumentCaptor<EmailMessage> captor = ArgumentCaptor.forClass(EmailMessage.class);
        verify(emailService).send(captor.capture());
        assertEquals("customer@example.com", captor.getValue().to());
        assertTrue(captor.getValue().body().contains("Montag, 1 März 2027"), captor.getValue().body());
    }

    @Test
    void onBookingConfirmed_mailFailure_isSwallowed() {
        doThrow(new RuntimeException("smtp down")).when(emailService).send(any());

        assertDoesNotThrow(() -> mailer.onBookingConfirmed(event()));
    }
}
