package com.aifreelance.marketplace.service;

import com.aifreelance.marketplace.dto.auth.AuthResponse;
import com.aifreelance.marketplace.dto.auth.LoginRequest;
import com.aifreelance.marketplace.dto.auth.RegisterRequest;
import com.aifreelance.marketplace.model.ClientProfile;
import com.aifreelance.marketplace.model.FreelancerProfile;
import com.aifreelance.marketplace.model.Role;
import com.aifreelance.marketplace.model.User;
import com.aifreelance.marketplace.model.VerificationCode;
import com.aifreelance.marketplace.repository.ClientProfileRepository;
import com.aifreelance.marketplace.repository.FreelancerProfileRepository;
import com.aifreelance.marketplace.repository.UserRepository;
import com.aifreelance.marketplace.repository.VerificationCodeRepository;
import com.aifreelance.marketplace.security.CustomUserDetails;
import com.aifreelance.marketplace.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final FreelancerProfileRepository freelancerProfileRepository;
    private final ClientProfileRepository clientProfileRepository;
    private final VerificationCodeRepository verificationCodeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final EmailService emailService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        User user;
        
        // 1. Check if username is already taken by an active user
        var userByUsername = userRepository.findByUsername(request.getUsername());
        if (userByUsername.isPresent() && userByUsername.get().isActive()) {
            throw new RuntimeException("Username is already in use");
        }

        // 2. Check if email is already taken - we no longer block active accounts
        List<User> usersByEmail = userRepository.findAllByEmail(request.getEmail());

        // 3. Handle account override - only override IF the username matches
        if (userByUsername.isPresent()) {
            user = userByUsername.get();
            if (user.isActive()) {
                throw new RuntimeException("Username is already in use");
            }
            // Clear verification code associated with the OLD username (though it's the same here)
            verificationCodeRepository.deleteByUsername(user.getUsername());
        } else {
            // New username means new user record, even if email matches an existing one
            user = new User();
            user.setCreatedAt(LocalDateTime.now());
        }

        // Update with latest provided details
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null ? request.getRole() : Role.ROLE_CLIENT);
        user.setActive(false); // Stay inactive until verified
        user.setUpdatedAt(LocalDateTime.now());

        var savedUser = userRepository.save(user);

        // Generate and send verification code
        String code = String.format("%06d", new Random().nextInt(999999));
        verificationCodeRepository.deleteByUsername(savedUser.getUsername());
        verificationCodeRepository.save(VerificationCode.builder()
                .username(savedUser.getUsername())
                .email(savedUser.getEmail())
                .code(code)
                .expiryTime(LocalDateTime.now().plusHours(1))
                .build());
        
        emailService.sendVerificationCode(savedUser.getEmail(), code);

        // Create associated profile based on role if it doesn't already exist
        if (savedUser.getRole() == Role.ROLE_FREELANCER) {
            if (freelancerProfileRepository.findByUserId(savedUser.getId()).isEmpty()) {
                FreelancerProfile profile = FreelancerProfile.builder()
                        .userId(savedUser.getId())
                        .build();
                freelancerProfileRepository.save(profile);
            }
        } else if (savedUser.getRole() == Role.ROLE_CLIENT) {
            if (clientProfileRepository.findByUserId(savedUser.getId()).isEmpty()) {
                ClientProfile profile = ClientProfile.builder()
                        .userId(savedUser.getId())
                        .build();
                clientProfileRepository.save(profile);
            }
        }

        var jwtToken = jwtService.generateToken(new CustomUserDetails(savedUser));
        
        return AuthResponse.builder()
                .token(jwtToken)
                .id(savedUser.getId())
                .email(savedUser.getEmail())
                .username(savedUser.getUsername())
                .firstName(savedUser.getFirstName())
                .lastName(savedUser.getLastName())
                .role(savedUser.getRole().name())
                .build();
    }

    @Transactional
    public AuthResponse verifyEmail(String username, String code) {
        VerificationCode verificationCode = verificationCodeRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Verification code not found"));

        if (verificationCode.getExpiryTime().isBefore(LocalDateTime.now())) {
            verificationCodeRepository.delete(verificationCode);
            throw new RuntimeException("Verification code expired");
        }

        if (!verificationCode.getCode().equals(code)) {
            throw new RuntimeException("Invalid verification code");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setActive(true);
        userRepository.save(user);
        verificationCodeRepository.delete(verificationCode);

        var jwtToken = jwtService.generateToken(new CustomUserDetails(user));
        return AuthResponse.builder()
                .token(jwtToken)
                .id(user.getId())
                .email(user.getEmail())
                .username(user.getUsername())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .build();
    }

    @Transactional
    public void resendVerificationCode(String identifier) {
        User user = userRepository.findByUsername(identifier)
                .orElseGet(() -> {
                    List<User> usersByEmail = userRepository.findAllByEmail(identifier);
                    if (usersByEmail.isEmpty()) {
                        throw new RuntimeException("User not found");
                    }
                    // If multiple, pick the last one (most recent registration attempt)
                    return usersByEmail.get(usersByEmail.size() - 1);
                });
        
        String code = String.format("%06d", new Random().nextInt(999999));
        verificationCodeRepository.deleteByUsername(user.getUsername());
        verificationCodeRepository.save(VerificationCode.builder()
                .username(user.getUsername())
                .email(user.getEmail())
                .code(code)
                .expiryTime(LocalDateTime.now().plusHours(1))
                .build());
        
        emailService.sendVerificationCode(user.getEmail(), code);
    }

    public AuthResponse login(LoginRequest request) {
        String identifier = request.getUsername();
        
        User user = userRepository.findByUsername(identifier)
                .orElseGet(() -> {
                    // If not username, check if it's an email
                    List<User> usersByEmail = userRepository.findAllByEmail(identifier);
                    if (usersByEmail.isEmpty()) {
                        throw new RuntimeException("Invalid username or email");
                    }
                    if (usersByEmail.size() > 1) {
                        // Check if any is active - if multiple active, we have a problem.
                        // For now, prioritize active ones.
                        return usersByEmail.stream()
                                .filter(User::isActive)
                                .findFirst()
                                .orElse(usersByEmail.get(usersByEmail.size() - 1));
                    }
                    return usersByEmail.get(0);
                });

        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            user.getUsername(),
                            request.getPassword()
                    )
            );
        } catch (org.springframework.security.authentication.BadCredentialsException e) {
            throw new RuntimeException("Wrong password");
        }
        
        // For active users, login directly without OTP
        if (user.isActive()) {
            var jwtToken = jwtService.generateToken(new CustomUserDetails(user));
            return AuthResponse.builder()
                    .token(jwtToken)
                    .id(user.getId())
                    .email(user.getEmail())
                    .username(user.getUsername())
                    .firstName(user.getFirstName())
                    .lastName(user.getLastName())
                    .role(user.getRole().name())
                    .otpRequired(false)
                    .build();
        }
        
        // For inactive users (not yet verified), send OTP
        String code = String.format("%06d", new Random().nextInt(999999));
        verificationCodeRepository.deleteByUsername(user.getUsername());
        verificationCodeRepository.save(VerificationCode.builder()
                .username(user.getUsername())
                .email(user.getEmail())
                .code(code)
                .expiryTime(LocalDateTime.now().plusHours(1))
                .build());
        
        emailService.sendVerificationCode(user.getEmail(), code);
        
        return AuthResponse.builder()
                .username(user.getUsername())
                .email(user.getEmail())
                .otpRequired(true)
                .build();
    }

    @Transactional
    public AuthResponse verifyLoginOtp(String username, String code) {
        VerificationCode verificationCode = verificationCodeRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("OTP not found or expired"));

        if (verificationCode.getExpiryTime().isBefore(LocalDateTime.now())) {
            verificationCodeRepository.delete(verificationCode);
            throw new RuntimeException("OTP expired");
        }

        if (!verificationCode.getCode().equals(code)) {
            throw new RuntimeException("Invalid OTP");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        verificationCodeRepository.delete(verificationCode);

        var jwtToken = jwtService.generateToken(new CustomUserDetails(user));
        return AuthResponse.builder()
                .token(jwtToken)
                .id(user.getId())
                .email(user.getEmail())
                .username(user.getUsername())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .otpRequired(false)
                .build();
    }

    @Transactional
    public AuthResponse updateUserRole(String username, String roleStr) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Role newRole;
        try {
            newRole = Role.valueOf(roleStr);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid role: " + roleStr);
        }

        Role oldRole = user.getRole();
        user.setRole(newRole);
        userRepository.save(user);

        // Create or update profile based on new role
        if (newRole == Role.ROLE_FREELANCER && oldRole != Role.ROLE_FREELANCER) {
            // Check if freelancer profile exists
            if (!freelancerProfileRepository.findByUserId(user.getId()).isPresent()) {
                FreelancerProfile profile = FreelancerProfile.builder()
                        .userId(user.getId())
                        .build();
                freelancerProfileRepository.save(profile);
            }
        } else if (newRole == Role.ROLE_CLIENT && oldRole != Role.ROLE_CLIENT) {
            // Check if client profile exists
            if (!clientProfileRepository.findByUserId(user.getId()).isPresent()) {
                ClientProfile profile = ClientProfile.builder()
                        .userId(user.getId())
                        .build();
                clientProfileRepository.save(profile);
            }
        }

        var jwtToken = jwtService.generateToken(new CustomUserDetails(user));
        return AuthResponse.builder()
                .token(jwtToken)
                .id(user.getId())
                .email(user.getEmail())
                .username(user.getUsername())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .role(user.getRole().name())
                .build();
    }

}
