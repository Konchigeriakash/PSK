package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.model.AuthSession;
import com.oilshop.ecommerce.repository.AuthSessionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

@Service
public class AuthSessionService {
    private final AuthSessionRepository sessions;
    private final Duration lifetime;
    private final SecureRandom random = new SecureRandom();

    public AuthSessionService(AuthSessionRepository sessions,
                              @Value("${app.auth.session-days}") long sessionDays) {
        if (sessionDays < 1 || sessionDays > 30) {
            throw new IllegalArgumentException("Session lifetime must be between 1 and 30 days");
        }
        this.sessions = sessions;
        this.lifetime = Duration.ofDays(sessionDays);
    }

    public record SessionGrant(String id, String cookieToken, Instant expiresAt) {}

    @Transactional
    public SessionGrant issue(Long userId, String previousCookie) {
        if (validToken(previousCookie)) {
            sessions.deleteByTokenHash(hash(previousCookie));
        }
        Instant now = Instant.now();
        sessions.deleteByExpiresAtBefore(now);

        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        String id = UUID.randomUUID().toString();
        Instant expiresAt = now.plus(lifetime);
        sessions.save(new AuthSession(id, userId, hash(token), expiresAt));
        return new SessionGrant(id, token, expiresAt);
    }

    @Transactional(readOnly = true)
    public Optional<AuthSession> findActive(String rawCookie) {
        if (!validToken(rawCookie)) {
            return Optional.empty();
        }
        return sessions.findByTokenHashAndExpiresAtAfter(hash(rawCookie), Instant.now());
    }

    @Transactional(readOnly = true)
    public boolean isActive(String sessionId, Long userId) {
        return sessions.existsByIdAndUserIdAndExpiresAtAfter(sessionId, userId, Instant.now());
    }

    @Transactional
    public void revoke(String rawCookie, String sessionId, Long userId) {
        if (validToken(rawCookie)) {
            sessions.deleteByTokenHash(hash(rawCookie));
        }
        if (sessionId != null && userId != null) {
            sessions.deleteByIdAndUserId(sessionId, userId);
        }
    }

    private static boolean validToken(String token) {
        return token != null && token.length() == 43 && token.matches("[A-Za-z0-9_-]+");
    }

    private static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 unavailable", ex);
        }
    }
}
