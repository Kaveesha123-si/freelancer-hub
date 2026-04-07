package com.aifreelance.marketplace.controller;

import com.aifreelance.marketplace.dto.auth.AuthResponse;
import com.aifreelance.marketplace.dto.auth.LoginRequest;
import com.aifreelance.marketplace.dto.auth.RegisterRequest;
import com.aifreelance.marketplace.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/verify")
    public ResponseEntity<AuthResponse> verify(@RequestParam String username, @RequestParam String code) {
        return ResponseEntity.ok(authService.verifyEmail(username, code));
    }

    @PostMapping("/resend")
    public ResponseEntity<Void> resendCode(@RequestParam String username) {
        authService.resendVerificationCode(username);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/login/verify")
    public ResponseEntity<AuthResponse> verifyLoginOtp(@RequestParam String username, @RequestParam String code) {
        return ResponseEntity.ok(authService.verifyLoginOtp(username, code));
    }

    @PutMapping("/update-role")
    public ResponseEntity<AuthResponse> updateRole(@RequestParam String username, @RequestParam String role) {
        return ResponseEntity.ok(authService.updateUserRole(username, role));
    }

}
