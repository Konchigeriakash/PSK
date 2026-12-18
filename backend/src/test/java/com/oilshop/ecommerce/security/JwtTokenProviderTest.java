package com.oilshop.ecommerce.security;

import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.ExpiredJwtException;
import java.util.Date;
import io.jsonwebtoken.io.Encoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import io.jsonwebtoken.JwtException;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class JwtTokenProviderTest {

    @Test
    void rejectsMissingAndWeakSigningKeys() {
        assertThrows(IllegalArgumentException.class, () -> new JwtTokenProvider("", 60000));
        assertThrows(IllegalArgumentException.class, () -> new JwtTokenProvider("c2hvcnQ=", 60000));
    }

    @Test
    void configuredKeySignsAndValidatesTokens() {
        String secret = Encoders.BASE64.encode(Keys.secretKeyFor(SignatureAlgorithm.HS256).getEncoded());
        JwtTokenProvider provider = new JwtTokenProvider(secret, 60000);
        User user = new User("Customer", "customer@example.test", "hash", Role.CUSTOMER, null);
        user.setId(42L);
        UserPrincipal principal = UserPrincipal.create(user);

        String sessionId = UUID.randomUUID().toString();
        String token = provider.generateToken(principal, sessionId);

        assertEquals(42L, provider.parseAccessToken(token).userId());
        assertEquals(sessionId, provider.parseAccessToken(token).sessionId());
        JwtTokenProvider otherProvider = new JwtTokenProvider(
                Encoders.BASE64.encode(Keys.secretKeyFor(SignatureAlgorithm.HS256).getEncoded()), 60000);
        assertThrows(JwtException.class, () -> otherProvider.parseAccessToken(token));
    }

    @Test
    void rejectsExpiredAccessTokens() {
        java.security.Key key = Keys.secretKeyFor(SignatureAlgorithm.HS256);
        JwtTokenProvider provider = new JwtTokenProvider(Encoders.BASE64.encode(key.getEncoded()), 60000);
        String expired = Jwts.builder()
                .setSubject("42")
                .claim("sid", UUID.randomUUID().toString())
                .setExpiration(new Date(System.currentTimeMillis() - 1000))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
        assertThrows(ExpiredJwtException.class, () -> provider.parseAccessToken(expired));
    }
}
