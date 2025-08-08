package com.primacy.reynolddemo1.security;

import com.primacy.reynolddemo1.entity.User;
import com.primacy.reynolddemo1.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.Collections;

/**
 * Custom UserDetailsService implementation for loading user-specific data.
 * Integrates with our User entity and supports role-based authentication.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Service
@Slf4j
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Load user by username for authentication.
     * 
     * @param username the username identifying the user
     * @return UserDetails object for authentication
     * @throws UsernameNotFoundException if user not found
     */
    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        log.debug("Loading user by username: {}", username);
        
        User user = userRepository.findByUsernameAndStatus(username, User.UserStatus.ACTIVE)
            .orElseThrow(() -> {
                log.warn("User not found or inactive: {}", username);
                return new UsernameNotFoundException("User not found or inactive: " + username);
            });

        log.debug("User found: {} with role: {}", user.getUsername(), user.getRole());
        
        // Update last login timestamp
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);
        
        return new CustomUserPrincipal(user);
    }

    /**
     * Custom UserDetails implementation wrapping our User entity.
     */
    public static class CustomUserPrincipal implements UserDetails {
        
        private final User user;
        
        public CustomUserPrincipal(User user) {
            this.user = user;
        }
        
        @Override
        public Collection<? extends GrantedAuthority> getAuthorities() {
            return Collections.singletonList(
                new SimpleGrantedAuthority(user.getRole().name())
            );
        }
        
        @Override
        public String getPassword() {
            return user.getPasswordHash();
        }
        
        @Override
        public String getUsername() {
            return user.getUsername();
        }
        
        @Override
        public boolean isAccountNonExpired() {
            return true;
        }
        
        @Override
        public boolean isAccountNonLocked() {
            return user.getStatus() != User.UserStatus.SUSPENDED;
        }
        
        @Override
        public boolean isCredentialsNonExpired() {
            return true;
        }
        
        @Override
        public boolean isEnabled() {
            return user.getStatus() == User.UserStatus.ACTIVE;
        }
        
        /**
         * Get the underlying User entity.
         * 
         * @return User entity
         */
        public User getUser() {
            return user;
        }
        
        /**
         * Get user's full name for display.
         * 
         * @return full name
         */
        public String getFullName() {
            return user.getFullName();
        }
        
        /**
         * Get user's role.
         * 
         * @return user role
         */
        public User.UserRole getRole() {
            return user.getRole();
        }
        
        /**
         * Get user's district.
         * 
         * @return district name
         */
        public String getDistrict() {
            return user.getDistrict();
        }
        
        /**
         * Check if user has General Manager role.
         * 
         * @return true if user is GM
         */
        public boolean isGeneralManager() {
            return user.hasRole(User.UserRole.GENERAL_MANAGER);
        }
        
        /**
         * Check if user has specific role.
         * 
         * @param role the role to check
         * @return true if user has the specified role
         */
        public boolean hasRole(User.UserRole role) {
            return user.hasRole(role);
        }
    }
}