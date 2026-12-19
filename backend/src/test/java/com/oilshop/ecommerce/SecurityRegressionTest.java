package com.oilshop.ecommerce;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.oilshop.ecommerce.repository.AuthSessionRepository;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.model.Role;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.oilshop.ecommerce.repository.UserRepository;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:postgresql://127.0.0.1:55432/psk_characterization",
        "spring.datasource.username=psk_test",
        "spring.datasource.password=psk-test-only",
        "spring.jpa.hibernate.ddl-auto=create-drop",
        "spring.jpa.show-sql=false",
        "app.rate-limit.auth-max=300",
        "app.jwt.secret=cHNrLWNoYXJhY3Rlcml6YXRpb24tdGVzdC1vbmx5LWtleS0yMDI2"
})
@AutoConfigureMockMvc
@ActiveProfiles("characterization")
class SecurityRegressionTest {
    private static final String PASSWORD = "security-test-fixture-password";

    @Autowired private MockMvc mvc;
    @Autowired private ObjectMapper mapper;
    @Autowired private UserRepository users;
    @Autowired private AuthSessionRepository sessions;
    @Autowired private PasswordEncoder encoder;

    @Test
    void registrationCannotGrantAdminAndNormalizesEmail() throws Exception {
        String email = "Security-" + UUID.randomUUID() + "@example.test";
        signup(email, PASSWORD, "ADMIN");
        MvcResult result = login(email);
        JsonNode body = read(result);
        assertEquals("CUSTOMER", body.path("role").asText());
        assertNotEquals(PASSWORD, users.findByEmail(email.toLowerCase()).orElseThrow().getPassword());

        mvc.perform(get("/api/admin/dashboard/summary").header(HttpHeaders.AUTHORIZATION,
                        "Bearer " + body.path("token").asText()))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/signup").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(signupBody(email.toLowerCase(), PASSWORD, "CUSTOMER"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void adminAccountCannotUseCustomerCartOrCheckout() throws Exception {
        String email = "security-admin-" + UUID.randomUUID() + "@example.test";
        users.save(new User("Security Admin", email, encoder.encode(PASSWORD), Role.ADMIN, null));
        String token = "Bearer " + read(login(email)).path("token").asText();
        mvc.perform(get("/api/cart").header(HttpHeaders.AUTHORIZATION, token))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"deliveryAddress\":\"Test address\",\"phone\":\"919000000000\",\"paymentMode\":\"COD\"}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void serverSessionCookieIsProtectedAndLogoutRevokesAccessAndRefresh() throws Exception {
        String email = "session-" + UUID.randomUUID() + "@example.test";
        signup(email, PASSWORD, "CUSTOMER");
        MvcResult result = login(email);
        String cookieHeader = result.getResponse().getHeader(HttpHeaders.SET_COOKIE);
        assertNotNull(cookieHeader);
        assertTrue(cookieHeader.contains("HttpOnly"));
        assertTrue(cookieHeader.contains("Secure"));
        assertTrue(cookieHeader.contains("SameSite=Lax"));
        assertTrue(cookieHeader.contains("Path=/api/auth"));
        Cookie cookie = sessionCookie(result);
        String hash = HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                .digest(cookie.getValue().getBytes(StandardCharsets.UTF_8)));
        assertTrue(sessions.findByTokenHashAndExpiresAtAfter(hash, Instant.now()).isPresent());
        assertTrue(sessions.findByTokenHashAndExpiresAtAfter(cookie.getValue(), Instant.now()).isEmpty());

        String firstToken = read(result).path("token").asText();
        mvc.perform(post("/api/auth/refresh").cookie(cookie))
                .andExpect(status().isForbidden());
        MvcResult refreshed = mvc.perform(post("/api/auth/refresh").cookie(cookie)
                        .header("X-PSK-CSRF", "1"))
                .andExpect(status().isOk()).andReturn();
        String nextToken = read(refreshed).path("token").asText();
        mvc.perform(get("/api/cart").header(HttpHeaders.AUTHORIZATION, "Bearer " + nextToken))
                .andExpect(status().isOk());

        mvc.perform(post("/api/auth/logout").cookie(cookie))
                .andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/logout").cookie(cookie).header("X-PSK-CSRF", "1"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.SET_COOKIE,
                        org.hamcrest.Matchers.containsString("Max-Age=0")));

        mvc.perform(get("/api/cart").header(HttpHeaders.AUTHORIZATION, "Bearer " + firstToken))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/cart").header(HttpHeaders.AUTHORIZATION, "Bearer " + nextToken))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/auth/refresh").cookie(cookie).header("X-PSK-CSRF", "1"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logoutCanRevokeThroughBearerWhenTheBrowserDoesNotKeepCookies() throws Exception {
        String email = "bearer-" + UUID.randomUUID() + "@example.test";
        signup(email, PASSWORD, "CUSTOMER");
        MvcResult result = login(email);
        String token = read(result).path("token").asText();
        Cookie cookie = sessionCookie(result);

        mvc.perform(post("/api/auth/logout").header("X-PSK-CSRF", "1")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isOk());
        mvc.perform(post("/api/auth/refresh").cookie(cookie).header("X-PSK-CSRF", "1"))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/cart").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void corsAllowsConfiguredFrontendAndRejectsUnknownOrigins() throws Exception {
        mvc.perform(options("/api/auth/refresh")
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "X-PSK-CSRF"))
                .andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"))
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS, "true"));

        mvc.perform(options("/api/auth/refresh")
                        .header(HttpHeaders.ORIGIN, "https://untrusted.example")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "X-PSK-CSRF"))
                .andExpect(status().isForbidden())
                .andExpect(header().doesNotExist(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN));
    }

    @Test
    void validatesPasswordBytesPagingQuantityAndPaymentMode() throws Exception {
        String email = "validation-" + UUID.randomUUID() + "@example.test";
        mvc.perform(post("/api/auth/signup").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(signupBody(email, "short", "CUSTOMER"))))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/auth/signup").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(signupBody(email, "密".repeat(30), "CUSTOMER"))))
                .andExpect(status().isBadRequest());

        signup(email, PASSWORD, "CUSTOMER");
        String token = "Bearer " + read(login(email)).path("token").asText();
        mvc.perform(post("/api/cart").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":1,\"quantity\":-1}"))
                .andExpect(status().isBadRequest());
        mvc.perform(get("/api/products").param("size", "101"))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/api/orders").header(HttpHeaders.AUTHORIZATION, token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("deliveryAddress", "Test address",
                                "phone", "919000000000", "paymentMode", "UNKNOWN"))))
                .andExpect(status().isBadRequest());
    }

    private Map<String, String> signupBody(String email, String password, String role) {
        return Map.of("name", "Security Fixture", "email", email, "password", password,
                "phone", "919000000000", "role", role);
    }

    private void signup(String email, String password, String role) throws Exception {
        mvc.perform(post("/api/auth/signup").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(signupBody(email, password, role))))
                .andExpect(status().isOk());
    }

    private MvcResult login(String email) throws Exception {
        return mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("email", email, "password", PASSWORD))))
                .andExpect(status().isOk()).andReturn();
    }

    private Cookie sessionCookie(MvcResult result) {
        String first = result.getResponse().getHeader(HttpHeaders.SET_COOKIE).split(";", 2)[0];
        return new Cookie("psk_session", first.substring("psk_session=".length()));
    }

    private JsonNode read(MvcResult result) throws Exception {
        return mapper.readTree(result.getResponse().getContentAsString());
    }
}
