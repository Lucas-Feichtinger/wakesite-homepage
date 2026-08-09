package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record TicketGearRequest(
                String boardChoice,
                Boolean wetsuit,
                Boolean coaching,
                Boolean foil,
                String ticketType) {
}
