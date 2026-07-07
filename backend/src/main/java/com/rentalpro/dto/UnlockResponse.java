package com.rentalpro.dto;

import lombok.Builder;
import lombok.Data;

@Data @Builder
public class UnlockResponse {
    private boolean success;
    private boolean free;
    private int freeUnlocksRemaining;
    private String phone;
    private String address;
    private String sessionId;    // Cashfree payment session ID (if paid unlock needed)
    private String orderId;
}
