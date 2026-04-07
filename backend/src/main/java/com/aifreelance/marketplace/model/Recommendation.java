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
@Document(collection = "recommendations")
public class Recommendation {
    @Id
    private String id;
    private String jobId;
    private String freelancerId;
    private Double matchScore;
    private Double successRate;
    private Integer rank;
    private RecommendationStatus status;
    private List<String> matchedSkills;
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum RecommendationStatus {
        ACTIVE, INACTIVE
    }
}
