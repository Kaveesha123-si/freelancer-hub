package com.aifreelance.marketplace.service;

import com.aifreelance.marketplace.model.Recommendation;
import com.aifreelance.marketplace.repository.RecommendationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final RecommendationRepository recommendationRepository;

    public List<Recommendation> getAllRecommendations() {
        return recommendationRepository.findAll();
    }

    public Recommendation getRecommendationById(String id) {
        return recommendationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Recommendation not found with id: " + id));
    }

    @Transactional
    public Recommendation createRecommendation(Recommendation recommendation) {
        validateRecommendation(recommendation);
        
        if (recommendationRepository.existsByJobIdAndFreelancerId(recommendation.getJobId(), recommendation.getFreelancerId())) {
            throw new RuntimeException("This freelancer is already recommended for this job.");
        }

        if (recommendationRepository.existsByJobIdAndRank(recommendation.getJobId(), recommendation.getRank())) {
            throw new RuntimeException("Rank " + recommendation.getRank() + " is already assigned for this job.");
        }

        return recommendationRepository.save(recommendation);
    }

    @Transactional
    public Recommendation updateRecommendation(String id, Recommendation recommendationDetails) {
        Recommendation recommendation = getRecommendationById(id);
        
        recommendation.setMatchScore(recommendationDetails.getMatchScore());
        recommendation.setSuccessRate(recommendationDetails.getSuccessRate());
        recommendation.setRank(recommendationDetails.getRank());
        recommendation.setStatus(recommendationDetails.getStatus());
        recommendation.setMatchedSkills(recommendationDetails.getMatchedSkills());

        validateRecommendation(recommendation);

        // Check if new rank is already taken by another recommendation for the same job
        recommendationRepository.findByJobId(recommendation.getJobId()).stream()
                .filter(r -> !r.getId().equals(id) && r.getRank().equals(recommendation.getRank()))
                .findAny()
                .ifPresent(r -> {
                    throw new RuntimeException("Rank " + recommendation.getRank() + " is already assigned for this job.");
                });

        return recommendationRepository.save(recommendation);
    }

    @Transactional
    public void deleteRecommendation(String id) {
        if (!recommendationRepository.existsById(id)) {
            throw new RuntimeException("Recommendation not found with id: " + id);
        }
        recommendationRepository.deleteById(id);
    }

    private void validateRecommendation(Recommendation recommendation) {
        if (recommendation.getJobId() == null || recommendation.getJobId().isEmpty()) {
            throw new RuntimeException("Job ID is required.");
        }
        if (recommendation.getFreelancerId() == null || recommendation.getFreelancerId().isEmpty()) {
            throw new RuntimeException("Freelancer ID is required.");
        }
        if (recommendation.getMatchScore() < 0 || recommendation.getMatchScore() > 100) {
            throw new RuntimeException("Match score must be between 0 and 100.");
        }
        if (recommendation.getSuccessRate() < 0 || recommendation.getSuccessRate() > 100) {
            throw new RuntimeException("Success rate must be between 0 and 100.");
        }
        if (recommendation.getRank() <= 0) {
            throw new RuntimeException("Rank must be a positive number.");
        }
    }
}
