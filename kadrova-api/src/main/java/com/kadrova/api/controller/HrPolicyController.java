package com.kadrova.api.controller;

import com.kadrova.api.dto.PolicyChatRequest;
import com.kadrova.api.dto.PolicyChatResponse;
import com.kadrova.api.dto.PolicyTextRequest;
import com.kadrova.api.entity.Employee;
import com.kadrova.api.service.HrPolicyRagService;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/policies")
public class HrPolicyController {

    private final HrPolicyRagService ragService;

    public HrPolicyController(HrPolicyRagService ragService) {
        this.ragService = ragService;
    }

    @PostMapping("/ingest-text")
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity ingestTextPolicy(@Valid @RequestBody PolicyTextRequest request) {
        int chunksStored = ragService.ingestTextPolicy(request);
        return ResponseEntity.ok(Map.of(
                "message", "Policy embedded and indexed into Pgvector successfully",
                "title", request.title(),
                "location", request.location(),
                "chunksIndexed", chunksStored
        ));
    }

    @PostMapping(value = "/ingest-pdf", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'HR_MANAGER')")
    public ResponseEntity ingestPdfPolicy(
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam("category") String category,
            @RequestParam("location") String location
    ) throws IOException {
        int chunksStored = ragService.ingestPdfPolicy(file, title, category, location);
        return ResponseEntity.ok(Map.of(
                "message", "PDF Policy embedded and indexed into Pgvector successfully",
                "title", title,
                "location", location,
                "chunksIndexed", chunksStored
        ));
    }

    @PostMapping("/ask")
    public ResponseEntity<PolicyChatResponse> askPolicy(
            @Valid @RequestBody PolicyChatRequest request,
            @AuthenticationPrincipal Employee currentUser
    ) {
        return ResponseEntity.ok(ragService.askPolicyQuestion(request.question(), currentUser));
    }
}