package com.aifreelance.marketplace.service;

import com.aifreelance.marketplace.model.Review;
import com.aifreelance.marketplace.model.User;
import com.aifreelance.marketplace.repository.ReviewRepository;
import com.aifreelance.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final FlaskClientService flaskClientService;

    public Review submitReview(Review review, String reviewerId) {
        review.setReviewerId(reviewerId);
        review.setCreatedAt(LocalDateTime.now());
        
        // Populate Reviewer Metadata
        userRepository.findById(reviewerId).ifPresent(user -> {
            review.setReviewerName(user.getFirstName() + " " + user.getLastName());
            review.setReviewerRole(user.getRole().name());
        });
        
        // Set Verified status if contract attached
        review.setVerified(review.getContractId() != null && !review.getContractId().isEmpty());

        analyzeAndSaveSentiment(review);

        return review;
    }

    private Review.SentimentLabel calculateHeuristicSentiment(String text) {
        if (text == null || text.isBlank()) return Review.SentimentLabel.NEUTRAL;
        
        String lowerText = text.toLowerCase();
        
        // Negative keywords and phrases - EXTREMELY AGGRESSIVE
        String[] negativeKeywords = {
            "bad", "poor", "terrible", "worst", "waste", "disappointing", "late", "horrible", 
            "unprofessional", "trash", "not satisfied", "avoid", "nagative", "negative",
            "not good", "not great", "not professional", "not happy", "did not", "didnt",
            "fail", "rude", "slow", "delayed", "expensive", "rip off", "awful", "useless",
            "broken", "clueless", "no good", "very bad", "very poor", "unreliable", "long time",
            "waste of money", "dont hire", "worst ever", "scam", "stay away"
        };
        // Positive keywords
        String[] positiveKeywords = {
            "great", "excellent", "amazing", "wonderful", "perfect", "good", "satisfied", 
            "recommend", "best", "professional", "happy", "wow", "positive", "awesome",
            "top notch", "highly", "easy to work", "delivered perfectly"
        };
        // Natural/Neutral keywords (Alignment with user terminology)
        String[] neutralKeywords = {
            "okay", "decent", "acceptable", "average", "standard", "satisfactory", "natural", "naturel"
        };

        long negCount = java.util.Arrays.stream(negativeKeywords).filter(lowerText::contains).count();
        long posCount = java.util.Arrays.stream(positiveKeywords).filter(lowerText::contains).count();
        long neuCount = java.util.Arrays.stream(neutralKeywords).filter(lowerText::contains).count();
        
        System.out.println("DEBUG: Heuristic Sentiment Counts - Neg: " + negCount + ", Pos: " + posCount + ", Neu: " + neuCount);

        if (negCount > posCount && negCount > neuCount) return Review.SentimentLabel.NEGATIVE;
        if (posCount > negCount && posCount > neuCount) return Review.SentimentLabel.POSITIVE;
        return Review.SentimentLabel.NEUTRAL;
    }

    public void syncAllSentiments() {
        List<Review> allReviews = reviewRepository.findAll();
        System.out.println("DEBUG: Syncing sentiment for " + allReviews.size() + " total reviews.");
        for (Review review : allReviews) {
            // Re-run the heavy logic for each review
            // For sync, we use the same robust logic as in creation
            analyzeAndSaveSentiment(review);
        }
    }

    private void analyzeAndSaveSentiment(Review review) {
        Review.SentimentLabel heuristicLabel = calculateHeuristicSentiment(review.getReviewText());
        try {
            Map<String, Object> sentimentResult = flaskClientService.analyzeSentiment(review.getReviewText());
            if (sentimentResult != null && (sentimentResult.containsKey("label") || sentimentResult.containsKey("sentiment"))) {
                String label = (String) (sentimentResult.containsKey("label") ? sentimentResult.get("label") : sentimentResult.get("sentiment"));
                review.setSentimentLabel(Review.SentimentLabel.valueOf(label.toUpperCase()));
            } else {
                review.setSentimentLabel(heuristicLabel);
            }
        } catch (Exception e) {
            review.setSentimentLabel(heuristicLabel);
        }

        if (heuristicLabel == Review.SentimentLabel.NEGATIVE) {
            review.setSentimentLabel(Review.SentimentLabel.NEGATIVE);
        }

        // Apply rating cap if needed for old corrupted data
        if (review.getSentimentLabel() == Review.SentimentLabel.NEGATIVE && review.getRating() > 2) {
            review.setRating(1);
            review.setCommunicationRating(1);
            review.setQualityOfWorkRating(1);
            review.setDeliveryTimeRating(1);
            review.setValueForMoneyRating(1);
        }
        reviewRepository.save(review);
    }

    public List<Review> getReviewsForUser(String revieweeId, String sentiment, String sort) {
        List<Review> reviews = reviewRepository.findByRevieweeId(revieweeId);
        
        // Filter by Sentiment
        if (sentiment != null && !sentiment.equalsIgnoreCase("all")) {
            reviews = reviews.stream()
                    .filter(r -> r.getSentimentLabel().name().equalsIgnoreCase(sentiment))
                    .collect(Collectors.toList());
        }
        
        // Sort
        if (sort != null) {
            switch (sort.toLowerCase()) {
                case "highest":
                    reviews.sort((a, b) -> b.getRating().compareTo(a.getRating()));
                    break;
                case "lowest":
                    reviews.sort((a, b) -> a.getRating().compareTo(b.getRating()));
                    break;
                case "latest":
                default:
                    reviews.sort((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()));
                    break;
            }
        }
        
        return reviews;
    }

    public Map<String, Object> getReviewStats(String revieweeId) {
        List<Review> reviews = reviewRepository.findByRevieweeId(revieweeId);
        
        long total = reviews.size();
        double avgRating = reviews.stream().mapToInt(Review::getRating).average().orElse(0.0);
        
        // Rating Breakdown (1-5 stars)
        Map<Integer, Long> breakdown = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
            int rating = i;
            breakdown.put(i, reviews.stream().filter(r -> r.getRating() == rating).count());
        }
        
        long positive = reviews.stream().filter(r -> r.getSentimentLabel() == Review.SentimentLabel.POSITIVE).count();
        long neutral = reviews.stream().filter(r -> r.getSentimentLabel() == Review.SentimentLabel.NEUTRAL).count();
        long negative = reviews.stream().filter(r -> r.getSentimentLabel() == Review.SentimentLabel.NEGATIVE).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalReviews", total);
        stats.put("averageRating", Math.round(avgRating * 10.0) / 10.0);
        stats.put("ratingBreakdown", breakdown);
        
        Map<String, Object> distribution = new HashMap<>();
        distribution.put("POSITIVE", positive);
        distribution.put("NEUTRAL", neutral);
        distribution.put("NEGATIVE", negative);
        stats.put("sentimentDistribution", distribution);
        
        // Category Averages
        stats.put("communicationRating", Math.round(reviews.stream().filter(r -> r.getCommunicationRating() != null).mapToInt(Review::getCommunicationRating).average().orElse(0.0) * 10.0) / 10.0);
        stats.put("qualityOfWorkRating", Math.round(reviews.stream().filter(r -> r.getQualityOfWorkRating() != null).mapToInt(Review::getQualityOfWorkRating).average().orElse(0.0) * 10.0) / 10.0);
        stats.put("deliveryTimeRating", Math.round(reviews.stream().filter(r -> r.getDeliveryTimeRating() != null).mapToInt(Review::getDeliveryTimeRating).average().orElse(0.0) * 10.0) / 10.0);
        stats.put("valueForMoneyRating", Math.round(reviews.stream().filter(r -> r.getValueForMoneyRating() != null).mapToInt(Review::getValueForMoneyRating).average().orElse(0.0) * 10.0) / 10.0);

        // Percentages
        Map<String, Double> percentages = new HashMap<>();
        if (total > 0) {
            percentages.put("POSITIVE", (double) positive * 100 / total);
            percentages.put("NEUTRAL", (double) neutral * 100 / total);
            percentages.put("NEGATIVE", (double) negative * 100 / total);
        } else {
            percentages.put("POSITIVE", 0.0);
            percentages.put("NEUTRAL", 0.0);
            percentages.put("NEGATIVE", 0.0);
        }
        stats.put("sentimentPercentages", percentages);
        
        // AI Summary & Keywords (Heuristic for demo)
        stats.put("aiSummary", generateAiSummary(reviews));
        stats.put("keywordHighlights", extractKeywords(reviews));
        
        return stats;
    }
    
    private String generateAiSummary(List<Review> reviews) {
        if (reviews.isEmpty()) return "No reviews yet. Be the first to review!";
        
        long pos = reviews.stream().filter(r -> r.getSentimentLabel() == Review.SentimentLabel.POSITIVE).count();
        double posRatio = (double) pos / reviews.size();
        
        if (posRatio > 0.8) {
            return "Exceptional feedback! Clients consistently praise the highly professional approach and outstanding quality of work delivered.";
        } else if (posRatio > 0.5) {
            return "Mostly positive experiences. Most clients highlight good communication, though some suggest minor improvements in specific areas.";
        } else if (posRatio > 0.3) {
            return "Mixed reviews. While some project goals were met, others experienced delays or communication gaps. Review details for more context.";
        } else {
            return "Caution recommended. Several reviews mention recurring issues. We suggest discussing project milestones clearly before starting.";
        }
    }
    
    private List<String> extractKeywords(List<Review> reviews) {
        if (reviews.isEmpty()) return List.of();
        
        // Simple mock keyword extraction for demo
        String[] pool = {"fast delivery", "great communication", "high quality", "professional", "reliable", "expert", "proactive", "diligent"};
        List<String> keywords = new ArrayList<>();
        int seed = reviews.size();
        for (int i = 0; i < 4; i++) {
            keywords.add(pool[(seed + i) % pool.length]);
        }
        return keywords;
    }

    public Map<String, Object> analyzePreview(String text) {
        try {
            return flaskClientService.analyzeSentiment(text);
        } catch (Exception e) {
            Map<String, Object> fallback = new HashMap<>();
            fallback.put("label", calculateHeuristicSentiment(text).name());
            fallback.put("heuristic", true);
            return fallback;
        }
    }

    public void deleteReview(String id) {
        reviewRepository.deleteById(id);
    }
}
