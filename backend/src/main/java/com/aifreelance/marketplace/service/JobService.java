package com.aifreelance.marketplace.service;

import com.aifreelance.marketplace.model.Job;
import com.aifreelance.marketplace.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;

    public Job createJob(Job job, String clientId) {
        job.setClientId(clientId);
        job.setStatus(Job.JobStatus.OPEN);
        return jobRepository.save(job);
    }

    public List<Job> getAllOpenJobs() {
        return jobRepository.findByStatus(Job.JobStatus.OPEN);
    }

    public Job getJobById(String id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
    }

    public List<Job> getClientJobs(String clientId) {
        return jobRepository.findByClientId(clientId);
    }

    public Job updateJob(String id, Job updatedJob, String clientId) {
        Job existing = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        if (!existing.getClientId().equals(clientId)) {
            throw new RuntimeException("You are not authorized to update this job");
        }
        if (updatedJob.getTitle() != null) existing.setTitle(updatedJob.getTitle());
        if (updatedJob.getDescription() != null) existing.setDescription(updatedJob.getDescription());
        if (updatedJob.getCategory() != null) existing.setCategory(updatedJob.getCategory());
        if (updatedJob.getRequiredSkills() != null) existing.setRequiredSkills(updatedJob.getRequiredSkills());
        if (updatedJob.getBudget() != null) existing.setBudget(updatedJob.getBudget());
        if (updatedJob.getDeadline() != null) existing.setDeadline(updatedJob.getDeadline());
        if (updatedJob.getExperienceLevel() != null) existing.setExperienceLevel(updatedJob.getExperienceLevel());
        existing.setUpdatedAt(LocalDateTime.now());
        return jobRepository.save(existing);
    }

    public void deleteJob(String id, String clientId) {
        Job existing = jobRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job not found"));
        if (!existing.getClientId().equals(clientId)) {
            throw new RuntimeException("You are not authorized to delete this job");
        }
        jobRepository.deleteById(id);
    }
}
