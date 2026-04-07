package com.aifreelance.marketplace.controller;

import com.aifreelance.marketplace.model.Message;
import com.aifreelance.marketplace.repository.MessageRepository;
import com.aifreelance.marketplace.security.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class MessageController {

    private final MessageRepository messageRepository;

    @PostMapping
    public ResponseEntity<Message> sendMessage(@RequestBody Message message, @AuthenticationPrincipal CustomUserDetails userDetails) {
        System.out.println("Sending message for contract: " + message.getContractId());
        message.setSenderId(userDetails.getUser().getId());
        message.setSenderName(userDetails.getUser().getFirstName() + " " + userDetails.getUser().getLastName());
        if (message.getTimestamp() == null) {
            message.setTimestamp(java.time.LocalDateTime.now());
        }
        Message saved = messageRepository.save(message);
        System.out.println("Message saved with ID: " + saved.getId());
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/contract/{contractId}")
    public ResponseEntity<List<Message>> getChatHistory(@PathVariable String contractId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<Message> messages = messageRepository.findByContractIdOrderByTimestampAsc(contractId);
        String userId = userDetails.getUser().getId();
        
        // Filter out messages hidden for the current user
        messages.removeIf(m -> m.getDeletedForUsers() != null && m.getDeletedForUsers().contains(userId));
        
        System.out.println("Fetched " + messages.size() + " messages for contract: " + contractId + " (User: " + userId + ")");
        return ResponseEntity.ok(messages);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMessage(
            @PathVariable String id, 
            @RequestParam(defaultValue = "everyone") String mode,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        
        String userId = userDetails.getUser().getId();
        
        return messageRepository.findById(id)
                .map(message -> {
                    if ("everyone".equalsIgnoreCase(mode)) {
                        // Hard delete for everyone - Only allowed for sender
                        if (message.getSenderId().equals(userId)) {
                            messageRepository.deleteById(id);
                            System.out.println("Message deleted for everyone: " + id);
                            return ResponseEntity.ok().<Void>build();
                        }
                        return ResponseEntity.status(403).<Void>build();
                    } else if ("me".equalsIgnoreCase(mode)) {
                        // Hide only for current user - Allowed for both sender and recipient
                        if (message.getDeletedForUsers() == null) {
                            message.setDeletedForUsers(new java.util.HashSet<>());
                        }
                        message.getDeletedForUsers().add(userId);
                        messageRepository.save(message);
                        System.out.println("Message hidden for user " + userId + ": " + id);
                        return ResponseEntity.ok().<Void>build();
                    }
                    return ResponseEntity.badRequest().<Void>build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/unread-count/{contractId}")
    public ResponseEntity<Long> getUnreadCount(@PathVariable String contractId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        long count = messageRepository.countByContractIdAndSenderIdNotAndIsRead(contractId, userDetails.getUser().getId(), false);
        return ResponseEntity.ok(count);
    }

    @PutMapping("/read/{contractId}")
    public ResponseEntity<Void> markAsRead(@PathVariable String contractId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        List<Message> unread = messageRepository.findByContractIdAndSenderIdNotAndIsRead(contractId, userDetails.getUser().getId(), false);
        unread.forEach(m -> m.setRead(true));
        messageRepository.saveAll(unread);
        System.out.println("Marked " + unread.size() + " messages as read for contract: " + contractId);
        return ResponseEntity.ok().build();
    }
}
