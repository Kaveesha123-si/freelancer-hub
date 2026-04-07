package com.aifreelance.marketplace.service;

import com.aifreelance.marketplace.model.User;
import com.aifreelance.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public User getUserById(String id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @Transactional
    public User updateEmail(String userId, String newEmail) {
        User user = getUserById(userId);
        if (!user.getEmail().equals(newEmail) && userRepository.existsByEmail(newEmail)) {
            throw new RuntimeException("Email already in use");
        }
        user.setEmail(newEmail);
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    @Transactional
    public User updateUsername(String userId, String newUsername) {
        User user = getUserById(userId);
        if (!user.getUsername().equals(newUsername) && userRepository.existsByUsername(newUsername)) {
            throw new RuntimeException("Username already in use");
        }
        user.setUsername(newUsername);
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    @Transactional
    public void updatePassword(String userId, String currentPassword, String newPassword) {
        User user = getUserById(userId);
        if (!passwordEncoder.matches(currentPassword, user.getPassword())) {
            throw new RuntimeException("Incorrect current password");
        }
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    @Transactional
    public User updateNotificationSettings(String userId, Map<String, Boolean> settings) {
        User user = getUserById(userId);
        User.NotificationSettings ns = user.getNotificationSettings();
        if (ns == null) ns = new User.NotificationSettings();

        if (settings.containsKey("emailNotifications")) ns.setEmailNotifications(settings.get("emailNotifications"));
        if (settings.containsKey("desktopNotifications")) ns.setDesktopNotifications(settings.get("desktopNotifications"));
        if (settings.containsKey("projectUpdates")) ns.setProjectUpdates(settings.get("projectUpdates"));
        if (settings.containsKey("directMessages")) ns.setDirectMessages(settings.get("directMessages"));

        user.setNotificationSettings(ns);
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    @Transactional
    public void deleteAccount(String userId) {
        User user = getUserById(userId);
        user.setActive(false);
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);
    }

    @Transactional
    public User updateProfilePicture(String userId, String imageUrl) {
        User user = getUserById(userId);
        user.setProfilePictureUrl(imageUrl);
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }

    @Transactional
    public User switchRole(String userId) {
        User user = getUserById(userId);
        if (com.aifreelance.marketplace.model.Role.ROLE_CLIENT.equals(user.getRole())) {
            user.setRole(com.aifreelance.marketplace.model.Role.ROLE_FREELANCER);
        } else if (com.aifreelance.marketplace.model.Role.ROLE_FREELANCER.equals(user.getRole())) {
            user.setRole(com.aifreelance.marketplace.model.Role.ROLE_CLIENT);
        }
        user.setUpdatedAt(LocalDateTime.now());
        return userRepository.save(user);
    }
}
