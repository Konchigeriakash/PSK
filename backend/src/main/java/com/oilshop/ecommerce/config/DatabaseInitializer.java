package com.oilshop.ecommerce.config;

import com.oilshop.ecommerce.model.Product;
import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.ProductRepository;
import com.oilshop.ecommerce.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
@ConditionalOnProperty(name = "app.demo.enabled", havingValue = "true")
public class DatabaseInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseInitializer(UserRepository userRepository, ProductRepository productRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // Initialize default Admin user if none exists
        if (userRepository.findByEmail("admin@oilshop.com").isEmpty()) {
            User admin = new User(
                    "Admin Store",
                    "admin@oilshop.com",
                    passwordEncoder.encode("adminpassword"),
                    Role.ADMIN,
                    "919663136842"
            );
            userRepository.save(admin);
            System.out.println("Local demo administrator created.");
        }

        // Initialize default Customer user if none exists
        if (userRepository.findByEmail("john@gmail.com").isEmpty()) {
            User customer = new User(
                    "John Doe",
                    "john@gmail.com",
                    passwordEncoder.encode("password123"),
                    Role.CUSTOMER,
                    "919876543211"
            );
            userRepository.save(customer);
            System.out.println("Local demo customer created.");
        }

        // Initialize default cold pressed oil products if none exist
        if (productRepository.count() == 0) {
            Product groundnut = new Product(
                    "Wood-Pressed Groundnut Oil (1 Litre)",
                    "Traditional wood-pressed groundnut oil, extracted from premium quality handpicked peanuts. 100% natural, unrefined, and chemical-free. Great for everyday cooking and deep frying.",
                    280.0,
                    "1L",
                    50,
                    "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=60",
                    "GROUNDNUT",
                    true
            );

            Product coconut = new Product(
                    "Cold-Pressed Coconut Oil (1 Litre)",
                    "Extracted from sun-dried sulfur-free copra using a wooden press. Retains organic aroma and natural nutrients. Perfect for cooking, baking, skin, and hair care.",
                    320.0,
                    "1L",
                    30,
                    "https://images.unsplash.com/photo-1622484211140-736a972624b7?w=500&auto=format&fit=crop&q=60",
                    "COCONUT",
                    true
            );

            Product sesame = new Product(
                    "Wood-Pressed Sesame Oil (1 Litre)",
                    "Also known as Gingelly oil. Extracted from premium sesame seeds with a hint of palm jaggery during pressing to maintain stability. Highly rich in antioxidants.",
                    420.0,
                    "1L",
                    20,
                    "https://images.unsplash.com/photo-1590540179852-21102545e23a?w=500&auto=format&fit=crop&q=60",
                    "SESAME",
                    true
            );

            Product mustard = new Product(
                    "Cold-Pressed Mustard Oil (1 Litre)",
                    "Cold-pressed mustard oil with a pungent aroma and high smoke point. Excellent for traditional Indian pickling and cooking. Rich in Omega-3 fatty acids.",
                    240.0,
                    "1L",
                    5, // Low stock on purpose to test alerts!
                    "https://images.unsplash.com/photo-1471193945509-9ad0617afabf?w=500&auto=format&fit=crop&q=60",
                    "MUSTARD",
                    true
            );

            productRepository.saveAll(Arrays.asList(groundnut, coconut, sesame, mustard));
            System.out.println("Default Cold-Pressed Oil products seeded in inventory.");
        }
    }
}
