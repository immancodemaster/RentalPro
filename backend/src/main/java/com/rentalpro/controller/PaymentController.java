package com.rentalpro.controller;

import com.rentalpro.dto.UnlockResponse;
import com.rentalpro.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    /** POST /api/payments/create-order?listingId= */
    @PostMapping("/create-order")
    @PreAuthorize("hasAnyRole('SEEKER','ADMIN')")
    public ResponseEntity<Map<String, String>> createOrder(
        @RequestParam UUID listingId, Authentication auth) {
        return ResponseEntity.ok(paymentService.createOrder((UUID) auth.getPrincipal(), listingId));
    }

    /** POST /api/payments/webhook/cashfree — public, signature-verified */
    @PostMapping("/webhook/cashfree")
    public ResponseEntity<Void> webhook(
        @RequestBody String rawBody,
        @RequestHeader("x-webhook-signature") String signature,
        @RequestHeader("x-webhook-timestamp") String timestamp) {
        paymentService.handleWebhook(rawBody, signature, timestamp);
        return ResponseEntity.ok().build();
    }

    /** GET /api/payments/verify?orderId= — frontend calls after redirect */
    @GetMapping("/verify")
    @PreAuthorize("hasAnyRole('SEEKER','ADMIN')")
    public ResponseEntity<UnlockResponse> verify(
        @RequestParam String orderId, Authentication auth) {
        return ResponseEntity.ok(paymentService.verifyAndUnlock(orderId, (UUID) auth.getPrincipal()));
    }
}
