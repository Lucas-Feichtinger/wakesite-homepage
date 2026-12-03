package com.company.booking.domain.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;

import org.junit.jupiter.api.Test;

import com.company.booking.interfaces.rest.dto.TicketGearRequest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.exceptions.HttpStatusException;

class TicketRulesTest {

    private static TicketGearRequest ticket(String board, String type) {
        return new TicketGearRequest(board, false, false, false, type);
    }

    @Test
    void validateGear_acceptsKnownBoardsAndTypes() {
        assertDoesNotThrow(() -> TicketRules.validateGear(
                List.of(ticket("none", "ADULT"), ticket("beginner", "CHILD"), ticket("pro", "ADULT"))));
    }

    @Test
    void validateGear_acceptsNullBoardAndType() {
        assertDoesNotThrow(() -> TicketRules.validateGear(List.of(ticket(null, null))));
    }

    @Test
    void validateGear_unknownBoard_throwsBadRequest() {
        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> TicketRules.validateGear(List.of(ticket("none", "ADULT"), ticket("supreme", "ADULT"))));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void validateGear_boardChoiceIsCaseSensitive() {
        assertThrows(HttpStatusException.class, () -> TicketRules.validateGear(List.of(ticket("Pro", "ADULT"))));
    }

    @Test
    void validateGear_unknownTicketType_throwsBadRequest() {
        HttpStatusException ex = assertThrows(HttpStatusException.class,
                () -> TicketRules.validateGear(List.of(ticket("none", "SENIOR"))));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void requireValidTicketType_nullAllowed_unknownRejected() {
        assertDoesNotThrow(() -> TicketRules.requireValidTicketType(null));
        assertDoesNotThrow(() -> TicketRules.requireValidTicketType("CHILD"));
        assertThrows(HttpStatusException.class, () -> TicketRules.requireValidTicketType("adult"));
    }

    @Test
    void defaults_nullBoardIsNone_nullTypeIsAdult() {
        assertEquals("none", TicketRules.boardChoice(ticket(null, null)));
        assertEquals("ADULT", TicketRules.ticketType(ticket(null, null)));
        assertEquals("pro", TicketRules.boardChoice(ticket("pro", "CHILD")));
        assertEquals("CHILD", TicketRules.ticketType(ticket("pro", "CHILD")));
    }
}
