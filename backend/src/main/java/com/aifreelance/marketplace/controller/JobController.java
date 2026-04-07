package com.aifreelance.marketplace.controller;

import com.aifreelance.marketplace.model.Job;
import com.aifreelance.marketplace.security.CustomUserDetails;
import com.aifreelance.marketplace.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    @PostMapping
    public ResponseEntity<Job> createJob(@RequestBody Job job, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(jobService.createJob(job, userDetails.getUser().getId()));
    }

    @GetMapping("/public")
    public ResponseEntity<List<Job>> getAllOpenJobs() {
        return ResponseEntity.ok(jobService.getAllOpenJobs());
    }

    @GetMapping("/public/{id}")
    public ResponseEntity<Job> getJob(@PathVariable String id) {
        return ResponseEntity.ok(jobService.getJobById(id));
    }

    @GetMapping("/client")
    public ResponseEntity<List<Job>> getClientJobs(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(jobService.getClientJobs(userDetails.getUser().getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Job> updateJob(@PathVariable String id, @RequestBody Job job, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(jobService.updateJob(id, job, userDetails.getUser().getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteJob(@PathVariable String id, @AuthenticationPrincipal CustomUserDetails userDetails) {
        jobService.deleteJob(id, userDetails.getUser().getId());
        return ResponseEntity.ok(Map.of("message", "Job deleted successfully", "id", id));
    }
}
