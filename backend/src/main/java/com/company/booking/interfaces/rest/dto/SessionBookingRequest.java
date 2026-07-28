package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

@Serdeable
public record SessionBookingRequest(
                @NotBlank String contactName,
                @NotBlank String contactPhone,
                @Min(1) Integer partySize,
                Boolean exclusive,
                @Valid List<TicketGearRequest> tickets,
                @Size(max = 50) String couponCode) {
}
