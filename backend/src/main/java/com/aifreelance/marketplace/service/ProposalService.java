package com.aifreelance.marketplace.service;

import com.aifreelance.marketplace.model.Contract;
import com.aifreelance.marketplace.model.Job;
import com.aifreelance.marketplace.model.Notification;
import com.aifreelance.marketplace.model.Proposal;
import com.aifreelance.marketplace.repository.ProposalRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProposalService {

    private final ProposalRepository proposalRepository;
    private final NotificationService notificationService;
    private final ContractService contractService;
    private final JobService jobService;

    public Proposal submitProposal(Proposal proposal, String freelancerId) {
        // Check if proposal already exists for this job and freelancer
        java.util.Optional<Proposal> existing = proposalRepository.findByJobIdAndFreelancerId(proposal.getJobId(), freelancerId);
        
        if (existing.isPresent()) {
            Proposal existingProposal = existing.get();
            // Update fields only if provided or maintain existing
            if (proposal.getCoverLetter() != null) existingProposal.setCoverLetter(proposal.getCoverLetter());
            if (proposal.getBidAmount() != null) existingProposal.setBidAmount(proposal.getBidAmount());
            if (proposal.getEstimatedDuration() != null) existingProposal.setEstimatedDuration(proposal.getEstimatedDuration());
            if (proposal.getYearsOfExperience() != null) existingProposal.setYearsOfExperience(proposal.getYearsOfExperience());
            
            // Only update attachment if a new one is provided
            if (proposal.getAttachmentUrl() != null) {
                existingProposal.setAttachmentUrl(proposal.getAttachmentUrl());
            }
            
            existingProposal.setStatus(Proposal.ProposalStatus.PENDING); // Reset to pending on update
            
            // Re-fetch job title just in case
            Job job = jobService.getJobById(proposal.getJobId());
            existingProposal.setJobTitle(job.getTitle());
            
            return proposalRepository.save(existingProposal);
        }

        proposal.setFreelancerId(freelancerId);
        proposal.setStatus(Proposal.ProposalStatus.PENDING);
        
        // Fetch job to set title
        Job job = jobService.getJobById(proposal.getJobId());
        proposal.setJobTitle(job.getTitle());

        Proposal saved = proposalRepository.save(proposal);

        // Notify the client about new proposal
        notificationService.createNotification(
                job.getClientId(),
                "New Proposal Received",
                "A freelancer has submitted a proposal for your job: " + job.getTitle(),
                "PROPOSAL_RECEIVED"
        );

        return saved;
    }

    public Proposal getProposalByJobAndFreelancer(String jobId, String freelancerId) {
        return proposalRepository.findByJobIdAndFreelancerId(jobId, freelancerId).orElse(null);
    }

    public void deleteProposal(String id, String freelancerId) {
        Proposal proposal = proposalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));

        if (!proposal.getFreelancerId().equals(freelancerId)) {
            throw new RuntimeException("You are not authorized to delete this proposal");
        }

        // Only allow deleting PENDING or WITHDRAWN or REJECTED proposals
        // If it's ACCEPTED, it might have a contract, so deletion should be guarded or handled differently
        if (proposal.getStatus() == Proposal.ProposalStatus.ACCEPTED) {
            throw new RuntimeException("Cannot delete an accepted proposal. Please cancel the contract first.");
        }

        proposalRepository.deleteById(id);
    }

    public List<Proposal> getProposalsForJob(String jobId) {
        return proposalRepository.findByJobId(jobId);
    }

    public List<Proposal> getFreelancerProposals(String freelancerId) {
        List<Proposal> proposals = proposalRepository.findByFreelancerId(freelancerId);
        proposals.forEach(p -> {
            if (p.getJobTitle() == null || p.getJobTitle().isEmpty()) {
                try {
                    Job job = jobService.getJobById(p.getJobId());
                    if (job != null) {
                        p.setJobTitle(job.getTitle());
                    }
                } catch (Exception e) {
                    p.setJobTitle("Unknown Project");
                }
            }
        });
        return proposals;
    }

    public Proposal acceptProposal(String proposalId, String clientId) {
        Proposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));

        Job job = jobService.getJobById(proposal.getJobId());
        if (!job.getClientId().equals(clientId)) {
            throw new RuntimeException("You are not authorized to accept this proposal");
        }

        // Accept this proposal
        proposal.setStatus(Proposal.ProposalStatus.ACCEPTED);
        Proposal saved = proposalRepository.save(proposal);

        // Reject other proposals for same job
        List<Proposal> othersForJob = proposalRepository.findByJobId(proposal.getJobId());
        for (Proposal other : othersForJob) {
            if (!other.getId().equals(proposalId) && other.getStatus() == Proposal.ProposalStatus.PENDING) {
                other.setStatus(Proposal.ProposalStatus.REJECTED);
                proposalRepository.save(other);

                // Notify rejected freelancers
                notificationService.createNotification(
                        other.getFreelancerId(),
                        "Proposal Update",
                        "Your proposal for \"" + job.getTitle() + "\" was not selected.",
                        "PROPOSAL_REJECTED"
                );
            }
        }

        // Update job status to IN_PROGRESS
        job.setStatus(Job.JobStatus.IN_PROGRESS);

        // Auto-create contract
        Contract contract = contractService.createContract(
                proposal.getJobId(),
                proposalId,
                clientId,
                proposal.getFreelancerId(),
                proposal.getFreelancerName(),
                proposal.getBidAmount(),
                job.getTitle()
        );

        // Notify freelancer about acceptance + contract creation
        notificationService.createNotification(
                proposal.getFreelancerId(),
                "🎉 Proposal Accepted!",
                "Your proposal for \"" + job.getTitle() + "\" has been accepted! A contract has been automatically created. Contract ID: " + contract.getId(),
                "PROPOSAL_ACCEPTED"
        );

        return saved;
    }

    public Proposal rejectProposal(String proposalId, String clientId) {
        Proposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));

        Job job = jobService.getJobById(proposal.getJobId());
        if (!job.getClientId().equals(clientId)) {
            throw new RuntimeException("You are not authorized to reject this proposal");
        }

        proposal.setStatus(Proposal.ProposalStatus.REJECTED);
        Proposal saved = proposalRepository.save(proposal);

        // Notify freelancer
        notificationService.createNotification(
                proposal.getFreelancerId(),
                "Proposal Update",
                "Your proposal for \"" + job.getTitle() + "\" was not selected.",
                "PROPOSAL_REJECTED"
        );

        return saved;
    }

    public Proposal directHire(String jobId, String freelancerId, String clientId) {
        // 1. Check if a proposal already exists
        List<Proposal> existing = proposalRepository.findByJobId(jobId);
        Proposal targetProposal = existing.stream()
                .filter(p -> p.getFreelancerId().equals(freelancerId))
                .findFirst()
                .orElse(null);

        if (targetProposal == null) {
            // Create a system-generated proposal if none exists
            targetProposal = new Proposal();
            targetProposal.setJobId(jobId);
            targetProposal.setFreelancerId(freelancerId);
            targetProposal.setCoverLetter("Hired directly via AI Recommendation.");
            
            Job job = jobService.getJobById(jobId);
            targetProposal.setJobTitle(job.getTitle());
            targetProposal.setBidAmount(job.getBudget()); // Default to job budget
            
            targetProposal.setStatus(Proposal.ProposalStatus.PENDING);
            targetProposal = proposalRepository.save(targetProposal);
        }
        
        // 2. Accept the proposal (even if it was previously REJECTED)
        return acceptProposal(targetProposal.getId(), clientId);
    }

    public Proposal cancelHire(String jobId, String freelancerId, String clientId) {
        // 1. Verify job ownership
        Job job = jobService.getJobById(jobId);
        if (!job.getClientId().equals(clientId)) {
            throw new RuntimeException("You are not authorized to cancel this hire");
        }

        // 2. Find and cancel the contract
        List<com.aifreelance.marketplace.model.Contract> contracts = contractService.getClientContracts(clientId);
        com.aifreelance.marketplace.model.Contract targetContract = contracts.stream()
                .filter(c -> c.getJobId().equals(jobId) && c.getFreelancerId().equals(freelancerId) && c.getStatus() != com.aifreelance.marketplace.model.Contract.ContractStatus.CANCELLED)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Active contract not found for this hire"));

        contractService.updateContractStatus(targetContract.getId(), "CANCELLED", clientId);

        // 3. Find and update the proposal
        List<Proposal> proposals = proposalRepository.findByJobId(jobId);
        Proposal targetProposal = proposals.stream()
                .filter(p -> p.getFreelancerId().equals(freelancerId) && p.getStatus() == Proposal.ProposalStatus.ACCEPTED)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Accepted proposal not found"));

        targetProposal.setStatus(Proposal.ProposalStatus.REJECTED);
        Proposal savedProposal = proposalRepository.save(targetProposal);

        // 4. Reset job status to OPEN
        job.setStatus(Job.JobStatus.OPEN);
        jobService.updateJob(jobId, job, clientId);

        // 5. Notify freelancer
        notificationService.createNotification(
                freelancerId,
                "Hire Cancelled",
                "Your hire for \"" + job.getTitle() + "\" has been cancelled.",
                "HIRE_CANCELLED"
        );

        return savedProposal;
    }

    public Proposal withdrawProposal(String id, String freelancerId) {
        Proposal proposal = proposalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proposal not found"));

        if (!proposal.getFreelancerId().equals(freelancerId)) {
            throw new RuntimeException("You are not authorized to withdraw this proposal");
        }

        if (proposal.getStatus() != Proposal.ProposalStatus.PENDING) {
            throw new RuntimeException("Only pending proposals can be withdrawn");
        }

        proposal.setStatus(Proposal.ProposalStatus.WITHDRAWN);
        Proposal saved = proposalRepository.save(proposal);

        // Notify client
        Job job = jobService.getJobById(proposal.getJobId());
        notificationService.createNotification(
                job.getClientId(),
                "Proposal Withdrawn",
                "A freelancer has withdrawn their proposal for: " + job.getTitle(),
                "PROPOSAL_WITHDRAWN"
        );

        return saved;
    }

}
