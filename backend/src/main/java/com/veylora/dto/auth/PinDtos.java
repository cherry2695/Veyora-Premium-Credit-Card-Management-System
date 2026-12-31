package com.veylora.dto.auth;

import com.veylora.validation.ValidationPatterns;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

public class PinDtos {

    @Data
    public static class PinValidateRequest {
        @NotBlank(message = "Card number is required.")
        @Pattern(regexp = "^\\d{16}$", message = "Card number must be 16 digits.")
        private String cardNumber;

        @NotBlank(message = "First-time PIN is required.")
        @Pattern(regexp = ValidationPatterns.TEMP_PIN_REGEX, message = "First-time PIN must be 4-6 digits.")
        private String firstTimePin;

        @NotBlank(message = "Identity document ID is required.")
        @Size(min = 5, max = 32, message = "Identity document ID must be 5-32 characters.")
        private String identityDocumentId;
    }

    @Data
    public static class PinSetupRequest {
        @NotBlank(message = "Card number is required.")
        @Pattern(regexp = "^\\d{16}$", message = "Card number must be 16 digits.")
        private String cardNumber;

        @NotBlank(message = "First-time PIN is required.")
        @Pattern(regexp = ValidationPatterns.TEMP_PIN_REGEX, message = "First-time PIN must be 4-6 digits.")
        private String firstTimePin;

        @NotBlank(message = "Identity document ID is required.")
        @Size(min = 5, max = 32, message = "Identity document ID must be 5-32 characters.")
        private String identityDocumentId;

        @NotBlank(message = "New PIN is required.")
        @Pattern(regexp = ValidationPatterns.PIN_4_REGEX, message = "New PIN must be 4 digits.")
        private String newPin;

        @NotBlank(message = "Confirm new PIN is required.")
        @Pattern(regexp = ValidationPatterns.PIN_4_REGEX, message = "Confirm PIN must be 4 digits.")
        private String confirmNewPin;
    }
}
