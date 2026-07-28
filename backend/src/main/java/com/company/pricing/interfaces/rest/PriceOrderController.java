package com.company.pricing.interfaces.rest;

import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.Body;
import io.micronaut.http.annotation.Consumes;
import io.micronaut.http.annotation.Controller;
import io.micronaut.http.annotation.Post;
import io.micronaut.http.annotation.Produces;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.authentication.Authentication;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;
import jakarta.validation.Valid;

import com.company.pricing.domain.service.PriceOrderService;
import com.company.pricing.interfaces.rest.dto.PriceOrderRequest;
import com.company.pricing.interfaces.rest.dto.PriceOrderResponse;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_AUTHENTICATED)
@Controller("/price-orders")
public class PriceOrderController {

    private final PriceOrderService service;

    public PriceOrderController(PriceOrderService service) {
        this.service = service;
    }

    @Post
    public PriceOrderResponse create(Authentication authentication, @Valid @Body PriceOrderRequest request) {
        return service.create(authentication.getName(), request);
    }
}
