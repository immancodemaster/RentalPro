package com.rentalpro.service;

import com.rentalpro.dto.UnlockResponse;
import com.rentalpro.entity.*;
import com.rentalpro.exception.BadRequestException;
import com.rentalpro.exception.NotFoundException;
import com.rentalpro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UnlockService {

    private final UnlockRepository unlockRepo;
    private final ListingRepository listingRepo;
    private final UserRepository userRepo;
    private final PaymentRepository paymentRepo;

    @Value("${rentalpro.free-unlocks-per-user}") private int FREE_LIMIT;
    @Value("${rentalpro.unlock-price}")          private double UNLOCK_PRICE;

    /**
     * Attempt to unlock a listing contact.
     * - Already unlocked? Return cached contact.
     * - Free tier available? Unlock for free.
     * - Else: Return Cashfree session ID to initiate payment.
     */
    @Transactional
    public UnlockResponse unlock(UUID userId, UUID listingId) {
        Listing listing = listingRepo.findById(listingId)
            .orElseThrow(() -> new NotFoundException("Listing not found"));
        User user = userRepo.findById(userId)
            .orElseThrow(() -> new NotFoundException("User not found"));

        // 1. Already unlocked — return cached contact
        var existing = unlockRepo.findByUserIdAndListingId(userId, listingId);
        if (existing.isPresent()) {
            Unlock u = existing.get();
            return UnlockResponse.builder()
                .success(true)
                .free(u.isFree())
                .freeUnlocksRemaining(Math.max(0, FREE_LIMIT - user.getFreeUnlocksUsed()))
                .phone(u.getContactPhone())
                .address(u.getContactAddress())
                .build();
        }

        // 2. Free tier available
        if (user.getFreeUnlocksUsed() < FREE_LIMIT) {
            Unlock unlock = Unlock.builder()
                .user(user)
                .listing(listing)
                .free(true)
                .contactPhone(listing.getPhone())
                .contactAddress(listing.getAddress())
                .unlockedAt(Instant.now())
                .expiresAt(Instant.now().plus(365, ChronoUnit.DAYS))
                .build();
            unlockRepo.save(unlock);

            user.setFreeUnlocksUsed(user.getFreeUnlocksUsed() + 1);
            user.setTotalUnlocks(user.getTotalUnlocks() + 1);
            userRepo.save(user);
            listingRepo.incrementUnlocks(listingId);

            return UnlockResponse.builder()
                .success(true)
                .free(true)
                .freeUnlocksRemaining(FREE_LIMIT - user.getFreeUnlocksUsed())
                .phone(listing.getPhone())
                .address(listing.getAddress())
                .build();
        }

        // 3. Paid unlock needed — caller must initiate Cashfree payment
        return UnlockResponse.builder()
            .success(false)
            .free(false)
            .freeUnlocksRemaining(0)
            .build();
    }

    /** Called after Cashfree payment confirmed (by webhook or verify endpoint) */
    @Transactional
    public UnlockResponse completeAfterPayment(UUID userId, UUID listingId, UUID paymentId) {
        Listing listing = listingRepo.findById(listingId)
            .orElseThrow(() -> new NotFoundException("Listing not found"));
        User user = userRepo.findById(userId)
            .orElseThrow(() -> new NotFoundException("User not found"));
        Payment payment = paymentRepo.findById(paymentId)
            .orElseThrow(() -> new NotFoundException("Payment not found"));

        if (payment.getStatus() != Payment.PaymentStatus.COMPLETED) {
            throw new BadRequestException("Payment not completed");
        }

        // Idempotent
        var existing = unlockRepo.findByUserIdAndListingId(userId, listingId);
        if (existing.isPresent()) {
            Unlock u = existing.get();
            return UnlockResponse.builder().success(true).phone(u.getContactPhone())
                .address(u.getContactAddress()).build();
        }

        Unlock unlock = Unlock.builder()
            .user(user).listing(listing).payment(payment)
            .free(false)
            .contactPhone(listing.getPhone())
            .contactAddress(listing.getAddress())
            .unlockedAt(Instant.now())
            .expiresAt(Instant.now().plus(365, ChronoUnit.DAYS))
            .build();
        unlockRepo.save(unlock);

        user.setTotalUnlocks(user.getTotalUnlocks() + 1);
        user.setTotalSpent(user.getTotalSpent().add(payment.getAmount()));
        userRepo.save(user);
        listingRepo.incrementUnlocks(listingId);

        return UnlockResponse.builder()
            .success(true).free(false)
            .phone(listing.getPhone()).address(listing.getAddress())
            .build();
    }
}
