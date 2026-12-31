package com.veylora.controller;

import com.veylora.dto.auth.*;
import com.veylora.dto.auth.PasswordRequests.*;
import com.veylora.dto.auth.PinDtos.*;
import com.veylora.dto.common.MessageResponse;
import com.veylora.entity.User;
import com.veylora.security.JwtAuthenticationFilter;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.AuthService;
import com.veylora.service.UserService;
import com.veylora.util.RequestUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "User registration, login, logout, password reset, and card PIN setup")
public class AuthController {

    private final AuthService authService;
    private final UserService userService;
    private final SecurityContextHelper securityHelper;

    @PostMapping("/register")
    @Operation(summary = "Register a new VEYLORA user account")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request, HttpServletRequest http) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(authService.register(request, RequestUtil.clientIp(http)));
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate and receive a JWT access token")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
        return ResponseEntity.ok(authService.login(request, RequestUtil.clientIp(http)));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout and revoke the current JWT token")
    public ResponseEntity<MessageResponse> logout(HttpServletRequest http) {
        String token = JwtAuthenticationFilter.extractBearerToken(http);
        Long userId = securityHelper.getCurrentUserId();
        User user = userId != null ? userService.getEntityById(userId) : null;
        return ResponseEntity.ok(authService.logout(token, user, RequestUtil.clientIp(http)));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request a password reset token")
    public ResponseEntity<MessageResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(authService.forgotPassword(request));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using a valid reset token")
    public ResponseEntity<MessageResponse> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        return ResponseEntity.ok(authService.resetPassword(request));
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change password for the logged-in user")
    public ResponseEntity<MessageResponse> changePassword(@Valid @RequestBody ChangePasswordRequest request) {
        User user = userService.getEntityById(securityHelper.getCurrentUserId());
        return ResponseEntity.ok(authService.changePassword(user, request));
    }

    @PostMapping("/pin/validate")
    @Operation(summary = "Validate first-time card PIN and identity document ID")
    public ResponseEntity<MessageResponse> validatePin(@Valid @RequestBody PinValidateRequest request) {
        return ResponseEntity.ok(authService.validateFirstTimePin(request));
    }

    @PostMapping("/pin/setup")
    @Operation(summary = "Configure permanent 4-digit PIN and activate virtual card")
    public ResponseEntity<MessageResponse> setupPin(@Valid @RequestBody PinSetupRequest request) {
        return ResponseEntity.ok(authService.setupPin(request));
    }
}
