package com.company.authentication.interfaces.rest;

import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.*;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.authentication.Authentication;
import io.micronaut.validation.Validated;
import jakarta.validation.Valid;

import com.company.authentication.domain.service.UserAdminService;
import com.company.authentication.interfaces.rest.dto.UserAdminResponse;
import com.company.authentication.interfaces.rest.dto.UserAdminUpdateRequest;

import java.util.List;
import java.util.UUID;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured("ADMIN")
@Controller("/users")
public class UserAdminController {

    private final UserAdminService service;

    public UserAdminController(UserAdminService service) {
        this.service = service;
    }

    @Get
    public List<UserAdminResponse> findAll() {
        return service.findAll();
    }

    @Put("/{id}")
    public UserAdminResponse update(UUID id, @Valid @Body UserAdminUpdateRequest request, Authentication authentication) {
        return service.update(id, request, authentication.getName());
    }
}
