package com.rentalpro.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rentalpro.dto.UnlockResponse;
import com.rentalpro.entity.*;
import com.rentalpro.exception.BadRequestException;
import com.rentalpro.exception.NotFoundException;
import com.rentalpro.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepo;
    private final UserRepository userRepo;
    private final ListingRepository listingRepo;
    private final UnlockService unlockService;
    private final RestTemplate restTemplate;

    @Value("${rentalpro.cashfree.app-id}")    private String appId;
    @Value("${rentalpro.cashfree.secret-key}") private String secretKey;
    @Value("${rentalpro.cashfree.environment}") private String environment;
    @Value("${rentalpro.cashfree.sandbox-url}") private String sandboxUrl;
    @Value("${rentalpro.cashfree.production-url}") private String productionUrl;
    @Value("${rentalpro.unlock-price}")        private double unlockPrice;

    private String baseUrl() {
        return "sandbox".equals(environment) ? sandboxUrl : productionUrl;
    }

    /** Step 1: Create Cashfree order, return paymentSessionId to frontend */
    @Transactional
    public Map<String, String> createOrder(UUID userId, UUID listingId) {
        User user = userRepo.findById(userId)
            .orElseThrow(() -> new NotFoundException("User not found"));
        Listing listing = listingRepo.findById(listingId)
            .orElseThrow(() -> new NotFoundException("Listing not found"));

        // Prevent duplicate pending payments
        if (paymentRepo.existsByUserIdAndListingIdAndStatus(userId, listingId, Payment.PaymentStatus.PENDING)) {
            throw new BadRequestException("A pending payment already exists for this listing");
        }

        String orderId = "rp_" + listingId.toString().substring(0, 8) + "_" + System.currentTimeMillis();

        // Call Cashfree API
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("order_id", orderId);
        body.put("order_amount", unlockPrice);
        body.put("order_currency", "INR");
        body.put("customer_details", Map.of(
            "customer_id",    userId.toString(),
            "customer_phone", user.getPhone(),
            "customer_name",  user.getName()
        ));
        body.put("order_meta", Map.of(
            "notify_url", "${BACKEND_URL}/api/payments/webhook/cashfree"
        ));

        HttpHeaders headers = cashfreeHeaders();
        ResponseEntity<JsonNode> response = restTemplate.postForEntity(
            baseUrl() + "/pg/orders", new HttpEntity<>(body, headers), JsonNode.class);

        JsonNode data = response.getBody();
        if (data == null || !response.getStatusCode().is2xxSuccessful()) {
            throw new BadRequestException("Cashfree order creation failed");
        }

        String sessionId = data.get("payment_session_id").asText();

        // Persist pending payment
        Payment payment = Payment.builder()
            .user(user).listing(listing)
            .amount(BigDecimal.valueOf(unlockPrice)).currency("INR")
            .cfOrderId(orderId)
            .paymentSessionId(sessionId)
            .build();
        paymentRepo.save(payment);

        return Map.of("orderId", orderId, "paymentSessionId", sessionId);
    }

    /** Step 2: Cashfree webhook — verify signature, mark paid, grant unlock */
    @Transactional
    public void handleWebhook(String rawBody, String signature, String timestamp) {
        // Verify signature: HMAC-SHA256(timestamp + rawBody, secretKey)
        if (!verifyWebhookSignature(rawBody, signature, timestamp)) {
            log.warn("[SECURITY] Cashfree webhook signature mismatch");
            throw new BadRequestException("Invalid webhook signature");
        }

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(rawBody);
            String event = root.path("type").asText();

            if (!"PAYMENT_SUCCESS_WEBHOOK".equals(event)) return;

            String cfOrderId   = root.path("data").path("order").path("order_id").asText();
            String cfPaymentId = root.path("data").path("payment").path("cf_payment_id").asText();

            Payment payment = paymentRepo.findByCfOrderId(cfOrderId)
                .orElseThrow(() -> new NotFoundException("Payment not found: " + cfOrderId));

            if (payment.getStatus() == Payment.PaymentStatus.COMPLETED) return; // Idempotent

            payment.setCfPaymentId(cfPaymentId);
            payment.setStatus(Payment.PaymentStatus.COMPLETED);
            payment.setWebhookVerified(true);
            payment.setCompletedAt(Instant.now());
            paymentRepo.save(payment);

            unlockService.completeAfterPayment(
                payment.getUser().getId(),
                payment.getListing().getId(),
                payment.getId()
            );

            log.info("Payment completed & unlock granted: orderId={}", cfOrderId);
        } catch (Exception e) {
            log.error("Webhook processing error", e);
            throw new BadRequestException("Webhook processing failed");
        }
    }

    /** Step 3: Frontend verify after redirect (backup to webhook) */
    @Transactional
    public UnlockResponse verifyAndUnlock(String cfOrderId, UUID userId) {
        Payment payment = paymentRepo.findByCfOrderId(cfOrderId)
            .orElseThrow(() -> new NotFoundException("Payment not found"));

        if (!payment.getUser().getId().equals(userId)) {
            throw new BadRequestException("Payment does not belong to this user");
        }

        if (payment.getStatus() == Payment.PaymentStatus.COMPLETED) {
            // Already processed by webhook — return contact
            return unlockService.completeAfterPayment(userId, payment.getListing().getId(), payment.getId());
        }

        // Query Cashfree for current status
        HttpHeaders headers = cashfreeHeaders();
        ResponseEntity<JsonNode> resp = restTemplate.exchange(
            baseUrl() + "/pg/orders/" + cfOrderId,
            HttpMethod.GET, new HttpEntity<>(headers), JsonNode.class);

        JsonNode data = resp.getBody();
        if (data != null && "PAID".equals(data.path("order_status").asText())) {
            String cfPaymentId = data.path("cf_payment_id").asText("");
            payment.setCfPaymentId(cfPaymentId);
            payment.setStatus(Payment.PaymentStatus.COMPLETED);
            payment.setCompletedAt(Instant.now());
            paymentRepo.save(payment);
            return unlockService.completeAfterPayment(userId, payment.getListing().getId(), payment.getId());
        }

        return UnlockResponse.builder().success(false).build();
    }

    private HttpHeaders cashfreeHeaders() {
        HttpHeaders h = new HttpHeaders();
        h.setContentType(MediaType.APPLICATION_JSON);
        h.set("x-api-version", "2023-08-01");
        h.set("x-client-id",     appId);
        h.set("x-client-secret", secretKey);
        return h;
    }

    private boolean verifyWebhookSignature(String body, String signature, String timestamp) {
        try {
            String data = timestamp + body;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            String computed = Base64.getEncoder().encodeToString(hash);
            return computed.equals(signature);
        } catch (Exception e) {
            return false;
        }
    }
}
