package com.rentalpro.repository;

import com.rentalpro.entity.Unlock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UnlockRepository extends JpaRepository<Unlock, UUID> {

    Optional<Unlock> findByUserIdAndListingId(UUID userId, UUID listingId);

    boolean existsByUserIdAndListingId(UUID userId, UUID listingId);

    List<Unlock> findByUserId(UUID userId);

    @Query("SELECT COUNT(u) FROM Unlock u WHERE u.user.id = :userId")
    long countByUserId(@Param("userId") UUID userId);
}
