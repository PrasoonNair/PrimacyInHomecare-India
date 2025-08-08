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
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.primacy.reynolddemo1.entity.User;
import java.time.LocalDateTime;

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
    private final PasswordEncoder passwordEncoder;

    public UserController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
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

    /**
     * Create a new user.
     * 
     * @param userRequest user creation request
     * @param authentication the authentication object
     * @return created user
     */
    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody UserCreateRequest userRequest, Authentication authentication) {
        log.info("Creating new user: {} by GM: {}", userRequest.getUsername(), authentication.getName());
        
        try {
            // Validate username uniqueness
            if (userRepository.existsByUsername(userRequest.getUsername())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Username already exists"));
            }
            
            // Validate email and role combination
            if (userRepository.existsByEmailAndRole(userRequest.getEmail(), userRequest.getRole())) {
                return ResponseEntity.badRequest().body(Map.of("message", "User with this email and role already exists"));
            }
            
            // Create new user
            User newUser = User.builder()
                .firstName(userRequest.getFirstName())
                .lastName(userRequest.getLastName())
                .email(userRequest.getEmail())
                .username(userRequest.getUsername())
                .passwordHash(passwordEncoder.encode(userRequest.getPassword()))
                .role(userRequest.getRole())
                .district(userRequest.getDistrict())
                .phoneNumber(userRequest.getPhoneNumber())
                .address(userRequest.getAddress())
                .language(userRequest.getLanguage() != null ? userRequest.getLanguage() : "en")
                .status(userRequest.getStatus() != null ? userRequest.getStatus() : User.UserStatus.ACTIVE)
                .authMethod(User.AuthMethod.PASSWORD)
                .grantedBy(authentication.getName())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
            
            User savedUser = userRepository.save(newUser);
            log.info("User created successfully: {}", savedUser.getUsername());
            
            return ResponseEntity.status(HttpStatus.CREATED).body(savedUser);
            
        } catch (Exception e) {
            log.error("Error creating user: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("message", "Failed to create user: " + e.getMessage()));
        }
    }

    /**
     * Update an existing user.
     * 
     * @param userId the user ID
     * @param userRequest user update request
     * @param authentication the authentication object
     * @return updated user
     */
    @PutMapping("/{userId}")
    public ResponseEntity<?> updateUser(@PathVariable UUID userId, 
                                       @RequestBody UserUpdateRequest userRequest, 
                                       Authentication authentication) {
        log.info("Updating user: {} by GM: {}", userId, authentication.getName());
        
        try {
            Optional<User> existingUserOpt = userRepository.findById(userId);
            if (existingUserOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            User existingUser = existingUserOpt.get();
            
            // Check if email and role combination is unique (excluding current user)
            if (!existingUser.getEmail().equals(userRequest.getEmail()) || !existingUser.getRole().equals(userRequest.getRole())) {
                if (userRepository.existsByEmailAndRole(userRequest.getEmail(), userRequest.getRole())) {
                    return ResponseEntity.badRequest().body(Map.of("message", "User with this email and role already exists"));
                }
            }
            
            // Update user fields
            existingUser.setFirstName(userRequest.getFirstName());
            existingUser.setLastName(userRequest.getLastName());
            existingUser.setEmail(userRequest.getEmail());
            existingUser.setRole(userRequest.getRole());
            existingUser.setDistrict(userRequest.getDistrict());
            existingUser.setPhoneNumber(userRequest.getPhoneNumber());
            existingUser.setAddress(userRequest.getAddress());
            existingUser.setLanguage(userRequest.getLanguage());
            existingUser.setStatus(userRequest.getStatus());
            existingUser.setUpdatedAt(LocalDateTime.now());
            
            User updatedUser = userRepository.save(existingUser);
            log.info("User updated successfully: {}", updatedUser.getUsername());
            
            return ResponseEntity.ok(updatedUser);
            
        } catch (Exception e) {
            log.error("Error updating user: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("message", "Failed to update user: " + e.getMessage()));
        }
    }

    /**
     * Delete a user.
     * 
     * @param userId the user ID
     * @param authentication the authentication object
     * @return deletion result
     */
    @DeleteMapping("/{userId}")
    public ResponseEntity<?> deleteUser(@PathVariable UUID userId, Authentication authentication) {
        log.info("Deleting user: {} by GM: {}", userId, authentication.getName());
        
        try {
            Optional<User> userOpt = userRepository.findById(userId);
            if (userOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            User user = userOpt.get();
            
            // Prevent deletion of the current user
            CustomUserDetailsService.CustomUserPrincipal currentUser = 
                (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
            if (user.getId().equals(currentUser.getUser().getId())) {
                return ResponseEntity.badRequest().body(Map.of("message", "Cannot delete your own account"));
            }
            
            userRepository.delete(user);
            log.info("User deleted successfully: {}", user.getUsername());
            
            return ResponseEntity.ok(Map.of("message", "User deleted successfully"));
            
        } catch (Exception e) {
            log.error("Error deleting user: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("message", "Failed to delete user: " + e.getMessage()));
        }
    }

    // Helper methods
    
    private Map<String, Long> getUserCountByRole() {
        Map<String, Long> roleCounts = new java.util.HashMap<>();
        for (User.UserRole role : User.UserRole.values()) {
            roleCounts.put(role.name(), userRepository.countByRole(role));
        }
        return roleCounts;
    }

    /**
     * Request DTO for user creation.
     */
    public static class UserCreateRequest {
        private String firstName;
        private String lastName;
        private String email;
        private String username;
        private String password;
        private User.UserRole role;
        private String district;
        private String phoneNumber;
        private String address;
        private String language;
        private User.UserStatus status;

        // Getters and setters
        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }
        
        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }
        
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        
        public User.UserRole getRole() { return role; }
        public void setRole(User.UserRole role) { this.role = role; }
        
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        
        public String getPhoneNumber() { return phoneNumber; }
        public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
        
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        
        public String getLanguage() { return language; }
        public void setLanguage(String language) { this.language = language; }
        
        public User.UserStatus getStatus() { return status; }
        public void setStatus(User.UserStatus status) { this.status = status; }
    }

    /**
     * Request DTO for user updates.
     */
    public static class UserUpdateRequest {
        private String firstName;
        private String lastName;
        private String email;
        private User.UserRole role;
        private String district;
        private String phoneNumber;
        private String address;
        private String language;
        private User.UserStatus status;

        // Getters and setters
        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }
        
        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }
        
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        
        public User.UserRole getRole() { return role; }
        public void setRole(User.UserRole role) { this.role = role; }
        
        public String getDistrict() { return district; }
        public void setDistrict(String district) { this.district = district; }
        
        public String getPhoneNumber() { return phoneNumber; }
        public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
        
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        
        public String getLanguage() { return language; }
        public void setLanguage(String language) { this.language = language; }
        
        public User.UserStatus getStatus() { return status; }
        public void setStatus(User.UserStatus status) { this.status = status; }
    }
}