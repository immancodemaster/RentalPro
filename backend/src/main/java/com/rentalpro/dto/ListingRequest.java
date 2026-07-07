package com.rentalpro.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class ListingRequest {
    @NotBlank private String title;
    private String description;

    @NotNull @Min(1)
    private BigDecimal price;

    @NotBlank private String location;
    private String address;   // shown after unlock
    private String phone;     // shown after unlock
    private String videoUrl;
    private String coverImage;

    private String listingType;   // RENT | SALE
    private String propertyType;  // RESIDENTIAL | COMMERCIAL

    private Double lat;
    private Double lng;
}
