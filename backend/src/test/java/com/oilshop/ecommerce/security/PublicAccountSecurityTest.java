package com.oilshop.ecommerce.security;

import com.oilshop.ecommerce.dto.SignupRequest;
import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.UserRepository;
import com.oilshop.ecommerce.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.lang.reflect.Proxy;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class PublicAccountSecurityTest {
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);

    @Test
    void publicSignupCannotCreateAnAdministrator() {
        RepositoryFixture fixture = new RepositoryFixture();
        UserService service = new UserService(fixture.repository, encoder);
        SignupRequest request = new SignupRequest("Local fixture", "fixture@example.test", "fixture-password", null, "ADMIN");

        assertThrows(IllegalArgumentException.class, () -> service.registerUser(request));
        assertEquals(0, fixture.saved);
    }

    @Test
    void ordinarySignupCreatesOnlyACustomer() {
        RepositoryFixture fixture = new RepositoryFixture();
        UserService service = new UserService(fixture.repository, encoder);
        SignupRequest request = new SignupRequest("Local fixture", "fixture@example.test", "fixture-password", null, "CUSTOMER");

        assertEquals(Role.CUSTOMER, service.registerUser(request).getRole());
        assertEquals(1, fixture.saved);
    }

    @Test
    void seededAdminCannotAuthenticateOutsideDemoMode() {
        RepositoryFixture fixture = new RepositoryFixture();
        User admin = new User("Demo", "admin@oilshop.com", encoder.encode("adminpassword"), Role.ADMIN, null);
        admin.setId(1L);
        fixture.user = admin;

        CustomUserDetailsService production = new CustomUserDetailsService(fixture.repository, false);
        assertThrows(UsernameNotFoundException.class, () -> production.loadUserByUsername(admin.getEmail()));
        assertThrows(UsernameNotFoundException.class, () -> production.loadUserById(1L));

        CustomUserDetailsService local = new CustomUserDetailsService(fixture.repository, true);
        assertEquals(admin.getEmail(), local.loadUserByUsername(admin.getEmail()).getUsername());
    }

    @Test
    void legitimateAdminWithIndependentPasswordCanStillAuthenticate() {
        RepositoryFixture fixture = new RepositoryFixture();
        User admin = new User("Store", "admin@oilshop.com", encoder.encode("independent-secret"), Role.ADMIN, null);
        fixture.user = admin;

        assertEquals(admin.getEmail(), new CustomUserDetailsService(fixture.repository, false)
                .loadUserByUsername(admin.getEmail()).getUsername());
    }

    private static class RepositoryFixture {
        User user;
        int saved;
        final UserRepository repository = (UserRepository) Proxy.newProxyInstance(
                UserRepository.class.getClassLoader(),
                new Class<?>[]{UserRepository.class},
                (proxy, method, arguments) -> switch (method.getName()) {
                    case "existsByEmail" -> user != null && user.getEmail().equals(arguments[0]);
                    case "findByEmail" -> Optional.ofNullable(user).filter(value -> value.getEmail().equals(arguments[0]));
                    case "findById" -> Optional.ofNullable(user).filter(value -> value.getId().equals(arguments[0]));
                    case "save" -> {
                        user = (User) arguments[0];
                        saved++;
                        yield user;
                    }
                    default -> throw new UnsupportedOperationException(method.getName());
                }
        );
    }
}
