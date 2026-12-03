package com.company.platform.infrastructure.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.net.InetSocketAddress;
import java.util.concurrent.atomic.AtomicReference;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.reactivestreams.Publisher;
import org.reactivestreams.Subscriber;
import org.reactivestreams.Subscription;

import io.micronaut.core.async.publisher.Publishers;
import io.micronaut.http.HttpHeaders;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.MutableHttpResponse;
import io.micronaut.http.filter.ServerFilterChain;

@ExtendWith(MockitoExtension.class)
class RateLimitFilterTest {

    @Mock
    private ServerFilterChain chain;

    private RateLimitFilter rateLimitFilter;

    @BeforeEach
    void setUp() {
        rateLimitFilter = new RateLimitFilter(false);
    }

    private HttpRequest<?> request(String ip, String path) {
        HttpRequest<?> request = org.mockito.Mockito.mock(HttpRequest.class);
        when(request.getRemoteAddress()).thenReturn(new InetSocketAddress(ip, 12345));
        when(request.getPath()).thenReturn(path);
        return request;
    }

    private MutableHttpResponse<?> block(Publisher<MutableHttpResponse<?>> publisher) {
        AtomicReference<MutableHttpResponse<?>> result = new AtomicReference<>();
        publisher.subscribe(new Subscriber<>() {
            @Override
            public void onSubscribe(Subscription subscription) {
                subscription.request(Long.MAX_VALUE);
            }

            @Override
            public void onNext(MutableHttpResponse<?> response) {
                result.set(response);
            }

            @Override
            public void onError(Throwable throwable) {
                throw new RuntimeException(throwable);
            }

            @Override
            public void onComplete() {
            }
        });
        return result.get();
    }

    @Test
    void doFilter_underLimit_proceedsThroughChain() {
        HttpRequest<?> request = request("10.0.0.1", "/login");
        MutableHttpResponse<?> chainResponse = HttpResponse.ok();
        when(chain.proceed(request)).thenReturn(Publishers.just(chainResponse));

        MutableHttpResponse<?> response = block(rateLimitFilter.doFilter(request, chain));

        assertEquals(chainResponse, response);
    }

