package com.oilshop.ecommerce.security;

import jakarta.servlet.FilterChain;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

import static org.junit.jupiter.api.Assertions.*;

class RequestLimitFilterTest {
    @Test
    void limitsAuthAttemptsPerAddress() throws Exception {
        RequestLimitFilter filter = new RequestLimitFilter(2, 10, 1024);
        AtomicInteger calls = new AtomicInteger();
        FilterChain chain = (request, response) -> calls.incrementAndGet();

        for (int i = 0; i < 3; i++) {
            MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/auth/login");
            request.setRemoteAddr("192.0.2.1");
            MockHttpServletResponse response = new MockHttpServletResponse();
            filter.doFilter(request, response, chain);
            assertEquals(i < 2 ? 200 : 429, response.getStatus());
        }
        assertEquals(2, calls.get());

        MockHttpServletRequest separate = new MockHttpServletRequest("POST", "/api/auth/login");
        separate.setRemoteAddr("192.0.2.2");
        filter.doFilter(separate, new MockHttpServletResponse(), chain);
        assertEquals(3, calls.get());
    }

    @Test
    void capsActualBodyBytesEvenWithoutContentLengthAndPreservesValidBodies() throws Exception {
        RequestLimitFilter filter = new RequestLimitFilter(10, 10, 16);
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/cart") {
            @Override public int getContentLength() { return -1; }
            @Override public long getContentLengthLong() { return -1; }
        };
        request.setContent(new byte[17]);
        MockHttpServletResponse response = new MockHttpServletResponse();
        filter.doFilter(request, response, (req, res) -> fail("Oversized request reached the controller"));
        assertEquals(413, response.getStatus());

        MockHttpServletRequest small = new MockHttpServletRequest("POST", "/api/cart");
        byte[] expected = "{\"quantity\":1}".getBytes(StandardCharsets.UTF_8);
        small.setContent(expected);
        MockHttpServletResponse ok = new MockHttpServletResponse();
        filter.doFilter(small, ok, (req, res) -> assertArrayEquals(expected, req.getInputStream().readAllBytes()));
        assertEquals(200, ok.getStatus());
    }

    @Test
    void fixedWindowResetsAndBoundsTrackedClients() {
        FixedWindowRateLimiter limits = new FixedWindowRateLimiter(1);
        assertTrue(limits.allow("a", 1, 1000, 100));
        assertFalse(limits.allow("a", 1, 1000, 101));
        assertFalse(limits.allow("b", 1, 1000, 101));
        assertTrue(limits.allow("b", 1, 1000, 1100));
    }
}
