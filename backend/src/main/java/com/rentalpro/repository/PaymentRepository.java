package com.rentalpro.repository;

import com.rentalpro.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface PaymentRepository extends JpaRepository<Payment, UUID> {
    Optional<Payment> findByCfOrderId(String cfOrderId);
    boolean existsByUserIdAndListingIdAndStatus(UUID userId, UUID listingId, Payment.PaymentStatus status);
}
