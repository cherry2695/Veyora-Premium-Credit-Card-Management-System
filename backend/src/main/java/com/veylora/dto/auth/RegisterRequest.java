package com.veylora.dto.auth;

import com.veylora.validation.ValidationPatterns;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {

    @NotBlank(message = "Full name is required.")
    @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
    private String fullName;

    @NotBlank(message = "Email is required.")
    @Email(message = "Enter a valid email address.")
    @Size(max = 160, message = "Email must be at most 160 characters.")
    private String email;

    @NotBlank(message = "Phone number is required.")
    @Pattern(regexp = ValidationPatterns.PHONE_REGEX, message = "Enter a valid phone number.")
    private String phoneNumber;

    @NotBlank(message = "Password is required.")
    @Pattern(
            regexp = ValidationPatterns.PASSWORD_REGEX,
            message = "Password must be 8+ characters with uppercase, lowercase, number, and special character."
    )
    private String password;

    @NotNull(message = "Date of birth is required.")
    @Past(message = "Date of birth must be in the past.")
    private LocalDate dateOfBirth;

    @NotBlank(message = "Address is required.")
    @Size(min = 8, max = 500, message = "Address must be between 8 and 500 characters.")
    private String address;
}
