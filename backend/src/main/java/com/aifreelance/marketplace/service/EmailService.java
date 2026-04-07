package com.aifreelance.marketplace.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @org.springframework.beans.factory.annotation.Value("${spring.mail.username:}")
    private String mailFrom;

    public void sendVerificationCode(String to, String code) {
        log.info("************************************************************");
        log.info("DEVELOPER OTP FOR {}: [{}]", to, code);
        log.info("************************************************************");
        
        // Check if email is configured
        if (mailFrom == null || mailFrom.isEmpty() || mailFrom.equals("INSERT_YOUR_GMAIL_HERE")) {
            log.error("EMAIL NOT CONFIGURED! Please set SPRING_MAIL_USERNAME in .env file");
            log.error("Current mailFrom value: {}", mailFrom);
            return;
        }
        
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(mailFrom);
            message.setTo(to);
            message.setSubject("Your WorkBridge Verification Code");
            message.setText("Welcome to WorkBridge!\n\n" +
                    "Your verification code is: " + code + "\n\n" +
                    "This code will expire in 1 hour.\n\n" +
                    "If you didn't request this, please ignore this email.\n\n" +
                    "Best regards,\n" +
                    "WorkBridge Team");
            
            log.info("Attempting to send email to {} from {}", to, mailFrom);
            mailSender.send(message);
            log.info("✅ Verification code sent successfully to {}", to);
        } catch (Exception e) {
            log.error("❌ Failed to send verification code to {}", to);
            log.error("Error details: {}", e.getMessage());
            log.error("Please check:");
            log.error("1. SPRING_MAIL_USERNAME is set correctly in .env");
            log.error("2. SPRING_MAIL_PASSWORD is your actual Gmail App Password (not regular password)");
            log.error("3. Gmail 2-Step Verification is enabled");
            log.error("4. Backend server was restarted after changing .env");
            e.printStackTrace();
        }
    }
}
