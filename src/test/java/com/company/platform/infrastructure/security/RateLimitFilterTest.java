package com.company.platform.infrastructure.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.net.InetSocketAddress;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import io.micronaut.core.async.publisher.Publishers;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.filter.ServerFilterChain;
import reactor.core.publisher.Mono;

@ExtendWith(MockitoExtension.class)
class RateLimitFilterTest {

    @Mock
    private HttpRequest<?> request;

    @Mock
    private ServerFilterChain chain;

    private RateLimitFilter filter;

    @BeforeEach
    void setUp() {
        filter = new RateLimitFilter();
        lenient().when(request.getPath()).thenReturn("/login");
        lenient().when(request.getRemoteAddress()).thenReturn(new InetSocketAddress("203.0.113.1", 5555));
        lenient().when(chain.proceed(request)).thenReturn(Publishers.just(HttpResponse.ok()));
    }

    @Test
    void doFilter_underLimit_proceedsThroughChain() {
        var response = Mono.from(filter.doFilter(request, chain)).block();

        assertEquals(HttpStatus.OK, response.getStatus());
        verify(chain, times(1)).proceed(request);
    }

    @Test
    void doFilter_exceedsLimit_returnsTooManyRequestsWithoutCallingChain() {
        for (int i = 0; i < 10; i++) {
            Mono.from(filter.doFilter(request, chain)).block();
        }

        var response = Mono.from(filter.doFilter(request, chain)).block();

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, response.getStatus());
        assertEquals("60", response.getHeaders().get("Retry-After"));
        verify(chain, times(10)).proceed(request);
    }

    @Test
    void doFilter_differentIps_areTrackedIndependently() {
        HttpRequest<?> otherRequest = org.mockito.Mockito.mock(HttpRequest.class);
        when(otherRequest.getPath()).thenReturn("/login");
        when(otherRequest.getRemoteAddress()).thenReturn(new InetSocketAddress("198.51.100.7", 4444));
        when(chain.proceed(otherRequest)).thenReturn(Publishers.just(HttpResponse.ok()));

        for (int i = 0; i < 10; i++) {
            Mono.from(filter.doFilter(request, chain)).block();
        }
        var responseForOtherIp = Mono.from(filter.doFilter(otherRequest, chain)).block();

        assertEquals(HttpStatus.OK, responseForOtherIp.getStatus());
    }

    @Test
    void doFilter_differentPaths_areTrackedIndependently() {
        HttpRequest<?> registerRequest = org.mockito.Mockito.mock(HttpRequest.class);
        when(registerRequest.getPath()).thenReturn("/register");
        when(registerRequest.getRemoteAddress()).thenReturn(new InetSocketAddress("203.0.113.1", 5555));
        when(chain.proceed(registerRequest)).thenReturn(Publishers.just(HttpResponse.ok()));

        for (int i = 0; i < 10; i++) {
            Mono.from(filter.doFilter(request, chain)).block();
        }
        var responseForRegister = Mono.from(filter.doFilter(registerRequest, chain)).block();

        assertEquals(HttpStatus.OK, responseForRegister.getStatus());
    }
}
