package com.oilshop.ecommerce.config;

import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.service.InventoryService;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.ProductRepository;
import com.oilshop.ecommerce.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class DatabaseInitializerTest {

    private final UserRepository users = mock(UserRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    @BeforeEach
    void existingCatalog() {
        when(products.count()).thenReturn(1L);
    }

    @Test
    void startupWithoutCredentialsDoesNotCreateAccounts() {
        initializer("", "", "", "").run();
        verifyNoInteractions(users);
    }

    @Test
    void configuredAdminIsCreatedWithHashedPassword() {
        String password = "example-password-123";
        when(users.findAllByEmailIgnoreCase("admin@example.test")).thenReturn(List.of());

        initializer("admin@example.test", password, "", "").run();

        ArgumentCaptor<User> account = ArgumentCaptor.forClass(User.class);
        verify(users).save(account.capture());
        assertEquals(Role.ADMIN, account.getValue().getRole());
        assertTrue(encoder.matches(password, account.getValue().getPassword()));
    }

    @Test
    void rejectsPartialCredentialsBeforeCreatingAccounts() {
        assertThrows(IllegalArgumentException.class,
                () -> initializer("admin@example.test", "", "", "").run());
        verifyNoInteractions(users);
    }

    @Test
    void neverPromotesAnExistingCustomerToAdmin() {
        User existing = new User("Customer", "admin@example.test", "hash", Role.CUSTOMER, null);
        when(users.findAllByEmailIgnoreCase("admin@example.test")).thenReturn(List.of(existing));

        assertThrows(IllegalStateException.class,
                () -> initializer("admin@example.test", "example-password-123", "", "").run());

        verify(users, never()).save(any());
        assertEquals(Role.CUSTOMER, existing.getRole());
    }

    private DatabaseInitializer initializer(String adminEmail, String adminPassword,
                                           String customerEmail, String customerPassword) {
        return new DatabaseInitializer(users, products, encoder, mock(InventoryService.class),
                adminEmail, adminPassword, customerEmail, customerPassword, "919000000000");
    }
}