    @Test
    void doFilter_exceedsLimit_returnsTooManyRequestsWithoutCallingChain() {
        HttpRequest<?> request = request("10.0.0.2", "/login");
        when(chain.proceed(request)).thenReturn(Publishers.just(HttpResponse.ok()));

        for (int i = 0; i < 10; i++) {
            block(rateLimitFilter.doFilter(request, chain));
        }
        MutableHttpResponse<?> blocked = block(rateLimitFilter.doFilter(request, chain));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blocked.status());
        verify(chain, times(10)).proceed(any());
    }

    @Test
    void doFilter_differentIps_areTrackedIndependently() {
        HttpRequest<?> firstIpRequest = request("10.0.0.3", "/login");
        HttpRequest<?> secondIpRequest = request("10.0.0.4", "/login");
        when(chain.proceed(any())).thenReturn(Publishers.just(HttpResponse.ok()));

        for (int i = 0; i < 10; i++) {
            block(rateLimitFilter.doFilter(firstIpRequest, chain));
        }
        MutableHttpResponse<?> firstIpBlocked = block(rateLimitFilter.doFilter(firstIpRequest, chain));
        MutableHttpResponse<?> secondIpAllowed = block(rateLimitFilter.doFilter(secondIpRequest, chain));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, firstIpBlocked.status());
        assertEquals(HttpStatus.OK, secondIpAllowed.status());
    }

    @Test
    void doFilter_differentPaths_areTrackedIndependently() {
        HttpRequest<?> loginRequest = request("10.0.0.5", "/login");
        HttpRequest<?> registerRequest = request("10.0.0.5", "/register");
        when(chain.proceed(any())).thenReturn(Publishers.just(HttpResponse.ok()));

        for (int i = 0; i < 10; i++) {
            block(rateLimitFilter.doFilter(loginRequest, chain));
        }
        MutableHttpResponse<?> loginBlocked = block(rateLimitFilter.doFilter(loginRequest, chain));
        MutableHttpResponse<?> registerAllowed = block(rateLimitFilter.doFilter(registerRequest, chain));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, loginBlocked.status());
        assertEquals(HttpStatus.OK, registerAllowed.status());
    }

    private HttpRequest<?> requestWithForwardedFor(String remoteIp, String path, String forwardedFor) {
        HttpRequest<?> request = org.mockito.Mockito.mock(HttpRequest.class);
        HttpHeaders headers = org.mockito.Mockito.mock(HttpHeaders.class);
        lenient().when(headers.get("X-Forwarded-For")).thenReturn(forwardedFor);
        lenient().when(request.getHeaders()).thenReturn(headers);
        lenient().when(request.getRemoteAddress()).thenReturn(new InetSocketAddress(remoteIp, 12345));
        lenient().when(request.getPath()).thenReturn(path);
        return request;
    }

    private void exhaust(RateLimitFilter filter, HttpRequest<?> request) {
        for (int i = 0; i < 10; i++) {
            block(filter.doFilter(request, chain));
        }
    }

    // ---- B11 ----

    @Test
    void trustForwardedFor_usesLastEntry() {
        RateLimitFilter filter = new RateLimitFilter(true);
        when(chain.proceed(any())).thenReturn(Publishers.just(HttpResponse.ok()));
        exhaust(filter, requestWithForwardedFor("10.0.0.9", "/login", "1.1.1.1, 9.9.9.9"));

        // same last hop, different (client-controlled) first hop -> same bucket
        MutableHttpResponse<?> sameLast = block(filter.doFilter(
                requestWithForwardedFor("10.0.0.9", "/login", "2.2.2.2, 9.9.9.9"), chain));
        // different last hop -> own bucket
        MutableHttpResponse<?> otherLast = block(filter.doFilter(
                requestWithForwardedFor("10.0.0.9", "/login", "1.1.1.1, 8.8.8.8"), chain));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, sameLast.status());
        assertEquals(HttpStatus.OK, otherLast.status());
    }

    @Test
    void trustForwardedFor_withoutHeader_fallsBackToRemoteAddress() {
        RateLimitFilter filter = new RateLimitFilter(true);
        when(chain.proceed(any())).thenReturn(Publishers.just(HttpResponse.ok()));
        exhaust(filter, requestWithForwardedFor("10.0.0.10", "/login", null));

        MutableHttpResponse<?> blocked = block(filter.doFilter(
                requestWithForwardedFor("10.0.0.10", "/login", " "), chain));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blocked.status());
    }

    @Test
    void doNotTrustForwardedFor_ignoresHeader() {
        RateLimitFilter filter = new RateLimitFilter(false);
        when(chain.proceed(any())).thenReturn(Publishers.just(HttpResponse.ok()));
        exhaust(filter, requestWithForwardedFor("10.0.0.11", "/login", "1.1.1.1"));

        // spoofed header must not give a fresh bucket
        MutableHttpResponse<?> blocked = block(filter.doFilter(
                requestWithForwardedFor("10.0.0.11", "/login", "3.3.3.3"), chain));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blocked.status());
    }

    @Test
    void couponPreview_isRateLimitedAcrossDifferentCodes() {
        when(chain.proceed(any())).thenReturn(Publishers.just(HttpResponse.ok()));
        for (int i = 0; i < 10; i++) {
            block(rateLimitFilter.doFilter(request("10.0.0.12", "/coupons/CODE" + i + "/preview"), chain));
        }

        MutableHttpResponse<?> blocked = block(rateLimitFilter.doFilter(
                request("10.0.0.12", "/coupons/ANOTHER/preview"), chain));

        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blocked.status());
    }
}
