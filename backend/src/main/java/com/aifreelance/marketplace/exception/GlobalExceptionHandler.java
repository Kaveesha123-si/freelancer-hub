package com.aifreelance.marketplace.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.HashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntimeException(RuntimeException ex) {
        Map<String, String> response = new HashMap<>();
        // If it's a specific message we recognize, keep it as BAD_REQUEST, otherwise use INTERNAL_SERVER_ERROR
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        String message = ex.getMessage() != null ? ex.getMessage() : "An unknown error occurred on the server.";

        if (message != null && (message.contains("not found") || message.contains("invalid") || message.contains("already") || message.contains("required") || message.contains("between"))) {
            status = HttpStatus.BAD_REQUEST;
        }

        response.put("error", message);
        return ResponseEntity.status(status).body(response);
    }

    @ExceptionHandler(org.springframework.web.client.ResourceAccessException.class)
    public ResponseEntity<Map<String, String>> handleResourceAccessException(org.springframework.web.client.ResourceAccessException ex) {
        Map<String, String> response = new HashMap<>();
        response.put("error", "AI service is currently unavailable. Please try again later.");
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(response);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGenericException(Exception ex) {
        Map<String, String> response = new HashMap<>();
        response.put("error", "An unexpected error occurred: " + ex.getMessage());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
