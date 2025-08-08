package com.primacy.reynolddemo1.controller;

import com.primacy.reynolddemo1.entity.User;
import com.primacy.reynolddemo1.repository.UserRepository;
import com.primacy.reynolddemo1.security.CustomUserDetailsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * REST controller for user management operations.
 * GM-only access for user administration.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasAuthority('GENERAL_MANAGER')")
@Slf4j
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080"})
public class UserController {

    private final UserRepository userRepository;

    public UserController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Get all users with pagination.
     * 
     * @param page page number (default: 0)
     * @param size page size (default: 20)
     * @param sortBy sort field (default: createdAt)
     * @param sortDir sort direction (default: desc)
     * @param authentication the authentication object
     * @return paginated user list
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllUsers(
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size,
            @RequestParam(value = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir,
            Authentication authentication) {
        
        log.info("User list requested by GM: {}", authentication.getName());
        
        Sort.Direction direction = sortDir.equalsIgnoreCase("desc") ? 
            Sort.Direction.DESC : Sort.Direction.ASC;
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        Page<User> userPage = userRepository.findAll(pageable);
        
        Map<String, Object> response = Map.of(
            "users", userPage.getContent(),
            "currentPage", userPage.getNumber(),
            "totalItems", userPage.getTotalElements(),
            "totalPages", userPage.getTotalPages(),
            "hasNext", userPage.hasNext(),
            "hasPrevious", userPage.hasPrevious()
        );
        
        log.debug("Returning {} users (page {} of {})", 
                userPage.getContent().size(), page + 1, userPage.getTotalPages());
        
        return ResponseEntity.ok(response);
    }

    /**
     * Get user by ID.
     * 
     * @param userId the user ID
     * @param authentication the authentication object
     * @return user details
     */
    @GetMapping("/{userId}")
    public ResponseEntity<User> getUserById(@PathVariable UUID userId, Authentication authentication) {
        log.info("User details requested for ID: {} by GM: {}", userId, authentication.getName());
        
        Optional<User> user = userRepository.findById(userId);
        
        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        } else {
            log.warn("User not found with ID: {}", userId);
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Search users by term.
     * 
     * @param searchTerm search term
     * @param page page number (default: 0)
     * @param size page size (default: 20)
     * @param authentication the authentication object
     * @return search results
     */
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchUsers(
            @RequestParam("term") String searchTerm,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size,
            Authentication authentication) {
        
        log.info("User search for term '{}' by GM: {}", searchTerm, authentication.getName());
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "firstName"));
        Page<User> userPage = userRepository.findBySearchTerm(searchTerm, pageable);
        
        Map<String, Object> response = Map.of(
            "users", userPage.getContent(),
            "searchTerm", searchTerm,
            "currentPage", userPage.getNumber(),
            "totalItems", userPage.getTotalElements(),
            "totalPages", userPage.getTotalPages(),
            "hasNext", userPage.hasNext(),
            "hasPrevious", userPage.hasPrevious()
        );
        
        log.debug("Search returned {} users for term '{}'", userPage.getContent().size(), searchTerm);
        
        return ResponseEntity.ok(response);
    }

    /**
     * Get users by role.
     * 
     * @param role user role
     * @param authentication the authentication object
     * @return users with specified role
     */
    @GetMapping("/by-role/{role}")
    public ResponseEntity<List<User>> getUsersByRole(
            @PathVariable String role, 
            Authentication authentication) {
        
        log.info("Users by role '{}' requested by GM: {}", role, authentication.getName());
        
        try {
            User.UserRole userRole = User.UserRole.valueOf(role.toUpperCase());
            List<User> users = userRepository.findByRole(userRole);
            
            log.debug("Found {} users with role '{}'", users.size(), role);
            return ResponseEntity.ok(users);
        } catch (IllegalArgumentException e) {
            log.warn("Invalid role requested: {}", role);
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Get user statistics.
     * 
     * @param authentication the authentication object
     * @return user statistics
     */
    @GetMapping("/statistics")
    public ResponseEntity<Map<String, Object>> getUserStatistics(Authentication authentication) {
        log.info("User statistics requested by GM: {}", authentication.getName());
        
        Map<String, Object> stats = Map.of(
            "totalUsers", userRepository.count(),
            "activeUsers", userRepository.countByStatus(User.UserStatus.ACTIVE),
            "inactiveUsers", userRepository.countByStatus(User.UserStatus.INACTIVE),
            "suspendedUsers", userRepository.countByStatus(User.UserStatus.SUSPENDED),
            "usersByRole", getUserCountByRole(),
            "recentUsers", userRepository.findUsersCreatedInLastDays(30).size()
        );
        
        return ResponseEntity.ok(stats);
    }

    /**
     * Get current authenticated user info.
     * 
     * @param authentication the authentication object
     * @return current user info
     */
    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(Authentication authentication) {
        CustomUserDetailsService.CustomUserPrincipal userPrincipal = 
            (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        
        Map<String, Object> userInfo = Map.of(
            "id", userPrincipal.getUser().getId(),
            "username", userPrincipal.getUsername(),
            "fullName", userPrincipal.getFullName(),
            "email", userPrincipal.getUser().getEmail(),
            "role", userPrincipal.getRole(),
            "district", userPrincipal.getDistrict(),
            "status", userPrincipal.getUser().getStatus(),
            "lastLogin", userPrincipal.getUser().getLastLogin()
        );
        
        return ResponseEntity.ok(userInfo);
    }

    // Helper methods
    
    private Map<String, Long> getUserCountByRole() {
        Map<String, Long> roleCounts = new java.util.HashMap<>();
        for (User.UserRole role : User.UserRole.values()) {
            roleCounts.put(role.name(), userRepository.countByRole(role));
        }
        return roleCounts;
    }
}