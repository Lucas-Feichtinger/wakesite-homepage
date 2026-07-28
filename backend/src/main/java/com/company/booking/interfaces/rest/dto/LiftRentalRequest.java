package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

@Serdeable
public record LiftRentalRequest(
                @NotNull LocalDateTime startTime,
                @NotNull LocalDateTime endTime,
                @NotBlank String contactName,
                @NotBlank String contactPhone,
                @Size(max = 50) String liftPreference,
                @Valid List<TicketGearRequest> tickets,
                @Size(max = 50) String couponCode) {
}
