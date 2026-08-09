package com.company.authentication.interfaces.rest;

import com.company.authentication.domain.service.PasswordResetService;
import com.company.authentication.interfaces.rest.dto.PasswordResetConfirmRequest;
import com.company.authentication.interfaces.rest.dto.PasswordResetRequest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.Body;
import io.micronaut.http.annotation.Consumes;
import io.micronaut.http.annotation.Controller;
import io.micronaut.http.annotation.Post;
import io.micronaut.http.annotation.Produces;
import io.micronaut.http.annotation.Status;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;
import jakarta.validation.Valid;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_ANONYMOUS)
@Controller("/password-reset")
public class PasswordResetController {

    private final PasswordResetService passwordResetService;

    public PasswordResetController(PasswordResetService passwordResetService) {
        this.passwordResetService = passwordResetService;
    }

    @Post("/request")
    @Status(HttpStatus.OK)
    public void requestReset(@Valid @Body PasswordResetRequest request) {
        passwordResetService.requestReset(request.email());
    }

    @Post("/confirm")
    @Status(HttpStatus.OK)
    public void confirm(@Valid @Body PasswordResetConfirmRequest request) {
        passwordResetService.resetPassword(request.token(), request.newPassword());
    }
}
