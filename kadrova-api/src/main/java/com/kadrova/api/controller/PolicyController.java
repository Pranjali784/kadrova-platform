package com.kadrova.api.controller;

import com.kadrova.api.entity.User;
import com.kadrova.api.service.PolicyRagService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/policies")
public class PolicyController {

    private final PolicyRagService ragService;

    public PolicyController(PolicyRagService ragService) {
        this.ragService = ragService;
    }

    public record IngestPolicyRequest(String title, String location, String content) {}
    public record AskPolicyRequest(String question) {}

    // Only HR_MANAGER can upload/index policies
    @PostMapping("/ingest")
    @PreAuthorize("hasRole('HR_MANAGER')")
    public ResponseEntity<?> ingest(@RequestBody IngestPolicyRequest req) {
        int chunksStored = ragService.ingestPolicy(req.title(), req.location(), req.content());
        return ResponseEntity.ok(Map.of(
                "message", "Policy indexed successfully into Pgvector",
                "location", req.location().toUpperCase(),
                "chunksStored", chunksStored
        ));
    }

    // Location isolation: uses the authenticated user's location from their JWT/DB profile
    @PostMapping("/ask")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'HR_MANAGER')")
    public ResponseEntity<?> ask(@RequestBody AskPolicyRequest req,
                                 @AuthenticationPrincipal User user) {
        return ResponseEntity.ok(ragService.askPolicy(req.question(), user.getLocation()));
    }
}
