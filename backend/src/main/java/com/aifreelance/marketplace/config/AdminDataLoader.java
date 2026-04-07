package com.aifreelance.marketplace.config;

import com.aifreelance.marketplace.model.Role;
import com.aifreelance.marketplace.model.User;
import com.aifreelance.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@Configuration
@RequiredArgsConstructor
public class AdminDataLoader {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner initAdmin() {
        return args -> {
            if (userRepository.findAll().stream().noneMatch(u -> u.getRole() == Role.ROLE_ADMIN)) {
                User admin = User.builder()
                        .email("admin@example.com")
                        .password(passwordEncoder.encode("admin123"))
                        .firstName("Admin")
                        .lastName("User")
                        .role(Role.ROLE_ADMIN)
                        .isActive(true)
                        .createdAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();
                userRepository.save(admin);
                System.out.println("Default admin user created: admin@example.com / admin123");
            } else {
                System.out.println("Admin user already exists.");
            }
        };
    }
}
