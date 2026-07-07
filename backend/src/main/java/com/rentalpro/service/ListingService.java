package com.rentalpro.service;

import com.rentalpro.dto.ListingRequest;
import com.rentalpro.dto.ListingResponse;
import com.rentalpro.entity.Listing;
import com.rentalpro.entity.User;
import com.rentalpro.exception.BadRequestException;
import com.rentalpro.exception.NotFoundException;
import com.rentalpro.exception.UnauthorizedException;
import com.rentalpro.repository.ListingRepository;
import com.rentalpro.repository.UnlockRepository;
import com.rentalpro.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final ListingRepository listingRepo;
    private final UserRepository userRepo;
    private final UnlockRepository unlockRepo;

    /** Browse public listings (paginated) */
    public Page<ListingResponse> browse(String location, Double minPrice, Double maxPrice,
                                        int page, int size, UUID viewerUserId) {
        Pageable pageable = PageRequest.of(page, size,
            Sort.by(Sort.Order.desc("featured"), Sort.Order.desc("createdAt")));

        Page<Listing> listings;
        if (location != null && !location.isBlank()) {
            listings = listingRepo.findByStatusAndAvailableTrueAndLocationContainingIgnoreCase(
                Listing.ListingStatus.ACTIVE, location, pageable);
        } else {
            listings = listingRepo.findByStatusAndAvailableTrue(Listing.ListingStatus.ACTIVE, pageable);
        }

        return listings.map(l -> toResponse(l, viewerUserId));
    }

    /** Get single listing by ID */
    @Transactional
    public ListingResponse getById(UUID id, UUID viewerUserId) {
        Listing listing = findActive(id);
        listingRepo.incrementViews(id);
        return toResponse(listing, viewerUserId);
    }

    /** Create new listing */
    @Transactional
    public ListingResponse create(ListingRequest req, UUID ownerId) {
        User owner = userRepo.findById(ownerId)
            .orElseThrow(() -> new NotFoundException("User not found"));

        if (owner.getRole() != User.Role.LISTER && owner.getRole() != User.Role.ADMIN) {
            throw new UnauthorizedException("Only listers can add listings");
        }

        Listing listing = Listing.builder()
            .owner(owner)
            .title(req.getTitle())
            .description(req.getDescription())
            .price(req.getPrice())
            .location(req.getLocation())
            .address(req.getAddress())
            .phone(req.getPhone())
            .videoUrl(req.getVideoUrl())
            .coverImage(req.getCoverImage())
            .lat(req.getLat())
            .lng(req.getLng())
            .listingType(parseEnum(Listing.ListingType.class, req.getListingType(), Listing.ListingType.RENT))
            .propertyType(parseEnum(Listing.PropertyType.class, req.getPropertyType(), Listing.PropertyType.RESIDENTIAL))
            .build();

        return toResponse(listingRepo.save(listing), ownerId);
    }

    /** Update listing (owner or admin only) */
    @Transactional
    public ListingResponse update(UUID id, ListingRequest req, UUID requesterId) {
        Listing listing = listingRepo.findById(id)
            .orElseThrow(() -> new NotFoundException("Listing not found"));

        User requester = userRepo.findById(requesterId)
            .orElseThrow(() -> new NotFoundException("User not found"));

        if (!listing.getOwner().getId().equals(requesterId) && requester.getRole() != User.Role.ADMIN) {
            throw new UnauthorizedException("Not authorized to edit this listing");
        }

        listing.setTitle(req.getTitle());
        listing.setDescription(req.getDescription());
        listing.setPrice(req.getPrice());
        listing.setLocation(req.getLocation());
        if (req.getAddress() != null) listing.setAddress(req.getAddress());
        if (req.getPhone()   != null) listing.setPhone(req.getPhone());
        if (req.getVideoUrl() != null) listing.setVideoUrl(req.getVideoUrl());
        if (req.getLat() != null) listing.setLat(req.getLat());
        if (req.getLng() != null) listing.setLng(req.getLng());

        return toResponse(listingRepo.save(listing), requesterId);
    }

    /** Soft delete — sets status to ARCHIVED */
    @Transactional
    public void delete(UUID id, UUID requesterId) {
        Listing listing = listingRepo.findById(id)
            .orElseThrow(() -> new NotFoundException("Listing not found"));
        User requester = userRepo.findById(requesterId)
            .orElseThrow(() -> new NotFoundException("User not found"));

        if (!listing.getOwner().getId().equals(requesterId) && requester.getRole() != User.Role.ADMIN) {
            throw new UnauthorizedException("Not authorized");
        }
        listing.setStatus(Listing.ListingStatus.ARCHIVED);
        listingRepo.save(listing);
    }

    /** Lender's own listings */
    public List<ListingResponse> myListings(UUID ownerId) {
        User owner = userRepo.findById(ownerId)
            .orElseThrow(() -> new NotFoundException("User not found"));
        return listingRepo.findByOwnerAndStatusNot(owner, Listing.ListingStatus.ARCHIVED)
            .stream().map(l -> toResponse(l, ownerId)).toList();
    }

    // ── Helpers ──────────────────────────────────────────────

    private Listing findActive(UUID id) {
        return listingRepo.findById(id)
            .filter(l -> l.getStatus() == Listing.ListingStatus.ACTIVE)
            .orElseThrow(() -> new NotFoundException("Listing not found"));
    }

    private ListingResponse toResponse(Listing l, UUID viewerUserId) {
        boolean isOwner = viewerUserId != null && viewerUserId.equals(l.getOwner().getId());
        boolean hasUnlock = viewerUserId != null &&
            unlockRepo.existsByUserIdAndListingId(viewerUserId, l.getId());

        return ListingResponse.builder()
            .id(l.getId().toString())
            .ownerId(l.getOwner().getId().toString())
            .ownerName(l.getOwner().getName())
            .title(l.getTitle())
            .description(l.getDescription())
            .price(l.getPrice())
            .location(l.getLocation())
            .listingType(l.getListingType().name())
            .propertyType(l.getPropertyType().name())
            .videoUrl(l.getVideoUrl())
            .coverImage(l.getCoverImage())
            .available(l.isAvailable())
            .verified(l.isVerified())
            .featured(l.isFeatured())
            .views(l.getViews())
            .unlocksCount(l.getUnlocksCount())
            .lat(l.getLat())
            .lng(l.getLng())
            .createdAt(l.getCreatedAt())
            // Contact only revealed to owner or after unlock
            .phone(isOwner || hasUnlock ? l.getPhone() : null)
            .address(isOwner || hasUnlock ? l.getAddress() : null)
            .unlocked(hasUnlock)
            .build();
    }

    private <E extends Enum<E>> E parseEnum(Class<E> clazz, String value, E fallback) {
        if (value == null) return fallback;
        try { return Enum.valueOf(clazz, value.toUpperCase()); }
        catch (IllegalArgumentException e) { return fallback; }
    }
}
