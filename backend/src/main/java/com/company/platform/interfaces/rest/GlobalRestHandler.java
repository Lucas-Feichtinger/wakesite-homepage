package com.company.platform.interfaces.rest;

import com.company.platform.interfaces.rest.dto.ErrorResponse;
import io.micronaut.context.annotation.Requires;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.annotation.Produces;
import io.micronaut.http.server.exceptions.ExceptionHandler;
import jakarta.inject.Singleton;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Produces
@Singleton
@Requires(classes = {Throwable.class, ExceptionHandler.class})
public class GlobalRestHandler implements ExceptionHandler<Throwable, HttpResponse<ErrorResponse>> {

    private static final Logger LOG = LoggerFactory.getLogger(GlobalRestHandler.class);

    @Override
    public HttpResponse<ErrorResponse> handle(HttpRequest request, Throwable exception) {
        LOG.error("Unhandled exception while processing {} {}", request.getMethod(), request.getPath(), exception);

        return HttpResponse.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ErrorResponse.of(
                        HttpStatus.INTERNAL_SERVER_ERROR.getCode(),
                        HttpStatus.INTERNAL_SERVER_ERROR.getReason(),
                        "An unexpected error occurred. Please try again later."));
    }
}
