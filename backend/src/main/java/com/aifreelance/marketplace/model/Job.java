package com.aifreelance.marketplace.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "jobs")
public class Job {
    @Id
    private String id;
    private String clientId; // Reference to User
    private String title;
    private String description;
    private String category;
    private List<String> requiredSkills;
    private Double budget;
    private LocalDateTime deadline;
    private String experienceLevel;
    private JobStatus status;
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    public enum JobStatus {
        OPEN, IN_PROGRESS, COMPLETED, CANCELLED
    }
}
