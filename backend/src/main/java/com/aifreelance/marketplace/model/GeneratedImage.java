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
@Document(collection = "generated_images")
public class GeneratedImage {
    @Id
    private String id;
    private String userId;
    private String entityType; // e.g., JOB_BANNER, PORTFOLIO_COVER
    private String entityId;
    private String promptUsed;
    private String imageUrl;
    @Builder.Default
    private LocalDateTime generatedAt = LocalDateTime.now();
}
