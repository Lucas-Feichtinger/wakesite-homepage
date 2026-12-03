package com.company.platform.interfaces.rest;

import java.sql.SQLException;

import com.company.platform.interfaces.rest.dto.ErrorResponse;
import io.micronaut.context.annotation.Requires;
import io.micronaut.data.exceptions.DataAccessException;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.annotation.Produces;
import io.micronaut.http.server.exceptions.ExceptionHandler;
import jakarta.inject.Singleton;

/**
 * Maps unique-constraint violations (SQLState 23505, e.g. concurrent duplicate inserts) to 409 Conflict;
 * all other data access errors are delegated to {@link GlobalRestHandler} (500).
 */
@Produces
@Singleton
@Requires(classes = {DataAccessException.class, ExceptionHandler.class})
public class UniqueConstraintRestHandler
        implements ExceptionHandler<DataAccessException, HttpResponse<ErrorResponse>> {

    private static final String UNIQUE_VIOLATION = "23505";

    private final GlobalRestHandler fallback;

    public UniqueConstraintRestHandler(GlobalRestHandler fallback) {
        this.fallback = fallback;
    }

    @Override
    public HttpResponse<ErrorResponse> handle(HttpRequest request, DataAccessException exception) {
        if (!isUniqueViolation(exception)) {
            return fallback.handle(request, exception);
        }
        return HttpResponse.status(HttpStatus.CONFLICT)
                .body(ErrorResponse.of(
                        HttpStatus.CONFLICT.getCode(),
                        HttpStatus.CONFLICT.getReason(),
                        "The resource already exists or conflicts with existing data."));
    }

    static boolean isUniqueViolation(Throwable exception) {
        for (Throwable t = exception; t != null; t = t.getCause()) {
            if (t instanceof SQLException sql && UNIQUE_VIOLATION.equals(sql.getSQLState())) {
                return true;
            }
        }
        return false;
    }
}
