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
@Document(collection = "reviews")
public class Review {
    @Id
    private String id;
    private String contractId;
    private String reviewerId;
    private String reviewerName;
    private String reviewerRole;
    private String revieweeId;
    private Integer rating;
    private Integer communicationRating;
    private Integer qualityOfWorkRating;
    private Integer deliveryTimeRating;
    private Integer valueForMoneyRating;
    private String reviewText;
    private SentimentLabel sentimentLabel; // From AI service
    private boolean isVerified; // Linked to a contract
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum SentimentLabel {
        POSITIVE, NEUTRAL, NEGATIVE
    }
}
