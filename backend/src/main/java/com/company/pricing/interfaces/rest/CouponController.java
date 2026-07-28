package com.company.pricing.interfaces.rest;

import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.Body;
import io.micronaut.http.annotation.Consumes;
import io.micronaut.http.annotation.Controller;
import io.micronaut.http.annotation.Get;
import io.micronaut.http.annotation.PathVariable;
import io.micronaut.http.annotation.Post;
import io.micronaut.http.annotation.Produces;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.authentication.Authentication;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;
import jakarta.validation.Valid;

import com.company.pricing.domain.service.CouponService;
import com.company.pricing.interfaces.rest.dto.CouponPreviewRequest;
import com.company.pricing.interfaces.rest.dto.CouponPreviewResponse;
import com.company.pricing.interfaces.rest.dto.CouponResponse;

import java.util.List;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_AUTHENTICATED)
@Controller("/coupons")
public class CouponController {

    private final CouponService service;

    public CouponController(CouponService service) {
        this.service = service;
    }

    @Get("/mine")
    public List<CouponResponse> getMine(Authentication authentication) {
        return service.findMine(authentication.getName());
    }

    // Read-only estimate; never persisted or trusted by CouponService.redeem(), so client-supplied
    // amounts here are intentionally out of scope for server-side price validation.
    @Post("/{code}/preview")
    public CouponPreviewResponse preview(@PathVariable String code, @Valid @Body CouponPreviewRequest request) {
        return service.preview(code, request.ticketAmount(), request.orderTotal());
    }
}
