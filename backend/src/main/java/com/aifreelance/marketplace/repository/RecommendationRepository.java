package com.aifreelance.marketplace.repository;

import com.aifreelance.marketplace.model.Recommendation;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RecommendationRepository extends MongoRepository<Recommendation, String> {
    List<Recommendation> findByJobId(String jobId);
    Optional<Recommendation> findByJobIdAndFreelancerId(String jobId, String freelancerId);
    boolean existsByJobIdAndFreelancerId(String jobId, String freelancerId);
    boolean existsByJobIdAndRank(String jobId, Integer rank);
}
