package com.company.platform.interfaces.rest;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.sql.SQLException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.company.platform.interfaces.rest.dto.ErrorResponse;

import io.micronaut.data.exceptions.DataAccessException;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class UniqueConstraintRestHandlerTest {

    @Mock
    private GlobalRestHandler fallback;
    @Mock
    private HttpRequest<?> request;

    private UniqueConstraintRestHandler handler;

    @BeforeEach
    void setUp() {
        handler = new UniqueConstraintRestHandler(fallback);
    }

    @Test
    void handle_sqlState23505_returnsConflictErrorResponse() {
        DataAccessException ex = new DataAccessException("dup", new SQLException("duplicate key", "23505"));

        HttpResponse<ErrorResponse> response = handler.handle(request, ex);

        assertEquals(HttpStatus.CONFLICT, response.status());
        assertEquals(409, response.body().status());
        assertEquals("Conflict", response.body().error());
        verify(fallback, never()).handle(any(), any());
    }

    @Test
    void handle_nestedSqlState23505_returnsConflict() {
        DataAccessException ex = new DataAccessException("dup",
                new RuntimeException(new SQLException("duplicate key", "23505")));

        assertEquals(HttpStatus.CONFLICT, handler.handle(request, ex).status());
    }

    @Test
    void handle_otherSqlState_delegatesToGlobalHandler() {
        DataAccessException ex = new DataAccessException("fk", new SQLException("fk violation", "23503"));
        HttpResponse<ErrorResponse> expected = HttpResponse.serverError();
        when(fallback.handle(request, ex)).thenReturn(expected);

        assertSame(expected, handler.handle(request, ex));
    }

    @Test
    void handle_noSqlCause_delegatesToGlobalHandler() {
        DataAccessException ex = new DataAccessException("boom");
        HttpResponse<ErrorResponse> expected = HttpResponse.serverError();
        when(fallback.handle(request, ex)).thenReturn(expected);

        assertSame(expected, handler.handle(request, ex));
    }
}
