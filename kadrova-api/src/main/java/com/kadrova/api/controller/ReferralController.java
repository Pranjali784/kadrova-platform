package com.kadrova.api.controller;

import com.kadrova.api.dto.ApplicationResponse;
import com.kadrova.api.dto.ReferralRequest;
import com.kadrova.api.entity.User;
import com.kadrova.api.service.AtsService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/v1/referrals")
public class ReferralController {

    private final AtsService atsService;

    public ReferralController(AtsService atsService) {
        this.atsService = atsService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'HR_MANAGER')")
    public ResponseEntity<ApplicationResponse> submitReferral(
            @RequestBody ReferralRequest request,
            Authentication authentication
    ) {
        User user = extractUser(authentication);
        return ResponseEntity.ok(atsService.submitReferral(request, user));
    }

    @GetMapping("/my")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'HR_MANAGER')")
    public ResponseEntity<List<ApplicationResponse>> myReferrals(Authentication authentication) {
        User user = extractUser(authentication);
        return ResponseEntity.ok(atsService.getMyReferrals(user));
    }

    private User extractUser(Authentication authentication) {
        if (authentication != null && authentication.getPrincipal() instanceof User u) {
            return u;
        }
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user required");
    }
}
