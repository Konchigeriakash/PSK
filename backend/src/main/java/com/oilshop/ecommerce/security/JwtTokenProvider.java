package com.oilshop.ecommerce.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.UUID;
import java.util.stream.Collectors;

@Component
public class JwtTokenProvider {
    private final Key signingKey;
    private final long jwtExpirationInMs;

    public JwtTokenProvider(
            @Value("${app.jwt.secret}") String jwtSecret,
            @Value("${app.jwt.expiration-ms}") long jwtExpirationInMs
    ) {
        if (jwtSecret == null || jwtSecret.isBlank()) {
            throw new IllegalArgumentException("APP_JWT_SECRET must be configured");
        }
        try {
            this.signingKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        } catch (RuntimeException ex) {
            throw new IllegalArgumentException("APP_JWT_SECRET must be Base64-encoded and at least 32 bytes");
        }
        if (jwtExpirationInMs <= 0 || jwtExpirationInMs > 900000) {
            throw new IllegalArgumentException("JWT expiration must be between 1 and 900000 milliseconds");
        }
        this.jwtExpirationInMs = jwtExpirationInMs;
    }

    public String generateToken(UserPrincipal userPrincipal, String sessionId) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtExpirationInMs);

        String roles = userPrincipal.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.joining(","));

        return Jwts.builder()
                .setSubject(Long.toString(userPrincipal.getId()))
                .claim("sid", sessionId)
                .claim("email", userPrincipal.getEmail())
                .claim("roles", roles)
                .claim("name", userPrincipal.getName())
                .setIssuedAt(new Date())
                .setExpiration(expiryDate)
                .signWith(signingKey, SignatureAlgorithm.HS256)
                .compact();
    }

    public record AccessIdentity(Long userId, String sessionId) {}

    public AccessIdentity parseAccessToken(String token) {
        Claims claims = Jwts.parserBuilder()
                .setSigningKey(signingKey)
                .build()
                .parseClaimsJws(token)
                .getBody();
        String sessionId = claims.get("sid", String.class);
        if (sessionId == null) {
            throw new IllegalArgumentException("Session required");
        }
        UUID.fromString(sessionId);
        return new AccessIdentity(Long.parseLong(claims.getSubject()), sessionId);
    }
}

