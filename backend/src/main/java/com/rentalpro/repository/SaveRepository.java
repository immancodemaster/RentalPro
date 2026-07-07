package com.rentalpro.repository;

import com.rentalpro.entity.Save;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SaveRepository extends JpaRepository<Save, UUID> {
    Optional<Save> findByUserIdAndListingId(UUID userId, UUID listingId);
    boolean existsByUserIdAndListingId(UUID userId, UUID listingId);
    List<Save> findByUserId(UUID userId);
    void deleteByUserIdAndListingId(UUID userId, UUID listingId);
}
