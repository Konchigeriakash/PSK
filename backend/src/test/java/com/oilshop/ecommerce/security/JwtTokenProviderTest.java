package com.oilshop.ecommerce.security;

import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Encoders;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;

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

        String token = provider.generateToken(
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities()));

        assertTrue(provider.validateToken(token));
        assertEquals(42L, provider.getUserIdFromJWT(token));
        JwtTokenProvider otherProvider = new JwtTokenProvider(
                Encoders.BASE64.encode(Keys.secretKeyFor(SignatureAlgorithm.HS256).getEncoded()), 60000);
        assertFalse(otherProvider.validateToken(token));
    }
}
