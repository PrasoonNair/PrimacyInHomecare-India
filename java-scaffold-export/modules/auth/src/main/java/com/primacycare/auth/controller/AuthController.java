package com.primacycare.auth.controller;

import com.primacycare.auth.dto.*;
import com.primacycare.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Authentication Controller - Mirrors Express routes exactly
 * Original path mapping: /api/auth/*
 */
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Authentication and authorization endpoints")
public class AuthController {

    private final AuthService authService;

    /**
     * Login endpoint - matches Express: POST /api/auth/login
     * Supports role-based authentication (general_manager, administrator, etc.)
     */
    @PostMapping("/login")
    @Operation(summary = "User login with role-based authentication")
    public ResponseEntity<LoginResponseDto> login(
            @Valid @RequestBody LoginRequestDto request,
            HttpServletRequest httpRequest) {
        
        String ipAddress = httpRequest.getRemoteAddr();
        String userAgent = httpRequest.getHeader("User-Agent");
        
        LoginResponseDto response = authService.authenticate(
            request.getUsername(),
            request.getPassword(),
            request.getRole(),
            ipAddress,
            userAgent
        );
        
        return ResponseEntity.ok(response);
    }

    /**
     * Logout endpoint - matches Express: POST /api/auth/logout
     */
    @PostMapping("/logout")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "User logout")
    public ResponseEntity<Map<String, String>> logout(HttpServletRequest request) {
        authService.logout(request.getHeader("Authorization"));
        return ResponseEntity.ok(Map.of("message", "Logged out successfully"));
    }

    /**
     * Get current user - matches Express: GET /api/auth/user
     */
    @GetMapping("/user")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get current authenticated user details")
    public ResponseEntity<UserDto> getCurrentUser() {
        UserDto user = authService.getCurrentUser();
        return ResponseEntity.ok(user);
    }

    /**
     * Check authentication status - matches Express: GET /api/auth/check
     */
    @GetMapping("/check")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Check authentication status")
    public ResponseEntity<Map<String, Object>> checkAuth() {
        return ResponseEntity.ok(Map.of(
            "authenticated", true,
            "timestamp", System.currentTimeMillis()
        ));
    }

    /**
     * Refresh token - matches Express: POST /api/auth/refresh
     */
    @PostMapping("/refresh")
    @Operation(summary = "Refresh authentication token")
    public ResponseEntity<TokenResponseDto> refreshToken(
            @Valid @RequestBody RefreshTokenRequestDto request) {
        
        TokenResponseDto response = authService.refreshToken(request.getRefreshToken());
        return ResponseEntity.ok(response);
    }

    /**
     * Initialize authentication (seed credentials) - matches Express: POST /api/auth/initialize
     */
    @PostMapping("/initialize")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Initialize authentication system with seed data")
    public ResponseEntity<Map<String, Object>> initializeAuth() {
        Map<String, Object> result = authService.initializeCredentials();
        return ResponseEntity.ok(result);
    }

    /**
     * Request password reset - matches Express: POST /api/auth/password-reset
     */
    @PostMapping("/password-reset")
    @Operation(summary = "Request password reset token")
    public ResponseEntity<Map<String, String>> requestPasswordReset(
            @Valid @RequestBody PasswordResetRequestDto request) {
        
        authService.requestPasswordReset(request.getEmail());
        return ResponseEntity.ok(Map.of(
            "message", "Password reset instructions sent to email"
        ));
    }

    /**
     * Reset password with token - matches Express: POST /api/auth/password-reset/confirm
     */
    @PostMapping("/password-reset/confirm")
    @Operation(summary = "Reset password using token")
    public ResponseEntity<Map<String, String>> resetPassword(
            @Valid @RequestBody PasswordResetConfirmDto request) {
        
        authService.resetPassword(request.getToken(), request.getNewPassword());
        return ResponseEntity.ok(Map.of(
            "message", "Password reset successfully"
        ));
    }

    /**
     * Change password for authenticated user - matches Express: POST /api/auth/change-password
     */
    @PostMapping("/change-password")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Change password for authenticated user")
    public ResponseEntity<Map<String, String>> changePassword(
            @Valid @RequestBody ChangePasswordDto request) {
        
        authService.changePassword(
            request.getCurrentPassword(),
            request.getNewPassword()
        );
        
        return ResponseEntity.ok(Map.of(
            "message", "Password changed successfully"
        ));
    }

    /**
     * Get audit logs - matches Express: GET /api/auth/audit-logs
     */
    @GetMapping("/audit-logs")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'GENERAL_MANAGER', 'ADMINISTRATOR')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get authentication audit logs")
    public ResponseEntity<AuditLogPageDto> getAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String username,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) Boolean success) {
        
        AuditLogPageDto logs = authService.getAuditLogs(page, size, username, role, success);
        return ResponseEntity.ok(logs);
    }

    /**
     * Validate token - matches Express: POST /api/auth/validate
     */
    @PostMapping("/validate")
    @Operation(summary = "Validate authentication token")
    public ResponseEntity<Map<String, Object>> validateToken(
            @RequestHeader("Authorization") String token) {
        
        boolean valid = authService.validateToken(token);
        return ResponseEntity.ok(Map.of(
            "valid", valid,
            "timestamp", System.currentTimeMillis()
        ));
    }

    /**
     * Get session info - matches Express: GET /api/auth/session
     */
    @GetMapping("/session")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Get current session information")
    public ResponseEntity<SessionInfoDto> getSessionInfo() {
        SessionInfoDto session = authService.getSessionInfo();
        return ResponseEntity.ok(session);
    }

    /**
     * Impersonate user (admin only) - matches Express: POST /api/auth/impersonate
     */
    @PostMapping("/impersonate")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Impersonate another user (super admin only)")
    public ResponseEntity<LoginResponseDto> impersonateUser(
            @Valid @RequestBody ImpersonateRequestDto request) {
        
        LoginResponseDto response = authService.impersonateUser(request.getUserId());
        return ResponseEntity.ok(response);
    }

    /**
     * Stop impersonation - matches Express: POST /api/auth/stop-impersonation
     */
    @PostMapping("/stop-impersonation")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Stop user impersonation and return to original session")
    public ResponseEntity<Map<String, String>> stopImpersonation() {
        authService.stopImpersonation();
        return ResponseEntity.ok(Map.of(
            "message", "Impersonation stopped successfully"
        ));
    }
}