package com.primacycare.auth.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.Instant;

/**
 * Login Response DTO
 * Generated from OpenAPI specification
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Successful login response with tokens and user info")
public class LoginResponseDto {

    @Schema(description = "Success indicator", example = "true")
    @JsonProperty("success")
    private boolean success;

    @Schema(description = "Authenticated user information")
    @JsonProperty("user")
    private UserDto user;

    @NotBlank
    @Schema(description = "JWT access token", example = "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...")
    @JsonProperty("token")
    private String token;

    @NotBlank
    @Schema(description = "Refresh token for token renewal", example = "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...")
    @JsonProperty("refreshToken")
    private String refreshToken;

    @Min(0)
    @Schema(description = "Token expiration time in seconds", example = "3600")
    @JsonProperty("expiresIn")
    private Integer expiresIn;

    @Schema(description = "Token expiration timestamp")
    @JsonProperty("expiresAt")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", timezone = "UTC")
    private Instant expiresAt;

    @Schema(description = "Login message", example = "Login successful")
    @JsonProperty("message")
    private String message;
}