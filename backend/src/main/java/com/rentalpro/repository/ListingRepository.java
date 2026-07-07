package com.rentalpro.repository;

import com.rentalpro.entity.Listing;
import com.rentalpro.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface ListingRepository extends JpaRepository<Listing, UUID> {

    Page<Listing> findByStatusAndAvailableTrue(Listing.ListingStatus status, Pageable pageable);

    Page<Listing> findByStatusAndAvailableTrueAndLocationContainingIgnoreCase(
        Listing.ListingStatus status, String location, Pageable pageable);

    Page<Listing> findByStatusAndAvailableTrueAndPriceBetween(
        Listing.ListingStatus status, double minPrice, double maxPrice, Pageable pageable);

    List<Listing> findByOwnerAndStatusNot(User owner, Listing.ListingStatus status);

    @Modifying
    @Query("UPDATE Listing l SET l.views = l.views + 1 WHERE l.id = :id")
    void incrementViews(@Param("id") UUID id);

    @Modifying
    @Query("UPDATE Listing l SET l.unlocksCount = l.unlocksCount + 1 WHERE l.id = :id")
    void incrementUnlocks(@Param("id") UUID id);
}
