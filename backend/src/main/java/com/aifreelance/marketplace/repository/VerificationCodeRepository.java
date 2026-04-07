package com.aifreelance.marketplace.repository;

import com.aifreelance.marketplace.model.VerificationCode;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface VerificationCodeRepository extends MongoRepository<VerificationCode, String> {
    Optional<VerificationCode> findByUsername(String username);
    void deleteByUsername(String username);
    List<VerificationCode> findAllByEmail(String email);
    void deleteByEmail(String email);

}
