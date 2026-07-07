package com.rentalpro.controller;

import com.rentalpro.dto.UnlockResponse;
import com.rentalpro.service.UnlockService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/unlocks")
@RequiredArgsConstructor
public class UnlockController {

    private final UnlockService unlockService;

    /**
     * POST /api/unlocks/{listingId}
     * Returns contact if free tier available, else returns need-payment flag.
     */
    @PostMapping("/{listingId}")
    @PreAuthorize("hasAnyRole('SEEKER','ADMIN')")
    public ResponseEntity<UnlockResponse> unlock(
        @PathVariable UUID listingId, Authentication auth) {
        UUID userId = (UUID) auth.getPrincipal();
        return ResponseEntity.ok(unlockService.unlock(userId, listingId));
    }
}
