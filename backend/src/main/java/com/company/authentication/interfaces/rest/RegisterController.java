package com.company.authentication.interfaces.rest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.*;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.service.RegisterService;
import com.company.authentication.interfaces.rest.dto.RegisterRequest;
import com.company.authentication.interfaces.rest.dto.RegisterResponse;
import jakarta.validation.Valid;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_ANONYMOUS)
@Controller("/register")
public class RegisterController {

    private final RegisterService registerService;

    public RegisterController(RegisterService registerService) {
        this.registerService = registerService;
    }

    @Post
    @Status(HttpStatus.CREATED)
    public RegisterResponse register(@Valid @Body RegisterRequest request) {
        User user = registerService.register(request);
        return new RegisterResponse(user.getEmail());
    }
}
