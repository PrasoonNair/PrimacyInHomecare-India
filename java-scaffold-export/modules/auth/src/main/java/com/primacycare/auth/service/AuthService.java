package com.primacycare.auth.service;

import com.primacycare.auth.dto.*;
import org.springframework.transaction.annotation.Transactional;
import java.util.Map;
import java.util.UUID;

/**
 * Authentication Service Interface
 * Handles all authentication and authorization operations
 */
public interface AuthService {

    /**
     * Authenticate user with credentials
     * @param username Username
     * @param password Password
     * @param role User role
     * @param ipAddress Client IP address
     * @param userAgent Client user agent
     * @return Login response with tokens
     */
    @Transactional
    LoginResponseDto authenticate(String username, String password, String role, 
                                 String ipAddress, String userAgent);

    /**
     * Logout user and invalidate session
     * @param token Bearer token
     */
    @Transactional
    void logout(String token);

    /**
     * Get current authenticated user
     * @return User DTO
     */
    UserDto getCurrentUser();

    /**
     * Refresh authentication token
     * @param refreshToken Refresh token
     * @return New token response
     */
    @Transactional
    TokenResponseDto refreshToken(String refreshToken);

    /**
     * Initialize authentication system with seed data
     * @return Initialization results
     */
    @Transactional
    Map<String, Object> initializeCredentials();

    /**
     * Request password reset
     * @param email User email
     */
    @Transactional
    void requestPasswordReset(String email);

    /**
     * Reset password with token
     * @param token Reset token
     * @param newPassword New password
     */
    @Transactional
    void resetPassword(String token, String newPassword);

    /**
     * Change password for authenticated user
     * @param currentPassword Current password
     * @param newPassword New password
     */
    @Transactional
    void changePassword(String currentPassword, String newPassword);

    /**
     * Get authentication audit logs
     * @param page Page number
     * @param size Page size
     * @param username Filter by username
     * @param role Filter by role
     * @param success Filter by success status
     * @return Paginated audit logs
     */
    AuditLogPageDto getAuditLogs(int page, int size, String username, 
                                String role, Boolean success);

    /**
     * Validate authentication token
     * @param token Bearer token
     * @return Validation result
     */
    boolean validateToken(String token);

    /**
     * Get current session information
     * @return Session info
     */
    SessionInfoDto getSessionInfo();

    /**
     * Impersonate another user (super admin only)
     * @param userId Target user ID
     * @return Login response for impersonated user
     */
    @Transactional
    LoginResponseDto impersonateUser(UUID userId);

    /**
     * Stop user impersonation
     */
    @Transactional
    void stopImpersonation();
}