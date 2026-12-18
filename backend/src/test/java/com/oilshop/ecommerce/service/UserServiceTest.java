package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.dto.SignupRequest;
import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class UserServiceTest {

    @Test
    void signupAlwaysCreatesCustomerEvenWhenAdminRoleIsRequested() {
        UserRepository users = mock(UserRepository.class);
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        UserService service = new UserService(users, encoder);
        when(users.existsByEmailIgnoreCase("customer@example.test")).thenReturn(false);
        when(users.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        SignupRequest request = new SignupRequest(
                "Customer", "customer@example.test", "example-password", null, "ADMIN");
        User result = service.registerUser(request);

        assertEquals(Role.CUSTOMER, result.getRole());
        assertNotEquals(request.getPassword(), result.getPassword());
        assertTrue(encoder.matches(request.getPassword(), result.getPassword()));
    }
}
