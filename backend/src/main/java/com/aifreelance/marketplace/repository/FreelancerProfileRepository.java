package com.aifreelance.marketplace.repository;

import com.aifreelance.marketplace.model.FreelancerProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FreelancerProfileRepository extends MongoRepository<FreelancerProfile, String> {
    Optional<FreelancerProfile> findByUserId(String userId);
}
