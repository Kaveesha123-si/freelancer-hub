package com.aifreelance.marketplace.repository;

import com.aifreelance.marketplace.model.Job;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends MongoRepository<Job, String> {
    List<Job> findByClientId(String clientId);
    List<Job> findByStatus(Job.JobStatus status);
}
