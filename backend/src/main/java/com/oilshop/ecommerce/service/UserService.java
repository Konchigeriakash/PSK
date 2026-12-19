package com.oilshop.ecommerce.service;

import com.oilshop.ecommerce.dto.SignupRequest;
import com.oilshop.ecommerce.model.Role;
import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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
        if (userRepository.existsByEmail(signupRequest.getEmail())) {
            throw new IllegalArgumentException("Email Address already in use!");
        }

        // Public registration never grants administrative permissions.
        if (signupRequest.getRole() != null && !Role.CUSTOMER.name().equalsIgnoreCase(signupRequest.getRole())) {
            throw new IllegalArgumentException("Public registration is available for customers only");
        }

        User user = new User(
                signupRequest.getName(),
                signupRequest.getEmail(),
                passwordEncoder.encode(signupRequest.getPassword()),
                Role.CUSTOMER,
                signupRequest.getPhone()
        );

        return userRepository.save(user);
    }
}
