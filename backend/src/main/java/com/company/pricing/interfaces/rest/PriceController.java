package com.company.pricing.interfaces.rest;

import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.*;
import io.micronaut.security.annotation.Secured;
import jakarta.validation.Valid;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;

import com.company.pricing.domain.service.PriceService;
import com.company.pricing.interfaces.rest.dto.AddonPriceResponse;
import com.company.pricing.interfaces.rest.dto.PriceResponse;
import com.company.pricing.interfaces.rest.dto.PriceUpdateRequest;

import java.util.List;
import java.util.UUID;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_AUTHENTICATED)
@Controller("/prices")
public class PriceController {

    private final PriceService service;

    public PriceController(PriceService service) {
        this.service = service;
    }

    @Secured(SecurityRule.IS_ANONYMOUS)
    @Get
    public List<PriceResponse> findAll() {
        return service.findAll();
    }

    @Secured(SecurityRule.IS_ANONYMOUS)
    @Get("/addons")
    public List<AddonPriceResponse> addons() {
        return service.findAddonPrices();
    }

    @Secured("ADMIN")
    @Put("/{id}")
    public PriceResponse update(UUID id, @Valid @Body PriceUpdateRequest request) {
        return service.update(id, request);
    }
}
