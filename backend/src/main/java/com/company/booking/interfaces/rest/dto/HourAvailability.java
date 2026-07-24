package com.company.booking.interfaces.rest.dto;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record HourAvailability(
                String hour,
                int sharedRiders,
                int exclusiveLiftsUsed,
                boolean bookable) {
}
