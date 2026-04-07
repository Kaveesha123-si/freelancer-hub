package com.aifreelance.marketplace.repository;

import com.aifreelance.marketplace.model.Contract;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ContractRepository extends MongoRepository<Contract, String> {
    List<Contract> findByClientId(String clientId);
    List<Contract> findByFreelancerId(String freelancerId);
    List<Contract> findByJobId(String jobId);
}
