package com.oilshop.ecommerce.config;

import com.oilshop.ecommerce.model.Product;
import com.oilshop.ecommerce.model.InventoryMovement.Reason;
import com.oilshop.ecommerce.service.InventoryService;
import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.ProductRepository;
import com.oilshop.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

@Component
public class DatabaseInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;
    private final InventoryService inventoryService;
    private final String adminEmail;
    private final String adminPassword;
    private final String customerEmail;
    private final String customerPassword;
    private final String storeNumber;

    public DatabaseInitializer(
            UserRepository userRepository,
            ProductRepository productRepository,
            PasswordEncoder passwordEncoder,
            InventoryService inventoryService,
            @Value("${app.bootstrap.admin-email}") String adminEmail,
            @Value("${app.bootstrap.admin-password}") String adminPassword,
            @Value("${app.bootstrap.customer-email}") String customerEmail,
            @Value("${app.bootstrap.customer-password}") String customerPassword,
            @Value("${app.whatsapp.store-number}") String storeNumber
    ) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
        this.inventoryService = inventoryService;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.customerEmail = customerEmail;
        this.customerPassword = customerPassword;
        this.storeNumber = storeNumber;
    }

    @Override
    @Transactional
    public void run(String... args) {
        validateCredentials(adminEmail, adminPassword);
        validateCredentials(customerEmail, customerPassword);
        if (adminEmail != null && customerEmail != null && !adminEmail.isBlank()
                && adminEmail.trim().equalsIgnoreCase(customerEmail.trim())) {
            throw new IllegalArgumentException("Bootstrap accounts must use distinct email addresses");
        }
        seedAccount("Store Admin", adminEmail, adminPassword, Role.ADMIN, storeNumber);
        seedAccount("Demo Customer", customerEmail, customerPassword, Role.CUSTOMER, null);

        // Initialize default cold pressed oil products if none exist
        if (productRepository.count() == 0) {
            Product groundnut = new Product(
                    "Wood-Pressed Groundnut Oil (1 Litre)",
                    "Traditional wood-pressed groundnut oil, extracted from premium quality handpicked peanuts. 100% natural, unrefined, and chemical-free. Great for everyday cooking and deep frying.",
                    new BigDecimal("280.00"),
                    "1L",
                    50,
                    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60",
                    "GROUNDNUT",
                    true
            );

            Product coconut = new Product(
                    "Cold-Pressed Coconut Oil (1 Litre)",
                    "Extracted from sun-dried sulfur-free copra using a wooden press. Retains organic aroma and natural nutrients. Perfect for cooking, baking, skin, and hair care.",
                    new BigDecimal("320.00"),
                    "1L",
                    30,
                    "https://images.unsplash.com/photo-1622484211140-736a972624b7?w=500&auto=format&fit=crop&q=60",
                    "COCONUT",
                    true
            );

            Product sesame = new Product(
                    "Wood-Pressed Sesame Oil (1 Litre)",
                    "Also known as Gingelly oil. Extracted from premium sesame seeds with a hint of palm jaggery during pressing to maintain stability. Highly rich in antioxidants.",
                    new BigDecimal("420.00"),
                    "1L",
                    20,
                    "https://images.unsplash.com/photo-1590540179852-21102545e23a?w=500&auto=format&fit=crop&q=60",
                    "SESAME",
                    true
            );

            Product mustard = new Product(
                    "Cold-Pressed Mustard Oil (1 Litre)",
                    "Cold-pressed mustard oil with a pungent aroma and high smoke point. Excellent for traditional Indian pickling and cooking. Rich in Omega-3 fatty acids.",
                    new BigDecimal("240.00"),
                    "1L",
                    5, // Low stock on purpose to test alerts!
                    "https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=500&auto=format&fit=crop&q=60",
                    "MUSTARD",
                    true
            );

            for (Product product : productRepository.saveAll(Arrays.asList(groundnut, coconut, sesame, mustard))) {
                inventoryService.recordChange(product, 0, Reason.INITIAL_STOCK, null);
            }
            System.out.println("Default Cold-Pressed Oil products seeded in inventory.");
        }
    }

    private void validateCredentials(String email, String password) {
        boolean emailProvided = email != null && !email.isBlank();
        boolean passwordProvided = password != null && !password.isBlank();
        if (!emailProvided && !passwordProvided) {
            return;
        }
        if (!emailProvided || !passwordProvided) {
            throw new IllegalArgumentException("Bootstrap accounts require both email and password");
        }
        int passwordBytes = password.getBytes(StandardCharsets.UTF_8).length;
        if (password.length() < 12 || passwordBytes > 72) {
            throw new IllegalArgumentException("Bootstrap account passwords must be at least 12 characters and at most 72 UTF-8 bytes");
        }
    }

    private void seedAccount(String name, String email, String password, Role role, String phone) {
        if (email == null || email.isBlank()) {
            return;
        }
        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        List<User> existing = userRepository.findAllByEmailIgnoreCase(normalizedEmail);
        if (!existing.isEmpty()) {
            if (existing.size() != 1 || existing.get(0).getRole() != role) {
                throw new IllegalStateException("Bootstrap account email belongs to a different role");
            }
            return;
        }
        userRepository.save(new User(name, normalizedEmail, passwordEncoder.encode(password), role, phone));
    }
}
