package com.aifreelance.marketplace.controller;

import com.aifreelance.marketplace.model.Contract;
import com.aifreelance.marketplace.security.CustomUserDetails;
import com.aifreelance.marketplace.service.ContractService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
public class ContractController {

    private final ContractService contractService;

    @GetMapping("/client")
    public ResponseEntity<List<Contract>> getClientContracts(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(contractService.getClientContracts(userDetails.getUser().getId()));
    }

    @GetMapping("/freelancer")
    public ResponseEntity<List<Contract>> getFreelancerContracts(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(contractService.getFreelancerContracts(userDetails.getUser().getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Contract> getContract(@PathVariable String id) {
        return ResponseEntity.ok(contractService.getContractById(id));
    }

    @PostMapping("/direct")
    public ResponseEntity<Contract> createDirectContract(@RequestBody Map<String, Object> body, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(contractService.createDirectContract(
                (String) body.get("jobTitle"),
                userDetails.getUser().getId(),
                (String) body.get("freelancerId"),
                Double.valueOf(body.get("agreedBudget").toString())
        ));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Contract> updateStatus(@PathVariable String id, @RequestBody Map<String, String> body, @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(contractService.updateContractStatus(id, body.get("status"), userDetails.getUser().getId()));
    }

    @PostMapping("/{id}/situation-updates")
    public ResponseEntity<Contract> addSituationUpdate(
            @PathVariable String id,
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(contractService.addSituationUpdate(
                id,
                body.get("status"),
                body.get("message"),
                userDetails.getUser().getId()
        ));
    }
}
