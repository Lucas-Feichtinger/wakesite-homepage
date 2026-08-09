package com.company.platform.interfaces.rest;

import com.company.platform.interfaces.rest.dto.ErrorResponse;
import io.micronaut.context.annotation.Replaces;
import io.micronaut.context.annotation.Requires;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.annotation.Produces;
import io.micronaut.http.server.exceptions.ExceptionHandler;
import io.micronaut.validation.exceptions.ConstraintExceptionHandler;
import jakarta.inject.Singleton;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Path;

import java.util.stream.Collectors;

@Produces
@Singleton
@Requires(classes = {ConstraintViolationException.class, ExceptionHandler.class})
@Replaces(ConstraintExceptionHandler.class)
public class ConstraintViolationRestHandler
        implements ExceptionHandler<ConstraintViolationException, HttpResponse<ErrorResponse>> {

    @Override
    public HttpResponse<ErrorResponse> handle(HttpRequest request, ConstraintViolationException exception) {
        String message = exception.getConstraintViolations().stream()
                .map(this::describe)
                .collect(Collectors.joining("; "));

        if (message.isBlank()) {
            message = "Validation failed.";
        }

        return HttpResponse.badRequest(
                ErrorResponse.of(HttpStatus.BAD_REQUEST.getCode(), "Bad Request", message));
    }

    private String describe(ConstraintViolation<?> violation) {
        String field = lastPathNode(violation.getPropertyPath());
        return field + ": " + violation.getMessage();
    }

    private String lastPathNode(Path path) {
        String field = null;
        for (Path.Node node : path) {
            field = node.getName();
        }
        return field == null ? "value" : field;
    }
}
