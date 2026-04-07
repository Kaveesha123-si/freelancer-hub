package com.aifreelance.marketplace.controller;

import com.aifreelance.marketplace.model.User;
import com.aifreelance.marketplace.security.CustomUserDetails;
import com.aifreelance.marketplace.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<User> getCurrentUser(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(userService.getUserById(userDetails.getUser().getId()));
    }

    @PutMapping("/profile/email")
    public ResponseEntity<User> updateEmail(@RequestBody Map<String, String> body, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(userService.updateEmail(userDetails.getUser().getId(), body.get("email")));
    }

    @PutMapping("/profile/username")
    public ResponseEntity<User> updateUsername(@RequestBody Map<String, String> body, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(userService.updateUsername(userDetails.getUser().getId(), body.get("username")));
    }

    @PutMapping("/profile/password")
    public ResponseEntity<Void> updatePassword(@RequestBody Map<String, String> body, @AuthenticationPrincipal CustomUserDetails userDetails) {
        userService.updatePassword(userDetails.getUser().getId(), body.get("currentPassword"), body.get("newPassword"));
        return ResponseEntity.ok().build();
    }

    @PutMapping("/profile/notifications")
    public ResponseEntity<User> updateNotifications(@RequestBody Map<String, Boolean> body, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(userService.updateNotificationSettings(userDetails.getUser().getId(), body));
    }

    @PutMapping("/profile/avatar")
    public ResponseEntity<User> updateProfilePicture(@RequestBody Map<String, String> body, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(userService.updateProfilePicture(userDetails.getUser().getId(), body.get("imageUrl")));
    }

    @PutMapping("/profile/switch-role")
    public ResponseEntity<User> switchRole(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(userService.switchRole(userDetails.getUser().getId()));
    }

    @DeleteMapping("/profile")
    public ResponseEntity<Void> deleteAccount(@AuthenticationPrincipal CustomUserDetails userDetails) {
        userService.deleteAccount(userDetails.getUser().getId());
        return ResponseEntity.ok().build();
    }
}
