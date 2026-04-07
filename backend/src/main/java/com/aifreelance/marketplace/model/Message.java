package com.aifreelance.marketplace.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "messages")
public class Message {
    @Id
    private String id;
    private String contractId;
    private String senderId;
    private String senderName;
    private String content;
    private LocalDateTime timestamp = LocalDateTime.now();
    private boolean isRead = false;
    private Set<String> deletedForUsers = new HashSet<>();
}
