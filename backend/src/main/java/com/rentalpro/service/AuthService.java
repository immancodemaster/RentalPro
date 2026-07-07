package com.rentalpro.service;

import com.rentalpro.dto.AuthResponse;
import com.rentalpro.dto.OtpRequest;
import com.rentalpro.dto.VerifyOtpRequest;
import com.rentalpro.entity.User;
import com.rentalpro.exception.BadRequestException;
import com.rentalpro.exception.UnauthorizedException;
import com.rentalpro.repository.UserRepository;
import com.rentalpro.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    // Inject SMS provider here (Twilio / MSG91 / Supabase Auth)
    // private final SmsService smsService;

    private static final int OTP_EXPIRY_MINUTES = 5;
    private static final SecureRandom RANDOM = new SecureRandom();

    /**
     * Step 1: Send OTP to phone number
     */
    @Transactional
    public void sendOtp(OtpRequest req) {
        String phone = normalizePhone(req.getPhone());
        String otp = generateOtp();
        Instant expiresAt = Instant.now().plus(OTP_EXPIRY_MINUTES, ChronoUnit.MINUTES);

        User user = userRepository.findByPhone(phone)
            .orElseGet(() -> User.builder().phone(phone).name("").build());

        user.setOtpCode(otp);
        user.setOtpExpiresAt(expiresAt);
        userRepository.save(user);

        // Log OTP to console for development
        log.warn("════════════════════════════════════════");
        log.warn("TEST OTP for {}: {}", phone, otp);
        log.warn("════════════════════════════════════════");

        // TODO: send via SMS provider
        // smsService.send(phone, "Your RentalPro OTP: " + otp + " (valid 5 min)");
        log.info("OTP generated for {} — expires at {}", phone, expiresAt);
    }

    /**
     * Step 2: Verify OTP, return JWT
     */
    @Transactional
    public AuthResponse verifyOtp(VerifyOtpRequest req) {
        String phone = normalizePhone(req.getPhone());

        User user = userRepository.findByPhone(phone)
            .orElseThrow(() -> new UnauthorizedException("Phone not found. Send OTP first."));

        if (user.getOtpCode() == null || !user.getOtpCode().equals(req.getOtp())) {
            throw new UnauthorizedException("Invalid OTP");
        }
        if (user.getOtpExpiresAt() == null || Instant.now().isAfter(user.getOtpExpiresAt())) {
            throw new UnauthorizedException("OTP expired. Request a new one.");
        }

        // Clear OTP after use
        user.setOtpCode(null);
        user.setOtpExpiresAt(null);

        // Set role on first login
        boolean isNew = user.getName() == null || user.getName().isBlank();
        if (req.getRole() != null && isNew) {
            user.setRole(User.Role.valueOf(req.getRole().toUpperCase()));
        }
        if (req.getName() != null && !req.getName().isBlank()) {
            user.setName(req.getName());
        }

        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getId(), user.getPhone(), user.getRole().name());
        String refresh = jwtUtil.generateRefreshToken(user.getId());

        return AuthResponse.builder()
            .accessToken(token)
            .refreshToken(refresh)
            .userId(user.getId().toString())
            .role(user.getRole().name())
            .isNew(isNew)
            .build();
    }

    private String normalizePhone(String raw) {
        String digits = raw.replaceAll("\\D", "");
        if (digits.length() == 10) return "+91" + digits;
        if (digits.startsWith("91") && digits.length() == 12) return "+" + digits;
        return raw;
    }

    private String generateOtp() {
        return String.format("%06d", RANDOM.nextInt(1_000_000));
    }
}
