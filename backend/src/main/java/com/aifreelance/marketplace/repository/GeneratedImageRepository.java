package com.aifreelance.marketplace.repository;

import com.aifreelance.marketplace.model.GeneratedImage;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GeneratedImageRepository extends MongoRepository<GeneratedImage, String> {
    List<GeneratedImage> findByUserId(String userId);
    List<GeneratedImage> findByEntityId(String entityId);
}
