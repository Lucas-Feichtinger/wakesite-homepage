package com.company.platform.infrastructure.mail;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;

import org.junit.jupiter.api.Test;

import com.company.platform.domain.service.EmailMessage;

/**
 * Relies on logback.xml (root INFO, console appender, which writes to the current System.out).
 * Logback is runtime-only on the test classpath, so the console output is inspected instead.
 */
class LoggingEmailServiceTest {

    @Test
    void send_logsRecipientAndSubjectButNotBodyAtInfo() {
        PrintStream original = System.out;
        ByteArrayOutputStream captured = new ByteArrayOutputStream();
        System.setOut(new PrintStream(captured, true));
        try {
            new LoggingEmailService().send(new EmailMessage("a@example.com", "Reset subject",
                    "https://example.com/reset?token=SECRET-TOKEN-123"));
        } finally {
            System.setOut(original);
        }

        String output = captured.toString();
        assertTrue(output.contains("a@example.com"), output);
        assertTrue(output.contains("Reset subject"), output);
        assertFalse(output.contains("SECRET-TOKEN-123"), output);
    }
}
