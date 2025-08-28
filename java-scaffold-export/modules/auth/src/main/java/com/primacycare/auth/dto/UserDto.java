package com.primacycare.auth.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * User DTO - Represents authenticated user information
 * Generated from OpenAPI specification
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "User information")
public class UserDto {

    @Schema(description = "User ID", example = "550e8400-e29b-41d4-a716-446655440000")
    @JsonProperty("id")
    private UUID id;

    @NotBlank
    @Size(min = 3, max = 50)
    @Schema(description = "Username", example = "admin", required = true)
    @JsonProperty("username")
    private String username;

    @Email(message = "Invalid email format")
    @Schema(description = "Email address", example = "admin@primacykeralahealthcare.in")
    @JsonProperty("email")
    private String email;

    @Size(max = 100)
    @Schema(description = "First name", example = "Super")
    @JsonProperty("firstName")
    private String firstName;

    @Size(max = 100)
    @Schema(description = "Last name", example = "Admin")
    @JsonProperty("lastName")
    private String lastName;

    @Schema(description = "Profile image URL")
    @JsonProperty("profileImageUrl")
    private String profileImageUrl;

    @NotNull
    @Schema(description = "User role", required = true)
    @JsonProperty("role")
    private String role;

    @Schema(description = "User status", example = "active")
    @JsonProperty("status")
    private UserStatus status;

    @Pattern(regexp = "^\\+?[1-9]\\d{1,14}$", message = "Invalid phone number")
    @Schema(description = "Phone number", example = "+919876543210")
    @JsonProperty("phoneNumber")
    private String phoneNumber;

    @Schema(description = "Address")
    @JsonProperty("address")
    private String address;

    @Schema(description = "District", example = "Thiruvananthapuram")
    @JsonProperty("district")
    private String district;

    @Pattern(regexp = "^(en|hi|ml)$", message = "Language must be en, hi, or ml")
    @Schema(description = "Preferred language", example = "en")
    @JsonProperty("language")
    private String language;

    @Schema(description = "Authentication method", example = "password")
    @JsonProperty("authMethod")
    private String authMethod;

    @Schema(description = "Last login timestamp")
    @JsonProperty("lastLogin")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime lastLogin;

    @Schema(description = "Account creation timestamp")
    @JsonProperty("createdAt")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;

    @Schema(description = "Last update timestamp")
    @JsonProperty("updatedAt")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime updatedAt;

    /**
     * User status enum
     */
    public enum UserStatus {
        @JsonProperty("active")
        ACTIVE,
        
        @JsonProperty("inactive")
        INACTIVE,
        
        @JsonProperty("suspended")
        SUSPENDED
    }
}