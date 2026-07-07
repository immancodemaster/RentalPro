package com.rentalpro.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;

@Data @Builder
public class ListingResponse {
    private String id;
    private String ownerId;
    private String ownerName;
    private String title;
    private String description;
    private BigDecimal price;
    private String location;
    private String listingType;
    private String propertyType;
    private String videoUrl;
    private String coverImage;
    private boolean available;
    private boolean verified;
    private boolean featured;
    private int views;
    private int unlocksCount;
    private Double lat;
    private Double lng;
    private Instant createdAt;

    // Only populated after unlock
    private String address;
    private String phone;
    private boolean unlocked;
}
