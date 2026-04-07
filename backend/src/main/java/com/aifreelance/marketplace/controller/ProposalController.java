package com.aifreelance.marketplace.controller;

import com.aifreelance.marketplace.model.Proposal;
import com.aifreelance.marketplace.security.CustomUserDetails;
import com.aifreelance.marketplace.service.ProposalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/proposals")
@RequiredArgsConstructor
public class ProposalController {

    private final ProposalService proposalService;

    @PostMapping
    public ResponseEntity<Proposal> submitProposal(@RequestBody Proposal proposal, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(proposalService.submitProposal(proposal, userDetails.getUser().getId()));
    }

    @GetMapping("/job/{jobId}")
    public ResponseEntity<List<Proposal>> getProposalsForJob(@PathVariable String jobId) {
        return ResponseEntity.ok(proposalService.getProposalsForJob(jobId));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Proposal>> getMyProposals(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(proposalService.getFreelancerProposals(userDetails.getUser().getId()));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<Proposal> acceptProposal(@PathVariable String id, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(proposalService.acceptProposal(id, userDetails.getUser().getId()));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<Proposal> rejectProposal(@PathVariable String id, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(proposalService.rejectProposal(id, userDetails.getUser().getId()));
    }

    @PostMapping("/direct-hire")
    public ResponseEntity<Proposal> directHire(@RequestBody java.util.Map<String, String> request, @AuthenticationPrincipal CustomUserDetails userDetails) {
        String jobId = request.get("jobId");
        String freelancerId = request.get("freelancerId");
        return ResponseEntity.ok(proposalService.directHire(jobId, freelancerId, userDetails.getUser().getId()));
    }

    @PostMapping("/cancel-hire")
    public ResponseEntity<Proposal> cancelHire(@RequestBody java.util.Map<String, String> request, @AuthenticationPrincipal CustomUserDetails userDetails) {
        String jobId = request.get("jobId");
        String freelancerId = request.get("freelancerId");
        return ResponseEntity.ok(proposalService.cancelHire(jobId, freelancerId, userDetails.getUser().getId()));
    }

    @PutMapping("/{id}/withdraw")
    public ResponseEntity<Proposal> withdrawProposal(@PathVariable String id, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(proposalService.withdrawProposal(id, userDetails.getUser().getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProposal(@PathVariable String id, @AuthenticationPrincipal CustomUserDetails userDetails) {
        proposalService.deleteProposal(id, userDetails.getUser().getId());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/job/{jobId}/my")
    public ResponseEntity<Proposal> getMyProposalForJob(@PathVariable String jobId, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(proposalService.getProposalByJobAndFreelancer(jobId, userDetails.getUser().getId()));
    }
}
