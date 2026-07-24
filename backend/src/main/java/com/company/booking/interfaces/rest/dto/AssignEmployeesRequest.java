package com.company.booking.interfaces.rest.dto;

import java.util.Set;
import java.util.UUID;

import io.micronaut.serde.annotation.Serdeable;

@Serdeable
public record AssignEmployeesRequest(
            Set<UUID> employeeIds) {
}