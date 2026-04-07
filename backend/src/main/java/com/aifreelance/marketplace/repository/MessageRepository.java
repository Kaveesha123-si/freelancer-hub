package com.aifreelance.marketplace.repository;

import com.aifreelance.marketplace.model.Message;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends MongoRepository<Message, String> {
    List<Message> findByContractIdOrderByTimestampAsc(String contractId);
    long countByContractIdAndSenderIdNotAndIsRead(String contractId, String senderId, boolean isRead);
    List<Message> findByContractIdAndSenderIdNotAndIsRead(String contractId, String senderId, boolean isRead);
}
