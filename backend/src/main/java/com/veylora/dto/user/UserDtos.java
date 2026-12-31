package com.veylora.dto.user;

import com.veylora.validation.ValidationPatterns;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public class UserDtos {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateUserProfileRequest {
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
        private String fullName;

        @Pattern(regexp = ValidationPatterns.PHONE_REGEX, message = "Enter a valid phone number.")
        private String phoneNumber;

        @Past(message = "Date of birth must be in the past.")
        private LocalDate dateOfBirth;

        @Size(min = 8, max = 500, message = "Address must be between 8 and 500 characters.")
        private String address;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdminUserResponse {
        private Long id;
        private String fullName;
        private String email;
        private String phoneNumber;
        private LocalDate dateOfBirth;
        private String address;
        private boolean active;
        private List<String> roles;
        private Instant createdAt;
        private Instant updatedAt;
    }
}
