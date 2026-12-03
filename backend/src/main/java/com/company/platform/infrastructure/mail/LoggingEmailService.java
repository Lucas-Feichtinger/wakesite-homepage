package com.company.platform.infrastructure.mail;

import com.company.platform.domain.service.EmailMessage;
import com.company.platform.domain.service.EmailService;
import jakarta.inject.Singleton;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Placeholder {@link EmailService}: logs the composed email instead of delivering it.
 * Swap in a real provider (SMTP, SES, SendGrid, ...) behind the same interface when one is configured.
 * The body is logged only at DEBUG because it may contain password-reset links.
 */
@Singleton
public class LoggingEmailService implements EmailService {

    private static final Logger log = LoggerFactory.getLogger(LoggingEmailService.class);

    @Override
    public void send(EmailMessage message) {
        log.info("Email (not sent, no provider configured) to={} subject=\"{}\"", message.to(), message.subject());
        // Body only at DEBUG: it can contain password-reset links.
        log.debug("Email body:\n{}", message.body());
    }
}
