package com.rentalpro.controller;

import com.rentalpro.dto.AuthResponse;
import com.rentalpro.dto.OtpRequest;
import com.rentalpro.dto.VerifyOtpRequest;
import com.rentalpro.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /** POST /api/auth/send-otp */
    @PostMapping("/send-otp")
    public ResponseEntity<Map<String, String>> sendOtp(@Valid @RequestBody OtpRequest req) {
        authService.sendOtp(req);
        return ResponseEntity.ok(Map.of("message", "OTP sent successfully"));
    }

    /** POST /api/auth/verify-otp */
    @PostMapping("/verify-otp")
    public ResponseEntity<AuthResponse> verifyOtp(@Valid @RequestBody VerifyOtpRequest req) {
        return ResponseEntity.ok(authService.verifyOtp(req));
    }
}
