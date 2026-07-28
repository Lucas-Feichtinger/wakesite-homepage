package com.company.authentication.interfaces.rest;

import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.*;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.authentication.Authentication;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;

import com.company.authentication.domain.model.User;
import com.company.authentication.domain.service.AccountService;
import com.company.authentication.interfaces.rest.dto.AccountResponse;
import com.company.authentication.interfaces.rest.dto.AccountUpdateRequest;
import com.company.authentication.interfaces.rest.dto.LanguageUpdateRequest;
import com.company.authentication.interfaces.rest.dto.PasswordUpdateRequest;
import jakarta.validation.Valid;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_AUTHENTICATED)
@Controller("/account")
public class AccountController {

    private final AccountService accountService;

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @Get
    public AccountResponse get(Authentication authentication) {
        return toResponse(accountService.getCurrentUser(authentication.getName()));
    }

    @Put
    public AccountResponse update(Authentication authentication, @Valid @Body AccountUpdateRequest request) {
        return toResponse(accountService.updateProfile(authentication.getName(), request));
    }

    @Put("/password")
    public void updatePassword(Authentication authentication, @Valid @Body PasswordUpdateRequest request) {
        accountService.updatePassword(authentication.getName(), request);
    }

    @Put("/language")
    public AccountResponse updateLanguage(Authentication authentication, @Valid @Body LanguageUpdateRequest request) {
        return toResponse(accountService.updateLanguage(authentication.getName(), request.language()));
    }

    private AccountResponse toResponse(User user) {
        return new AccountResponse(
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                user.getRole(),
                user.getPreferredLanguage());
    }
}
