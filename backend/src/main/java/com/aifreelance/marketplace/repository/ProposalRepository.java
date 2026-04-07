package com.aifreelance.marketplace.repository;

import com.aifreelance.marketplace.model.Proposal;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProposalRepository extends MongoRepository<Proposal, String> {
    List<Proposal> findByJobId(String jobId);
    List<Proposal> findByFreelancerId(String freelancerId);
    java.util.Optional<Proposal> findByJobIdAndFreelancerId(String jobId, String freelancerId);
}
