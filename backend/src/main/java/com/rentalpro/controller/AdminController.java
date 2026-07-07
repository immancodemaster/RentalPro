package com.rentalpro.controller;

import com.rentalpro.entity.Listing;
import com.rentalpro.entity.User;
import com.rentalpro.exception.NotFoundException;
import com.rentalpro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepo;
    private final ListingRepository listingRepo;
    private final PaymentRepository paymentRepo;
    private final UnlockRepository unlockRepo;

    /** GET /api/admin/stats */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(Map.of(
            "totalUsers",      userRepo.count(),
            "totalListings",   listingRepo.count(),
            "totalPayments",   paymentRepo.count(),
            "totalUnlocks",    unlockRepo.count(),
            "activeListings",  listingRepo.findByStatusAndAvailableTrue(
                               Listing.ListingStatus.ACTIVE,
                               org.springframework.data.domain.Pageable.unpaged()).getTotalElements()
        ));
    }

    /** PATCH /api/admin/listings/{id}/verify */
    @PatchMapping("/listings/{id}/verify")
    public ResponseEntity<Map<String, Object>> verifyListing(
        @PathVariable UUID id,
        @RequestParam boolean verified) {
        Listing l = listingRepo.findById(id)
            .orElseThrow(() -> new NotFoundException("Listing not found"));
        l.setVerified(verified);
        listingRepo.save(l);
        return ResponseEntity.ok(Map.of("id", id, "verified", verified));
    }

    /** PATCH /api/admin/listings/{id}/feature */
    @PatchMapping("/listings/{id}/feature")
    public ResponseEntity<Map<String, Object>> featureListing(
        @PathVariable UUID id,
        @RequestParam boolean featured) {
        Listing l = listingRepo.findById(id)
            .orElseThrow(() -> new NotFoundException("Listing not found"));
        l.setFeatured(featured);
        listingRepo.save(l);
        return ResponseEntity.ok(Map.of("id", id, "featured", featured));
    }

    /** PATCH /api/admin/users/{id}/suspend */
    @PatchMapping("/users/{id}/suspend")
    public ResponseEntity<Map<String, Object>> suspendUser(
        @PathVariable UUID id,
        @RequestParam boolean suspend) {
        User u = userRepo.findById(id)
            .orElseThrow(() -> new NotFoundException("User not found"));
        u.setStatus(suspend ? User.UserStatus.SUSPENDED : User.UserStatus.ACTIVE);
        userRepo.save(u);
        return ResponseEntity.ok(Map.of("id", id, "status", u.getStatus()));
    }
}
