package com.veylora.dto.auth;

import com.veylora.validation.ValidationPatterns;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

public class PasswordRequests {

    @Data
    public static class ForgotPasswordRequest {
        @NotBlank(message = "Email is required.")
        @Email(message = "Enter a valid email address.")
        private String email;
    }

    @Data
    public static class ResetPasswordRequest {
        @NotBlank(message = "Reset token is required.")
        private String token;

        @NotBlank(message = "New password is required.")
        @Pattern(
                regexp = ValidationPatterns.PASSWORD_REGEX,
                message = "Password must be 8+ characters with uppercase, lowercase, number, and special character."
        )
        private String newPassword;
    }

    @Data
    public static class ChangePasswordRequest {
        @NotBlank(message = "Current password is required.")
        private String currentPassword;

        @NotBlank(message = "New password is required.")
        @Pattern(
                regexp = ValidationPatterns.PASSWORD_REGEX,
                message = "Password must be 8+ characters with uppercase, lowercase, number, and special character."
        )
        private String newPassword;
    }
}
