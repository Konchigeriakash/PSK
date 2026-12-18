package com.oilshop.ecommerce.security;

import java.util.HashMap;
import java.util.Map;

/** Bounded process-local limiter for the single-instance storefront. */
final class FixedWindowRateLimiter {
    private record Window(long expiresAt, int count) {}

    private final int capacity;
    private final Map<String, Window> windows = new HashMap<>();

    FixedWindowRateLimiter(int capacity) {
        this.capacity = capacity;
    }

    synchronized boolean allow(String key, int limit, long windowMillis, long now) {
        Window window = windows.get(key);
        if (window == null || now >= window.expiresAt()) {
            if (windows.size() >= capacity) {
                windows.entrySet().removeIf(entry -> now >= entry.getValue().expiresAt());
                if (windows.size() >= capacity) return false;
            }
            windows.put(key, new Window(now + windowMillis, 1));
            return true;
        }
        if (window.count() >= limit) return false;
        windows.put(key, new Window(window.expiresAt(), window.count() + 1));
        return true;
    }
}
