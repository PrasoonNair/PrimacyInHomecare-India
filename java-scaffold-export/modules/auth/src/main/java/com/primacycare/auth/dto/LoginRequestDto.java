package com.primacycare.auth.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Login Request DTO - Mirrors Express LoginRequest
 * Generated from OpenAPI specification
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Login request with role-based authentication")
public class LoginRequestDto {

    @NotBlank(message = "Username is required")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    @Pattern(regexp = "^[a-zA-Z0-9_]+$", message = "Username can only contain alphanumeric characters and underscores")
    @Schema(description = "User's username", example = "admin", required = true)
    @JsonProperty("username")
    private String username;

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 100, message = "Password must be between 6 and 100 characters")
    @Schema(description = "User's password", example = "admin123", format = "password", required = true)
    @JsonProperty("password")
    private String password;

    @NotNull(message = "Role is required")
    @Schema(description = "User's role for authentication", required = true)
    @JsonProperty("role")
    private UserRole role;

    /**
     * User roles enum matching Node.js roles exactly
     */
    public enum UserRole {
        @JsonProperty("super_admin")
        SUPER_ADMIN("super_admin"),
        
        @JsonProperty("general_manager")
        GENERAL_MANAGER("general_manager"),
        
        @JsonProperty("administrator")
        ADMINISTRATOR("administrator"),
        
        @JsonProperty("implementor")
        IMPLEMENTOR("implementor"),
        
        @JsonProperty("care_team_member")
        CARE_TEAM_MEMBER("care_team_member"),
        
        @JsonProperty("client")
        CLIENT("client"),
        
        @JsonProperty("family_member")
        FAMILY_MEMBER("family_member"),
        
        @JsonProperty("hr")
        HR("hr"),
        
        @JsonProperty("finance")
        FINANCE("finance");

        private final String value;

        UserRole(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }

        @Override
        public String toString() {
            return value;
        }
    }
}