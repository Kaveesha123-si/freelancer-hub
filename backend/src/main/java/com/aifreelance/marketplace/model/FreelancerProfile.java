package com.aifreelance.marketplace.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "freelancer_profiles")
public class FreelancerProfile {
    @Id
    private String id;
    private String userId; // Reference to User
    private String bio;
    private List<String> skills;
    private Double hourlyRate;
    private Integer experienceYears;
    private List<PortfolioItem> portfolio;
    @Builder.Default
    private Double averageRating = 0.0;
    @Builder.Default
    private Integer completedJobsCount = 0;
    @Builder.Default
    private Double jobSuccessScore = 100.0;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PortfolioItem {
        private String title;
        private String description;
        private String imageUrl;
        private String link;
    }
}
