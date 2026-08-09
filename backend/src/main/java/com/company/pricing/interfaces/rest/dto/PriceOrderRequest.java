package com.company.pricing.interfaces.rest.dto;

import com.company.booking.interfaces.rest.dto.TicketGearRequest;
import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;
import java.util.UUID;

@Serdeable
public record PriceOrderRequest(
        @NotNull UUID priceId,
        @NotBlank String contactName,
        @NotBlank String contactPhone,
        @Min(1) Integer quantity,
        String ticketType,
        @Size(max = 100) String recipientFirstName,
        @Size(max = 100) String recipientLastName,
        @Email @Size(max = 255) String recipientEmail,
        @Size(max = 200) String giftMessage,
        Integer couponValue,
        @Valid List<TicketGearRequest> tickets) {
}
