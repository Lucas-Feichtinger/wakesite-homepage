package com.company.booking.interfaces.rest.dto;

import java.util.Set;
import java.util.UUID;

import io.micronaut.serde.annotation.Serdeable;
import jakarta.validation.constraints.NotEmpty;

@Serdeable
public record AssignEmployeesRequest(
            @NotEmpty Set<UUID> employeeIds) {
}