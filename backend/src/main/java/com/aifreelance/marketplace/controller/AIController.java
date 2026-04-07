package com.aifreelance.marketplace.controller;

import com.aifreelance.marketplace.model.Contract;
import com.aifreelance.marketplace.model.FreelancerProfile;
import com.aifreelance.marketplace.model.Job;
import com.aifreelance.marketplace.model.User;
import com.aifreelance.marketplace.repository.ContractRepository;
import com.aifreelance.marketplace.repository.FreelancerProfileRepository;
import com.aifreelance.marketplace.repository.JobRepository;
import com.aifreelance.marketplace.repository.UserRepository;
import com.aifreelance.marketplace.service.FlaskClientService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AIController {

    private final FlaskClientService flaskClientService;
    private final JobRepository jobRepository;
    private final FreelancerProfileRepository freelancerProfileRepository;
    private final UserRepository userRepository;
    private final ContractRepository contractRepository;
    private final com.aifreelance.marketplace.repository.ProposalRepository proposalRepository;

    @GetMapping("/recommendations/{jobId}")
    public ResponseEntity<Map<String, Object>> getRecommendations(@PathVariable String jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        
        List<FreelancerProfile> freelancers = freelancerProfileRepository.findAll();
        List<User> users = userRepository.findAll();
        
        return ResponseEntity.ok(flaskClientService.getRecommendations(job, freelancers, users));
    }

    @GetMapping("/predict-success/{contractId}")
    public ResponseEntity<Map<String, Object>> predictSuccess(@PathVariable String contractId) {
        Contract contract = contractRepository.findById(contractId)
                .orElseThrow(() -> new RuntimeException("Contract not found"));
        
        FreelancerProfile freelancer = freelancerProfileRepository.findByUserId(contract.getFreelancerId())
                .orElseThrow(() -> new RuntimeException("Freelancer profile not found"));
        
        Job job = jobRepository.findById(contract.getJobId())
                .orElseThrow(() -> new RuntimeException("Job not found"));

        double budgetRatio = contract.getAgreedBudget() / job.getBudget();
        int skillCount = freelancer.getSkills() != null ? freelancer.getSkills().size() : 0;

        return ResponseEntity.ok(flaskClientService.predictSuccess(
                freelancer.getAverageRating(),
                freelancer.getCompletedJobsCount(),
                skillCount,
                budgetRatio
        ));
    }

    @GetMapping("/predict-budget/{jobId}")
    public ResponseEntity<Map<String, Object>> predictBudget(@PathVariable String jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        
        // Use some default values or averages if no specific freelancer is assigned yet
        // For estimating a fair budget, we might reflect "ideal" freelancer metrics
        return ResponseEntity.ok(flaskClientService.predictBudget(4.5, 20, 5));
    }

    @GetMapping("/job-insights/{jobId}")
    public ResponseEntity<Map<String, Object>> getJobInsights(@PathVariable String jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        
        return ResponseEntity.ok(flaskClientService.getJobInsights(job));
    }

    @GetMapping("/predict-match/{jobId}/{freelancerProfileId}")
    public ResponseEntity<Map<String, Object>> predictMatch(@PathVariable String jobId, @PathVariable String freelancerProfileId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        
        FreelancerProfile freelancer = freelancerProfileRepository.findById(freelancerProfileId)
                .orElseThrow(() -> new RuntimeException("Freelancer profile not found"));
        
        List<User> users = userRepository.findAll();
        Map<String, Object> result = flaskClientService.getRecommendations(job, List.of(freelancer), users);
        
        List<Map<String, Object>> recs = (List<Map<String, Object>>) result.get("recommendations");
        if (recs != null && !recs.isEmpty()) {
            Map<String, Object> rec = recs.get(0);
            
            // Predicting success using freelancer stats and job budget
            double budgetRatio = 1.0; 
            if (freelancer.getHourlyRate() != null && freelancer.getHourlyRate() > 0 && job.getBudget() != null) {
                // Assuming budgetRatio is JobBudget / (HourlyRate * 40h work estimate)
                budgetRatio = job.getBudget() / (freelancer.getHourlyRate() * 40.0);
            }

            Map<String, Object> success = flaskClientService.predictSuccess(
                    freelancer.getAverageRating(),
                    freelancer.getCompletedJobsCount(),
                    freelancer.getSkills() != null ? freelancer.getSkills().size() : 0,
                    budgetRatio
            );
            
            rec.put("predictedSuccessRate", success != null ? success.get("successProbability") : 75);
            return ResponseEntity.ok(rec);
        }
        
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/predict-proposal/{proposalId}")
    public ResponseEntity<Map<String, Object>> predictProposal(@PathVariable String proposalId) {
        com.aifreelance.marketplace.model.Proposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));
        
        FreelancerProfile freelancer = freelancerProfileRepository.findByUserId(proposal.getFreelancerId())
                .orElseThrow(() -> new RuntimeException("Freelancer profile not found"));
        
        Job job = jobRepository.findById(proposal.getJobId())
                .orElseThrow(() -> new RuntimeException("Job not found"));

        double budgetRatio = proposal.getBidAmount() / job.getBudget();
        int skillCount = freelancer.getSkills() != null ? freelancer.getSkills().size() : 0;

        Map<String, Object> result = flaskClientService.predictSuccess(
                freelancer.getAverageRating(),
                freelancer.getCompletedJobsCount(),
                skillCount,
                budgetRatio
        );
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/featured-freelancers")
    public ResponseEntity<Map<String, Object>> getFeaturedFreelancers() {
        // Simple logic: return top-rated freelancers
        List<FreelancerProfile> freelancers = freelancerProfileRepository.findAll();
        List<User> users = userRepository.findAll();
        
        // We can reuse a mock-like structure or just return a limited set
        // In a real AI scenario, this might involve a 'general matching' score
        return ResponseEntity.ok(Map.of("recommendations", flaskClientService.getFeaturedFreelancers(freelancers, users)));
    }
}
