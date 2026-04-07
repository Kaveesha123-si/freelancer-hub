package com.aifreelance.marketplace.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "proposals")
public class Proposal {
    @Id
    private String id;
    private String jobId;
    private String jobTitle;
    private String freelancerId;
    private String freelancerName;
    private String coverLetter;
    private Double bidAmount;
    private String estimatedDuration; // e.g., "2 weeks"
    private String attachmentUrl;
    private Integer yearsOfExperience;
    private ProposalStatus status;
    @Builder.Default
    private LocalDateTime submittedAt = LocalDateTime.now();

    public enum ProposalStatus {
        PENDING, ACCEPTED, REJECTED, WITHDRAWN
    }
}
