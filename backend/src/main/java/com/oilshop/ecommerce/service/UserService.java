package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.dto.SignupRequest;
import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User registerUser(SignupRequest signupRequest) {
        String email = signupRequest.getEmail().trim().toLowerCase(Locale.ROOT);
        int passwordBytes = signupRequest.getPassword().getBytes(StandardCharsets.UTF_8).length;
        if (signupRequest.getPassword().length() < 12 || passwordBytes > 72) {
            throw new IllegalArgumentException("Password must be at least 12 characters and at most 72 UTF-8 bytes");
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Email Address already in use!");
        }

        // Public registration always creates customer accounts.
        User user = new User(
                signupRequest.getName(),
                email,
                passwordEncoder.encode(signupRequest.getPassword()),
                Role.CUSTOMER,
                signupRequest.getPhone()
        );

        return userRepository.save(user);
    }
}
