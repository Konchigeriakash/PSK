package com.oilshop.ecommerce.security;

import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Autowired
    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        String identifier = email.trim();
        User user = userRepository.findByEmail(identifier).orElse(null);
        if (user == null) {
            List<User> matches = userRepository.findAllByEmailIgnoreCase(identifier);
            if (matches.size() != 1) {
                throw new UsernameNotFoundException("Invalid credentials");
            }
            user = matches.get(0);
        }
        return UserPrincipal.create(user);
    }

    @Transactional
    public UserDetails loadUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id : " + id));
        return UserPrincipal.create(user);
    }
}
