package com.veylora.service;

import com.veylora.dto.auth.*;
import com.veylora.dto.auth.PasswordRequests.*;
import com.veylora.dto.auth.PinDtos.*;
import com.veylora.dto.common.MessageResponse;
import com.veylora.entity.*;
import com.veylora.enums.NotificationType;
import com.veylora.enums.RoleName;
import com.veylora.exception.BadRequestException;
import com.veylora.exception.ConflictException;
import com.veylora.exception.UnauthorizedException;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.*;
import com.veylora.security.CustomUserDetails;
import com.veylora.security.JwtService;
import com.veylora.util.HashUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.Base64;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordResetTokenRepository resetTokenRepository;
    private final RevokedTokenRepository revokedTokenRepository;
    private final VirtualCardRepository virtualCardRepository;
    private final VirtualCardService virtualCardService;
    private final RewardService rewardService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final EntityMapper mapper;

    @Transactional
    public AuthResponse register(RegisterRequest request, String ipAddress) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email address already exists.");
        }

        int age = Period.between(request.getDateOfBirth(), LocalDate.now()).getYears();
        if (age < 18 || age > 110) {
            throw new BadRequestException("Users must be at least 18 years old to register.");
        }

        Role userRole = roleRepository.findByName(RoleName.USER)
                .orElseThrow(() -> new IllegalStateException("Default USER role is missing."));

        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(normalizedEmail)
                .phoneNumber(request.getPhoneNumber().trim())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .dateOfBirth(request.getDateOfBirth())
                .address(request.getAddress().trim())
                .active(true)
                .roles(Set.of(userRole))
                .build();
        user = userRepository.save(user);

        rewardService.getOrCreateRewardAccount(user);
        notificationService.create(
                user,
                "Welcome to VEYLORA",
                "Your account has been created successfully. Explore our card categories and apply whenever you are ready.",
                NotificationType.REGISTRATION
        );
        auditLogService.record(user, "USER_REGISTERED", "USER", String.valueOf(user.getId()),
                "New customer registration", ipAddress);

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String token = jwtService.generateToken(userDetails, false);
        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresAt(jwtService.extractExpiration(token))
                .authenticated(true)
                .user(mapper.toUserProfile(user))
                .build();
    }

    @Transactional
    public AuthResponse login(LoginRequest request, String ipAddress) {
        String email = request.getEmail().trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(email, request.getPassword()));

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password."));
        if (!user.isActive()) {
            throw new UnauthorizedException("This account has been deactivated.");
        }

        CustomUserDetails userDetails = new CustomUserDetails(user);
        String token = jwtService.generateToken(userDetails, request.isRememberMe());
        auditLogService.record(user, "USER_LOGIN", "USER", String.valueOf(user.getId()),
                "Successful login", ipAddress);

        return AuthResponse.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .expiresAt(jwtService.extractExpiration(token))
                .authenticated(true)
                .user(mapper.toUserProfile(user))
                .build();
    }

    @Transactional
    public MessageResponse logout(String bearerToken, User user, String ipAddress) {
        if (bearerToken != null && !bearerToken.isBlank()) {
            try {
                String jti = jwtService.extractJti(bearerToken);
                Instant expiresAt = jwtService.extractExpiration(bearerToken);
                if (jti != null && !revokedTokenRepository.existsByJti(jti)) {
                    revokedTokenRepository.save(RevokedToken.builder()
                            .jti(jti)
                            .expiresAt(expiresAt)
                            .build());
                }
            } catch (Exception ex) {
                log.debug("Could not revoke token on logout: {}", ex.getMessage());
            }
        }
        if (user != null) {
            auditLogService.record(user, "USER_LOGOUT", "USER", String.valueOf(user.getId()),
                    "Token revoked on logout", ipAddress);
        }
        return MessageResponse.builder()
                .success(true)
                .message("Logged out successfully.")
                .build();
    }

    @Transactional
    public MessageResponse forgotPassword(ForgotPasswordRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(email).ifPresent(user -> {
            byte[] randomBytes = new byte[32];
            SECURE_RANDOM.nextBytes(randomBytes);
            String rawToken = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

            PasswordResetToken resetToken = PasswordResetToken.builder()
                    .user(user)
                    .tokenHash(HashUtil.sha256(rawToken))
                    .expiresAt(Instant.now().plusSeconds(1800))
                    .used(false)
                    .build();
            resetTokenRepository.save(resetToken);

            // Demo notification without logging secret to plaintext logs
            notificationService.create(
                    user,
                    "Password Reset Requested",
                    "A password reset token has been generated and expires in 30 minutes. If you did not request this, ignore it.",
                    NotificationType.SECURITY
            );
            log.info("Password reset token generated for userId={}", user.getId());
        });

        // Always return generic message to prevent email enumeration
        return MessageResponse.builder()
                .success(true)
                .message("If an account matches that email, a password reset instruction has been issued.")
                .build();
    }

    @Transactional
    public MessageResponse resetPassword(ResetPasswordRequest request) {
        String tokenHash = HashUtil.sha256(request.getToken());
        PasswordResetToken resetToken = resetTokenRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token."));

        if (resetToken.isUsed() || resetToken.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Password reset token has expired or already been used.");
        }

        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        resetToken.setUsed(true);
        resetTokenRepository.save(resetToken);

        notificationService.create(
                user,
                "Password Reset Complete",
                "Your VEYLORA account password has been reset successfully.",
                NotificationType.SECURITY
        );

        return MessageResponse.builder()
                .success(true)
                .message("Password has been reset successfully. You can now log in.")
                .build();
    }

    @Transactional
    public MessageResponse changePassword(User user, ChangePasswordRequest request) {
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect.");
        }
        if (passwordEncoder.matches(request.getNewPassword(), user.getPasswordHash())) {
            throw new BadRequestException("New password must be different from your current password.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        notificationService.create(
                user,
                "Password Changed",
                "Your VEYLORA account password was updated successfully.",
                NotificationType.SECURITY
        );
        return MessageResponse.builder()
                .success(true)
                .message("Password updated successfully.")
                .build();
    }

    @Transactional(readOnly = true)
    public MessageResponse validateFirstTimePin(PinValidateRequest request) {
        String token = HashUtil.sha256(request.getCardNumber());
        VirtualCard card = virtualCardRepository.findByCardToken(token)
                .orElseThrow(() -> new BadRequestException("INVALID_CARD", "Card number could not be verified."));

        String docHash = HashUtil.sha256(request.getIdentityDocumentId());
        if (!docHash.equals(card.getApplication().getDocumentNumberHash())) {
            throw new BadRequestException("INVALID_DOCUMENT", "Identity document ID does not match.");
        }
        if (card.getTempPinHash() == null || !passwordEncoder.matches(request.getFirstTimePin(), card.getTempPinHash())) {
            throw new BadRequestException("INVALID_TEMP_PIN", "Temporary first-time PIN is invalid.");
        }

        return MessageResponse.builder()
                .success(true)
                .message("Credentials validated. Proceed to set your new 4-digit PIN.")
                .build();
    }

    @Transactional
    public MessageResponse setupPin(PinSetupRequest request) {
        if (!request.getNewPin().equals(request.getConfirmNewPin())) {
            throw new BadRequestException("PIN_MISMATCH", "New PIN and confirmation do not match.");
        }
        virtualCardService.verifyAndSetPin(
                request.getCardNumber(),
                request.getFirstTimePin(),
                request.getIdentityDocumentId(),
                request.getNewPin()
        );
        return MessageResponse.builder()
                .success(true)
                .message("Your card is ready.")
                .build();
    }
}
