package com.aifreelance.marketplace.controller;

import com.aifreelance.marketplace.model.Review;
import com.aifreelance.marketplace.security.CustomUserDetails;
import com.aifreelance.marketplace.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<Review> submitReview(@RequestBody Review review, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(reviewService.submitReview(review, userDetails.getUser().getId()));
    }

    @GetMapping("/user/{revieweeId}")
    public ResponseEntity<Map<String, Object>> getUserReviews(
            @PathVariable String revieweeId,
            @RequestParam(required = false, defaultValue = "all") String sentiment,
            @RequestParam(required = false, defaultValue = "latest") String sort
    ) {
        List<Review> reviews = reviewService.getReviewsForUser(revieweeId, sentiment, sort);
        Map<String, Object> stats = reviewService.getReviewStats(revieweeId);
        
        return ResponseEntity.ok(Map.of(
            "reviews", reviews,
            "stats", stats
        ));
    }

    @PostMapping("/analyze-preview")
    public ResponseEntity<Map<String, Object>> analyzePreview(@RequestBody Map<String, String> request) {
        String text = request.get("text");
        if (text == null || text.isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(reviewService.analyzePreview(text));
    }

    @PostMapping("/sync")
    public ResponseEntity<Map<String, String>> syncSentiments() {
        reviewService.syncAllSentiments();
        return ResponseEntity.ok(Map.of("message", "Sentiments synchronized successfully"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReview(@PathVariable String id) {
        reviewService.deleteReview(id);
        return ResponseEntity.noContent().build();
    }
}
