package com.oilshop.ecommerce.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.Set;

public class RequestLimitFilter extends OncePerRequestFilter {
    private static final Set<String> WRITE_METHODS = Set.of("POST", "PUT", "PATCH", "DELETE");
    private static final long AUTH_WINDOW_MS = 15 * 60 * 1000L;
    private static final long WRITE_WINDOW_MS = 60 * 1000L;
    private final FixedWindowRateLimiter limiter = new FixedWindowRateLimiter(10000);
    private final int authLimit;
    private final int writeLimit;
    private final int maxBodyBytes;

    public RequestLimitFilter(int authLimit, int writeLimit, int maxBodyBytes) {
        if (authLimit < 1 || writeLimit < 1 || maxBodyBytes < 1 || maxBodyBytes > 1024 * 1024) {
            throw new IllegalArgumentException("Invalid request limit configuration");
        }
        this.authLimit = authLimit;
        this.writeLimit = writeLimit;
        this.maxBodyBytes = maxBodyBytes;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        if (!WRITE_METHODS.contains(request.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        String path = request.getRequestURI().substring(request.getContextPath().length());
        boolean auth = path.equals("/api/auth/login") || path.equals("/api/auth/signup");
        String address = request.getRemoteAddr(); // Do not trust a raw forwarded-for header.
        Authentication current = SecurityContextHolder.getContext().getAuthentication();
        String actor = current != null && current.getPrincipal() instanceof UserPrincipal user
                ? "user:" + user.getId() : "ip:" + address;
        long window = auth ? AUTH_WINDOW_MS : WRITE_WINDOW_MS;
        String key = auth ? "auth:" + address : "write:" + actor;
        if (!limiter.allow(key, auth ? authLimit : writeLimit, window, System.currentTimeMillis())) {
            response.setHeader("Retry-After", Long.toString(window / 1000));
            reject(response, 429, "Too many requests. Try again later.");
            return;
        }

        // Count actual bytes as well as the declared length, including chunked requests.
        if (request.getContentLengthLong() > maxBodyBytes) {
            reject(response, 413, "Request body too large");
            return;
        }
        byte[] body = request.getInputStream().readNBytes(maxBodyBytes + 1);
        if (body.length > maxBodyBytes) {
            reject(response, 413, "Request body too large");
            return;
        }
        chain.doFilter(new BoundedBodyRequest(request, body), response);
    }

    private static void reject(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write("{\"success\":false,\"message\":\"" + message + "\"}");
    }

    private static final class BoundedBodyRequest extends HttpServletRequestWrapper {
        private final byte[] body;

        BoundedBodyRequest(HttpServletRequest request, byte[] body) {
            super(request);
            this.body = body;
        }

        @Override
        public ServletInputStream getInputStream() {
            ByteArrayInputStream input = new ByteArrayInputStream(body);
            return new ServletInputStream() {
                @Override public int read() { return input.read(); }
                @Override public boolean isFinished() { return input.available() == 0; }
                @Override public boolean isReady() { return true; }
                @Override public void setReadListener(ReadListener listener) {
                    throw new IllegalStateException("Only synchronous request reading is supported");
                }
            };
        }

        @Override
        public BufferedReader getReader() {
            return new BufferedReader(new InputStreamReader(getInputStream(), StandardCharsets.UTF_8));
        }
    }
}
