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
@Document(collection = "contracts")
public class Contract {
    @Id
    private String id;
    private String jobId;
    private String jobTitle; // Added for direct hires or denormalization
    private String proposalId;
    private String clientId;
    private String freelancerId;
    private String freelancerName;
    private Double agreedBudget;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private List<Milestone> milestones;
    private List<SituationUpdate> situationUpdates;
    private ContractStatus status;
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Milestone {
        private String description;
        private Double amount;
        private Boolean isCompleted;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SituationUpdate {
        private String status;
        private String message;
        @Builder.Default
        private LocalDateTime updatedAt = LocalDateTime.now();
    }

    public enum ContractStatus {
        ACTIVE, STARTED, IN_PROGRESS, COMPLETED, CANCELLED, DISPUTED
    }
}
