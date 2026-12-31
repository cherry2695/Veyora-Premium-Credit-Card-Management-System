package com.veylora.controller;

import com.veylora.dto.user.UserDtos.UpdateUserProfileRequest;
import com.veylora.dto.user.UserProfileResponse;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "Logged-in user profile management")
public class UserController {

    private final UserService userService;
    private final SecurityContextHelper securityHelper;

    @GetMapping("/me")
    @Operation(summary = "Get logged-in user profile")
    public ResponseEntity<UserProfileResponse> getProfile() {
        return ResponseEntity.ok(userService.getProfile(securityHelper.getCurrentUserId()));
    }

    @PutMapping("/me")
    @Operation(summary = "Update logged-in user profile")
    public ResponseEntity<UserProfileResponse> updateProfile(@Valid @RequestBody UpdateUserProfileRequest request) {
        return ResponseEntity.ok(userService.updateProfile(securityHelper.getCurrentUserId(), request));
    }
}
