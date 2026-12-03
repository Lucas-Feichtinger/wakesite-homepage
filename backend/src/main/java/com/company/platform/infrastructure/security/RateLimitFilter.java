package com.company.platform.infrastructure.security;

import java.net.InetSocketAddress;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

import org.reactivestreams.Publisher;

import com.company.platform.interfaces.rest.dto.ErrorResponse;

import io.micronaut.context.annotation.Value;
import io.micronaut.core.async.publisher.Publishers;
import io.micronaut.http.HttpRequest;
import io.micronaut.http.HttpResponse;
import io.micronaut.http.HttpStatus;
import io.micronaut.http.MutableHttpResponse;
import io.micronaut.http.annotation.Filter;
import io.micronaut.http.filter.HttpServerFilter;
import io.micronaut.http.filter.ServerFilterChain;
import io.micronaut.scheduling.annotation.Scheduled;

// Throttles login/register attempts and coupon-code guessing per client IP.
@Filter({"/login", "/register", "/password-reset/**", "/coupons/*/preview"})
public class RateLimitFilter implements HttpServerFilter {

    private static final int MAX_ATTEMPTS = 10;
    private static final Duration WINDOW = Duration.ofMinutes(1);

    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final boolean trustForwardedFor;

    // Only enable behind a proxy that overwrites X-Forwarded-For; otherwise clients can spoof their IP.
    public RateLimitFilter(@Value("${wakesite.rate-limit.trust-forwarded-for:false}") boolean trustForwardedFor) {
        this.trustForwardedFor = trustForwardedFor;
    }

    @Override
    public Publisher<MutableHttpResponse<?>> doFilter(HttpRequest<?> request, ServerFilterChain chain) {
        String path = request.getPath();
        // All coupon codes share one bucket, otherwise each guessed code would get a fresh window.
        String bucket = path.startsWith("/coupons/") ? "/coupons/*/preview" : path;
        String key = clientKey(request) + ":" + bucket;
        Window window = windows.computeIfAbsent(key, k -> new Window());

        if (window.tryConsume()) {
            return chain.proceed(request);
        }

        MutableHttpResponse<?> response = HttpResponse.status(HttpStatus.TOO_MANY_REQUESTS)
                .header("Retry-After", String.valueOf(WINDOW.getSeconds()))
                .body(ErrorResponse.of(HttpStatus.TOO_MANY_REQUESTS.getCode(), "Too Many Requests",
                        "Too many attempts. Please try again later."));
        return Publishers.just(response);
    }

    @Scheduled(fixedDelay = "5m")
    void cleanup() {
        Instant cutoff = Instant.now().minus(WINDOW.multipliedBy(2));
        windows.entrySet().removeIf(entry -> entry.getValue().windowStart.isBefore(cutoff));
    }

    private String clientKey(HttpRequest<?> request) {
        if (trustForwardedFor) {
            String forwardedFor = request.getHeaders().get("X-Forwarded-For");
            if (forwardedFor != null && !forwardedFor.isBlank()) {
                // Last entry is the one our own proxy appended; earlier entries are client-controlled.
                String[] hops = forwardedFor.split(",");
                return hops[hops.length - 1].trim();
            }
        }
        if (request.getRemoteAddress() instanceof InetSocketAddress socketAddress
                && socketAddress.getAddress() != null) {
            return socketAddress.getAddress().getHostAddress();
        }
        return "unknown";
    }

    private static final class Window {
        private volatile Instant windowStart = Instant.now();
        private final AtomicInteger count = new AtomicInteger(0);

        synchronized boolean tryConsume() {
            if (Duration.between(windowStart, Instant.now()).compareTo(WINDOW) > 0) {
                windowStart = Instant.now();
                count.set(0);
            }
            return count.incrementAndGet() <= MAX_ATTEMPTS;
        }
    }
}
