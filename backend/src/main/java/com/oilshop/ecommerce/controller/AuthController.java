package com.oilshop.ecommerce.controller;

import com.oilshop.ecommerce.dto.AuthResponse;
import com.oilshop.ecommerce.dto.LoginRequest;
import com.oilshop.ecommerce.dto.SignupRequest;
import com.oilshop.ecommerce.model.AuthSession;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.security.CustomUserDetailsService;
import com.oilshop.ecommerce.security.JwtAuthenticationFilter;
import com.oilshop.ecommerce.security.JwtTokenProvider;
import com.oilshop.ecommerce.security.UserPrincipal;
import com.oilshop.ecommerce.service.AuthSessionService;
import com.oilshop.ecommerce.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private static final String COOKIE_NAME = "psk_session";

    private final AuthenticationManager authenticationManager;
    private final UserService userService;
    private final JwtTokenProvider tokenProvider;
    private final AuthSessionService sessions;
    private final CustomUserDetailsService userDetails;
    private final boolean secureCookie;
    private final String sameSite;

    public AuthController(AuthenticationManager authenticationManager, UserService userService,
                          JwtTokenProvider tokenProvider, AuthSessionService sessions,
                          CustomUserDetailsService userDetails,
                          @Value("${app.auth.cookie-secure}") boolean secureCookie,
                          @Value("${app.auth.cookie-same-site}") String sameSite) {
        if (!java.util.Set.of("Strict", "Lax", "None").contains(sameSite)
                || ("None".equals(sameSite) && !secureCookie)) {
            throw new IllegalArgumentException("Invalid cookie configuration");
        }
        this.authenticationManager = authenticationManager;
        this.userService = userService;
        this.tokenProvider = tokenProvider;
        this.sessions = sessions;
        this.userDetails = userDetails;
        this.secureCookie = secureCookie;
        this.sameSite = sameSite;
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest,
                    @CookieValue(name = COOKIE_NAME, required = false) String previousCookie) {
        if (loginRequest.getPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            return unauthorized();
        }
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getEmail(), loginRequest.getPassword()));
            UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
            AuthSessionService.SessionGrant session = sessions.issue(principal.getId(), previousCookie);
            return ResponseEntity.ok()
                    .cacheControl(CacheControl.noStore())
                    .header(HttpHeaders.SET_COOKIE, cookie(session.cookieToken(),
                            Duration.between(Instant.now(), session.expiresAt())).toString())
                    .body(response(principal, session.id()));
        } catch (AuthenticationException ex) {
            return unauthorized();
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<?> refresh(@CookieValue(name = COOKIE_NAME, required = false) String rawCookie,
                     @RequestHeader(name = "X-PSK-CSRF", required = false) String proof) {
        if (!"1".equals(proof)) {
            return forbidden();
        }
        Optional<AuthSession> session = sessions.findActive(rawCookie);
        if (session.isEmpty()) {
            return unauthorized();
        }
        try {
            UserPrincipal principal = (UserPrincipal) userDetails.loadUserById(session.get().getUserId());
            return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                    .body(response(principal, session.get().getId()));
        } catch (IllegalArgumentException ex) {
            return unauthorized();
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(@CookieValue(name = COOKIE_NAME, required = false) String rawCookie,
                     @RequestHeader(name = "X-PSK-CSRF", required = false) String proof,
                     @RequestAttribute(name = JwtAuthenticationFilter.SESSION_ID_ATTRIBUTE,
                             required = false) String sessionId,
                     @AuthenticationPrincipal UserPrincipal principal) {
        if (!"1".equals(proof)) {
            return forbidden();
        }
        sessions.revoke(rawCookie, sessionId, principal != null ? principal.getId() : null);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString())
                .body(Map.of("success", true));
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signupRequest) {
        try {
            User result = userService.registerUser(signupRequest);
            return ResponseEntity.ok(Map.of(
                    "success", true, "message", "User registered successfully", "userId", result.getId()));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", ex.getMessage()));
        }
    }

    private AuthResponse response(UserPrincipal principal, String sessionId) {
        String role = principal.getAuthorities().stream()
                .map(item -> item.getAuthority().replace("ROLE_", ""))
                .findFirst().orElse("CUSTOMER");
        return new AuthResponse(tokenProvider.generateToken(principal, sessionId),
                principal.getId(), principal.getName(), principal.getEmail(), role);
    }

    private ResponseCookie cookie(String value, Duration duration) {
        return ResponseCookie.from(COOKIE_NAME, value)
                .httpOnly(true).secure(secureCookie).sameSite(sameSite)
                .path("/api/auth").maxAge(duration.isNegative() ? Duration.ZERO : duration).build();
    }

    private ResponseEntity<?> unauthorized() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).cacheControl(CacheControl.noStore())
                .body(Map.of("success", false, "message", "Invalid or expired credentials"));
    }

    private ResponseEntity<?> forbidden() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).cacheControl(CacheControl.noStore())
                .body(Map.of("success", false, "message", "Required session request header missing"));
    }
}
