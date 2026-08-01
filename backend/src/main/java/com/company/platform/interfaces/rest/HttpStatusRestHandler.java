package com.company.platform.interfaces.rest;

import com.company.platform.interfaces.rest.dto.ErrorResponse;
import io.micronaut.context.annotation.Replaces;
import io.micronaut.context.annotation.Requires;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.annotation.Produces;
import io.micronaut.http.exceptions.HttpStatusException;
import io.micronaut.http.server.exceptions.ExceptionHandler;
import io.micronaut.http.server.exceptions.HttpStatusHandler;
import jakarta.inject.Singleton;

@Produces
@Singleton
@Requires(classes = {HttpStatusException.class, ExceptionHandler.class})
@Replaces(HttpStatusHandler.class)
public class HttpStatusRestHandler
        implements ExceptionHandler<HttpStatusException, HttpResponse<ErrorResponse>> {

    @Override
    public HttpResponse<ErrorResponse> handle(HttpRequest request, HttpStatusException exception) {
        return HttpResponse.status(exception.getStatus())
                .body(ErrorResponse.of(
                        exception.getStatus().getCode(),
                        exception.getStatus().getReason(),
                        exception.getMessage()));
    }
}
