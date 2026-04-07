package com.aifreelance.marketplace.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "client_profiles")
public class ClientProfile {
    @Id
    private String id;
    private String userId; // Reference to User
    private String companyName;
    private String industry;
    private String websiteUrl;
    private String companyDescription;
    private Double averageRating;
    private Integer totalJobsPosted;
}
