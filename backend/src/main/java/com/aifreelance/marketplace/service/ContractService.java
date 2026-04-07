package com.aifreelance.marketplace.service;

import com.aifreelance.marketplace.model.Contract;
import com.aifreelance.marketplace.repository.ContractRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ContractService {

    private final ContractRepository contractRepository;

    public Contract createContract(String jobId, String proposalId, String clientId, String freelancerId, String freelancerName, Double agreedBudget, String jobTitle) {
        Contract contract = Contract.builder()
                .jobId(jobId)
                .jobTitle(jobTitle)
                .proposalId(proposalId)
                .clientId(clientId)
                .freelancerId(freelancerId)
                .freelancerName(freelancerName)
                .agreedBudget(agreedBudget)
                .startDate(LocalDateTime.now())
                .status(Contract.ContractStatus.ACTIVE)
                .build();
        return contractRepository.save(contract);
    }

    public List<Contract> getClientContracts(String clientId) {
        return contractRepository.findByClientId(clientId);
    }

    public List<Contract> getFreelancerContracts(String freelancerId) {
        return contractRepository.findByFreelancerId(freelancerId);
    }

    public Contract getContractById(String id) {
        return contractRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contract not found"));
    }

    public Contract createDirectContract(String jobTitle, String clientId, String freelancerId, Double agreedBudget) {
        Contract contract = Contract.builder()
                .jobTitle(jobTitle)
                .clientId(clientId)
                .freelancerId(freelancerId)
                .agreedBudget(agreedBudget)
                .startDate(LocalDateTime.now())
                .status(Contract.ContractStatus.ACTIVE)
                .build();
        return contractRepository.save(contract);
    }

    public Contract updateContractStatus(String id, String status, String userId) {
        Contract contract = contractRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contract not found"));
        if (!contract.getFreelancerId().equals(userId) && !contract.getClientId().equals(userId)) {
            throw new RuntimeException("You are not authorized to update this contract");
        }
        contract.setStatus(Contract.ContractStatus.valueOf(status));
        if (status.equals("COMPLETED")) {
            contract.setEndDate(LocalDateTime.now());
        }
        return contractRepository.save(contract);
    }

    public Contract addSituationUpdate(String id, String status, String message, String userId) {
        Contract contract = contractRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Contract not found in database: " + id));
        
        if (contract.getFreelancerId() == null || !contract.getFreelancerId().equals(userId)) {
            String expected = contract.getFreelancerId() != null ? contract.getFreelancerId() : "NULL";
            throw new RuntimeException("Access Denied: Contract freelancerId (" + expected + ") does not match your user ID (" + userId + ")");
        }
        
        if (contract.getSituationUpdates() == null) {
            contract.setSituationUpdates(new java.util.ArrayList<>());
        }
        
        Contract.SituationUpdate update = Contract.SituationUpdate.builder()
                .status(status)
                .message(message)
                .updatedAt(LocalDateTime.now())
                .build();
        
        contract.getSituationUpdates().add(update);
        
        try {
            contract.setStatus(Contract.ContractStatus.valueOf(status.trim().toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid project status: '" + status + "'. Valid values are: ACTIVE, STARTED, IN_PROGRESS, COMPLETED");
        }
        
        return contractRepository.save(contract);
    }
}
