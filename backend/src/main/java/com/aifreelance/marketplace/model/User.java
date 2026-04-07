package com.aifreelance.marketplace.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;


import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "users")
public class User {
    @Id
    private String id;
    @Indexed
    private String email;
    @Indexed(unique = true)
    private String username;
    private String password;

    private String firstName;
    private String lastName;
    private Role role;
    private String profilePictureUrl;
    @Builder.Default
    private boolean isActive = true;
    @Builder.Default
    private NotificationSettings notificationSettings = new NotificationSettings();
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NotificationSettings {
        @Builder.Default
        private boolean emailNotifications = true;
        @Builder.Default
        private boolean desktopNotifications = true;
        @Builder.Default
        private boolean projectUpdates = true;
        @Builder.Default
        private boolean directMessages = true;
    }
}
