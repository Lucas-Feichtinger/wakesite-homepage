package com.company.newsevents.interfaces.rest;

import io.micronaut.http.HttpStatus;
import io.micronaut.http.MediaType;
import io.micronaut.http.annotation.*;
import io.micronaut.security.annotation.Secured;
import io.micronaut.security.authentication.Authentication;
import jakarta.validation.Valid;
import io.micronaut.security.rules.SecurityRule;
import io.micronaut.validation.Validated;

import com.company.newsevents.domain.service.NewsEventService;
import com.company.newsevents.interfaces.rest.dto.NewsEventCreateRequest;
import com.company.newsevents.interfaces.rest.dto.NewsEventResponse;
import com.company.newsevents.interfaces.rest.dto.NewsEventUpdateRequest;

import java.util.List;
import java.util.UUID;

@Validated
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Secured(SecurityRule.IS_AUTHENTICATED)
@Controller("/news-events")
public class NewsEventController {

    private final NewsEventService service;

    public NewsEventController(NewsEventService service) {
        this.service = service;
    }

    @Secured(SecurityRule.IS_ANONYMOUS)
    @Get
    public List<NewsEventResponse> findAll() {
        return service.findAll();
    }

    @Secured("ADMIN")
    @Post
    public NewsEventResponse create(@Valid @Body NewsEventCreateRequest request, Authentication authentication) {
        return service.create(request, authentication.getName());
    }

    @Secured("ADMIN")
    @Put("/{id}")
    public NewsEventResponse update(UUID id, @Valid @Body NewsEventUpdateRequest request) {
        return service.update(id, request);
    }

    @Secured("ADMIN")
    @Delete("/{id}")
    @Status(HttpStatus.NO_CONTENT)
    public void delete(UUID id) {
        service.delete(id);
    }
}
