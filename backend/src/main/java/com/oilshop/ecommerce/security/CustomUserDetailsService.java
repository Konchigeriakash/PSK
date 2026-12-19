package com.oilshop.ecommerce.security;

import com.oilshop.ecommerce.model.User;
import com.oilshop.ecommerce.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;
    private final boolean demoEnabled;
    private final BCryptPasswordEncoder demoPasswordEncoder = new BCryptPasswordEncoder();

    @Autowired
    public CustomUserDetailsService(UserRepository userRepository,
                                    @Value("${app.demo.enabled:false}") boolean demoEnabled) {
        this.userRepository = userRepository;
        this.demoEnabled = demoEnabled;
    }

    private UserDetails protectedPrincipal(User user) {
        if (!demoEnabled) {
            String demoPassword = null;
            if ("admin@oilshop.com".equalsIgnoreCase(user.getEmail())) demoPassword = "adminpassword";
            if ("john@gmail.com".equalsIgnoreCase(user.getEmail())) demoPassword = "password123";
            if (demoPassword != null && demoPasswordEncoder.matches(demoPassword, user.getPassword())) {
                throw new UsernameNotFoundException("Local demo account is disabled");
            }
        }
        return UserPrincipal.create(user);
    }

    @Override
    @Transactional
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email : " + email));
        return protectedPrincipal(user);
    }

    @Transactional
    public UserDetails loadUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User not found with id : " + id));
        return protectedPrincipal(user);
    }
}
