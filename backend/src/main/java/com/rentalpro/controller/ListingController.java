package com.rentalpro.controller;

import com.rentalpro.dto.ListingRequest;
import com.rentalpro.dto.ListingResponse;
import com.rentalpro.service.ListingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/listings")
@RequiredArgsConstructor
public class ListingController {

    private final ListingService listingService;

    /** GET /api/listings?location=&minPrice=&maxPrice=&page=&size= */
    @GetMapping
    public ResponseEntity<Page<ListingResponse>> browse(
        @RequestParam(required = false) String location,
        @RequestParam(required = false) Double minPrice,
        @RequestParam(required = false) Double maxPrice,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        Authentication auth
    ) {
        UUID viewerId = auth != null ? (UUID) auth.getPrincipal() : null;
        return ResponseEntity.ok(listingService.browse(location, minPrice, maxPrice, page, size, viewerId));
    }

    /** GET /api/listings/{id} */
    @GetMapping("/{id}")
    public ResponseEntity<ListingResponse> getById(@PathVariable UUID id, Authentication auth) {
        UUID viewerId = auth != null ? (UUID) auth.getPrincipal() : null;
        return ResponseEntity.ok(listingService.getById(id, viewerId));
    }

    /** POST /api/listings — LISTER only */
    @PostMapping
    @PreAuthorize("hasAnyRole('LISTER','ADMIN')")
    public ResponseEntity<ListingResponse> create(
        @Valid @RequestBody ListingRequest req, Authentication auth) {
        UUID ownerId = (UUID) auth.getPrincipal();
        return ResponseEntity.status(HttpStatus.CREATED).body(listingService.create(req, ownerId));
    }

    /** PUT /api/listings/{id} */
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('LISTER','ADMIN')")
    public ResponseEntity<ListingResponse> update(
        @PathVariable UUID id,
        @Valid @RequestBody ListingRequest req,
        Authentication auth) {
        UUID requesterId = (UUID) auth.getPrincipal();
        return ResponseEntity.ok(listingService.update(id, req, requesterId));
    }

    /** DELETE /api/listings/{id} */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('LISTER','ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable UUID id, Authentication auth) {
        listingService.delete(id, (UUID) auth.getPrincipal());
        return ResponseEntity.noContent().build();
    }

    /** GET /api/listings/mine */
    @GetMapping("/mine")
    @PreAuthorize("hasAnyRole('LISTER','ADMIN')")
    public ResponseEntity<List<ListingResponse>> myListings(Authentication auth) {
        return ResponseEntity.ok(listingService.myListings((UUID) auth.getPrincipal()));
    }
}
