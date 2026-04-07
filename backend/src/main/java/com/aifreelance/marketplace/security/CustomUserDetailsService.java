package com.aifreelance.marketplace.security;

import com.aifreelance.marketplace.model.User;
import com.aifreelance.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;

import java.util.List;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
        // Try to find by username first (most specific)
        return userRepository.findByUsername(identifier)
                .map(CustomUserDetails::new)
                .orElseGet(() -> {
                    // Try to find by email
                    List<User> usersByEmail = userRepository.findAllByEmail(identifier);
                    if (usersByEmail.isEmpty()) {
                        throw new UsernameNotFoundException("User not found with: " + identifier);
                    }
                    if (usersByEmail.size() > 1) {
                        // Prioritize active accounts if multiple exist
                        return usersByEmail.stream()
                                .filter(User::isActive)
                                .findFirst()
                                .map(CustomUserDetails::new)
                                .orElseThrow(() -> new UsernameNotFoundException("Multiple accounts found for email: " + identifier + ". Please use your username."));
                    }
                    return new CustomUserDetails(usersByEmail.get(0));
                });
    }

}
