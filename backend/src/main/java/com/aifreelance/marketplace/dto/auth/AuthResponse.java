package com.aifreelance.marketplace.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private String token;
    private String id;
    private String email;
    private String username;
    private String firstName;

    private String lastName;
    private String role;
    private boolean otpRequired;
}
