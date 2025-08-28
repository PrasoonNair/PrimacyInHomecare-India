package com.primacycare.auth.service;

import com.primacycare.auth.dto.*;
import com.primacycare.auth.mapper.AuthMapper;
import com.primacycare.users.entity.User;
import com.primacycare.users.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Authentication Service Implementation
 * Contains business logic with TODO markers for domain-specific rules
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final AuthMapper authMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuditService auditService;
    private final EmailService emailService;
    private final SessionManager sessionManager;

    @Override
    @Transactional
    public LoginResponseDto authenticate(String username, String password, String role,
                                        String ipAddress, String userAgent) {
        log.info("Authentication attempt for user: {} with role: {}", username, role);
        
        try {
            // Find user by username and role
            User user = userRepository.findByUsernameAndRole(username, role)
                .orElseThrow(() -> new AuthenticationException("Invalid credentials"));

            // TODO: Business Rule - Implement account lockout after N failed attempts
            // Check if account is locked due to failed attempts
            
            // TODO: Business Rule - Implement password expiry check
            // Check if password has expired (90 days policy)
            
            // Verify password
            if (!passwordEncoder.matches(password, user.getPasswordHash())) {
                // TODO: Business Rule - Increment failed login counter
                auditService.logFailedLogin(username, role, ipAddress, userAgent, "Invalid password");
                throw new AuthenticationException("Invalid credentials");
            }

            // Check user status
            if (user.getStatus() != User.UserStatus.ACTIVE) {
                auditService.logFailedLogin(username, role, ipAddress, userAgent, "Account not active");
                throw new AuthenticationException("Account is not active");
            }

            // TODO: Business Rule - Check shift timing for care team members
            // Care team members should only login during their shift hours
            if (role.equals("care_team_member")) {
                // validateShiftTiming(user);
            }

            // TODO: Business Rule - Validate district-based access
            // Users should only access data from their assigned districts
            
            // Generate tokens
            String accessToken = tokenProvider.generateAccessToken(user);
            String refreshToken = tokenProvider.generateRefreshToken(user);
            
            // Update last login
            user.setLastLogin(LocalDateTime.now());
            userRepository.save(user);
            
            // Create session
            sessionManager.createSession(user, accessToken, refreshToken);
            
            // Log successful login
            auditService.logSuccessfulLogin(username, role, ipAddress, userAgent);
            
            // TODO: Business Rule - Send login notification for sensitive roles
            if (Arrays.asList("super_admin", "general_manager", "finance").contains(role)) {
                // emailService.sendLoginNotification(user);
            }
            
            return authMapper.toLoginResponse(user, accessToken, refreshToken, 3600);
            
        } catch (Exception e) {
            log.error("Authentication failed for user: {}", username, e);
            throw new AuthenticationException("Authentication failed");
        }
    }

    @Override
    @Transactional
    @CacheEvict(value = "user_sessions", key = "#token")
    public void logout(String token) {
        log.info("Logout request for token: {}", token != null ? token.substring(0, 10) + "..." : "null");
        
        // TODO: Business Rule - Log shift end time for care team members
        // If user is care team member, record shift end time
        
        // Invalidate session
        sessionManager.invalidateSession(token);
        
        // TODO: Business Rule - Clear any temporary access grants
        // Clear temporary family member access or impersonation sessions
    }

    @Override
    @Cacheable(value = "current_user", key = "#root.method.name")
    public UserDto getCurrentUser() {
        // Get user from security context
        User currentUser = SecurityContextUtil.getCurrentUser();
        
        // TODO: Business Rule - Filter sensitive data based on role
        // Family members should not see financial information
        // Clients should not see internal notes
        
        return authMapper.toUserDto(currentUser);
    }

    @Override
    @Transactional
    public TokenResponseDto refreshToken(String refreshToken) {
        log.info("Token refresh request");
        
        // Validate refresh token
        if (!tokenProvider.validateRefreshToken(refreshToken)) {
            throw new AuthenticationException("Invalid refresh token");
        }
        
        // Extract user from token
        User user = tokenProvider.getUserFromToken(refreshToken);
        
        // TODO: Business Rule - Check if user still has active employment
        // For staff members, verify employment status
        
        // Generate new access token
        String newAccessToken = tokenProvider.generateAccessToken(user);
        
        // TODO: Business Rule - Rotate refresh token after N uses
        // Security best practice: rotate refresh tokens periodically
        
        return TokenResponseDto.builder()
            .accessToken(newAccessToken)
            .refreshToken(refreshToken)
            .expiresIn(3600)
            .build();
    }

    @Override
    @Transactional
    public Map<String, Object> initializeCredentials() {
        log.info("Initializing authentication credentials");
        
        Map<String, Object> results = new HashMap<>();
        int created = 0;
        int skipped = 0;
        
        // TODO: Business Rule - Define default credentials for each district
        // Each district should have default admin and implementor accounts
        List<String> districts = Arrays.asList(
            "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha",
            "Kottayam", "Idukki", "Ernakulam", "Thrissur", "Palakkad",
            "Malappuram", "Kozhikode", "Wayanad", "Kannur", "Kasaragod"
        );
        
        // Simplified test credentials
        Map<String, String> testCredentials = Map.of(
            "admin", "admin123",
            "administrator", "admin123",
            "implementor", "impl123",
            "caregiver", "care123",
            "client", "client123"
        );
        
        for (Map.Entry<String, String> entry : testCredentials.entrySet()) {
            String username = entry.getKey();
            String password = entry.getValue();
            
            if (userRepository.existsByUsername(username)) {
                log.info("User {} already exists, skipping", username);
                skipped++;
                continue;
            }
            
            // TODO: Business Rule - Set appropriate permissions and districts
            // Based on role, assign default permissions and district access
            
            User user = User.builder()
                .username(username)
                .passwordHash(passwordEncoder.encode(password))
                .email(username + "@primacykeralahealthcare.in")
                .firstName("Test")
                .lastName("User")
                .role(determineRole(username))
                .status(User.UserStatus.ACTIVE)
                .district("Thiruvananthapuram")
                .language("en")
                .authMethod("password")
                .build();
            
            userRepository.save(user);
            created++;
            log.info("Created user: {} with password: {}", username, password);
        }
        
        results.put("created", created);
        results.put("skipped", skipped);
        results.put("message", String.format("Initialized %d users, skipped %d existing", created, skipped));
        
        return results;
    }

    @Override
    @Transactional
    public void requestPasswordReset(String email) {
        log.info("Password reset requested for email: {}", email);
        
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new UserNotFoundException("User not found"));
        
        // TODO: Business Rule - Implement rate limiting for reset requests
        // Prevent abuse by limiting reset requests per user/IP
        
        // Generate reset token
        String resetToken = UUID.randomUUID().toString();
        
        // TODO: Business Rule - Token expiry policy (1 hour for security)
        LocalDateTime expiryTime = LocalDateTime.now().plusHours(1);
        
        // Save token
        passwordResetRepository.save(resetToken, user.getId(), expiryTime);
        
        // TODO: Business Rule - Send SMS for critical roles
        // For admin roles, send SMS in addition to email
        
        // Send reset email
        emailService.sendPasswordResetEmail(user.getEmail(), resetToken);
    }

    @Override
    @Transactional
    public void changePassword(String currentPassword, String newPassword) {
        User currentUser = SecurityContextUtil.getCurrentUser();
        
        // Verify current password
        if (!passwordEncoder.matches(currentPassword, currentUser.getPasswordHash())) {
            throw new AuthenticationException("Current password is incorrect");
        }
        
        // TODO: Business Rule - Password complexity requirements
        // Min 8 chars, 1 uppercase, 1 lowercase, 1 digit, 1 special char
        validatePasswordComplexity(newPassword);
        
        // TODO: Business Rule - Password history check
        // Prevent reuse of last 5 passwords
        
        // Update password
        currentUser.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(currentUser);
        
        // TODO: Business Rule - Invalidate all sessions after password change
        sessionManager.invalidateAllUserSessions(currentUser.getId());
        
        // Send notification
        emailService.sendPasswordChangeNotification(currentUser.getEmail());
    }

    @Override
    @Transactional
    public LoginResponseDto impersonateUser(UUID userId) {
        log.warn("User impersonation requested for user ID: {}", userId);
        
        User currentUser = SecurityContextUtil.getCurrentUser();
        
        // TODO: Business Rule - Only super admins can impersonate
        if (currentUser.getRole() != User.UserRole.SUPER_ADMIN) {
            throw new AccessDeniedException("Insufficient privileges for impersonation");
        }
        
        User targetUser = userRepository.findById(userId)
            .orElseThrow(() -> new UserNotFoundException("Target user not found"));
        
        // TODO: Business Rule - Cannot impersonate other super admins
        if (targetUser.getRole() == User.UserRole.SUPER_ADMIN) {
            throw new AccessDeniedException("Cannot impersonate super admin users");
        }
        
        // TODO: Business Rule - Log impersonation for audit
        auditService.logImpersonation(currentUser.getId(), targetUser.getId());
        
        // Create impersonation session
        String accessToken = tokenProvider.generateImpersonationToken(targetUser, currentUser);
        String refreshToken = tokenProvider.generateRefreshToken(targetUser);
        
        return authMapper.toLoginResponse(targetUser, accessToken, refreshToken, 3600);
    }

    // Helper methods
    private User.UserRole determineRole(String username) {
        return switch (username) {
            case "admin" -> User.UserRole.GENERAL_MANAGER;
            case "administrator" -> User.UserRole.ADMINISTRATOR;
            case "implementor" -> User.UserRole.IMPLEMENTOR;
            case "caregiver" -> User.UserRole.CARE_TEAM_MEMBER;
            case "client" -> User.UserRole.CLIENT;
            default -> User.UserRole.CARE_TEAM_MEMBER;
        };
    }

    private void validatePasswordComplexity(String password) {
        // TODO: Business Rule - Implement INDIA CERT-In password guidelines
        // Requirements: Min 8 chars, complexity rules, no dictionary words
    }
}