package com.company.booking.domain.service;

import java.util.List;
import java.util.Set;

import com.company.booking.interfaces.rest.dto.TicketGearRequest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

/** Ticket validation and defaults shared by session bookings and product orders. */
public final class TicketRules {

    private static final Set<String> VALID_BOARD_CHOICES = Set.of("none", "beginner", "pro");
    private static final Set<String> VALID_TICKET_TYPES = Set.of("ADULT", "CHILD");

    private TicketRules() {
    }

    /** Rejects (400) an unknown ticket type; null is allowed and defaults to ADULT. */
    public static void requireValidTicketType(String ticketType) {
        if (ticketType != null && !VALID_TICKET_TYPES.contains(ticketType)) {
            throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid ticket type: " + ticketType);
        }
    }

    /** Rejects (400) unknown board choices or ticket types in any ticket. */
    public static void validateGear(List<TicketGearRequest> tickets) {
        for (TicketGearRequest ticket : tickets) {
            String boardChoice = ticket.boardChoice();
            if (boardChoice != null && !VALID_BOARD_CHOICES.contains(boardChoice)) {
                throw new HttpStatusException(HttpStatus.BAD_REQUEST, "Invalid board choice: " + boardChoice);
            }
            requireValidTicketType(ticket.ticketType());
        }
    }

    public static String boardChoice(TicketGearRequest ticket) {
        return ticket.boardChoice() != null ? ticket.boardChoice() : "none";
    }

    public static String ticketType(TicketGearRequest ticket) {
        return ticket.ticketType() != null ? ticket.ticketType() : "ADULT";
    }
}
