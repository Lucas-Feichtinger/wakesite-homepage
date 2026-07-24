package com.company.booking.domain.service;

import jakarta.inject.Singleton;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Placeholder {@link EmailService}: logs the composed email instead of delivering it.
 * Swap in a real provider (SMTP, SES, SendGrid, ...) behind the same interface when one is configured.
 */
@Singleton
public class LoggingEmailService implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(LoggingEmailService.class);

    @Override
    public void send(EmailMessage message) {
        log.info("Email (not sent, no provider configured) to={} subject=\"{}\"\n{}",
                message.to(), message.subject(), message.body());
    }
}
