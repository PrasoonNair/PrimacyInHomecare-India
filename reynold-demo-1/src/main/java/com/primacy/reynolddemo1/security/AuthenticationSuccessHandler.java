package com.primacy.reynolddemo1.security;

import com.primacy.reynolddemo1.entity.User;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

/**
 * Custom authentication success handler for role-based redirection.
 * Redirects users to appropriate dashboards based on their roles.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Component
@Slf4j
public class AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    /**
     * Handle successful authentication and redirect based on user role.
     * 
     * @param request the HttpServletRequest
     * @param response the HttpServletResponse
     * @param authentication the Authentication object
     * @throws IOException if redirect fails
     * @throws ServletException if handling fails
     */
    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, 
                                      HttpServletResponse response,
                                      Authentication authentication) 
            throws IOException, ServletException {
        
        CustomUserDetailsService.CustomUserPrincipal userPrincipal = 
            (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        
        User.UserRole role = userPrincipal.getRole();
        String redirectUrl = determineRedirectUrl(role);
        
        log.info("User {} with role {} logged in successfully, redirecting to {}", 
                userPrincipal.getUsername(), role, redirectUrl);
        
        // Clear any previous authentication attributes
        clearAuthenticationAttributes(request);
        
        // Redirect to appropriate dashboard
        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
    }

    /**
     * Determine redirect URL based on user role.
     * For Reynold Demo 1, only GM role is supported.
     * 
     * @param role the user role
     * @return redirect URL
     */
    private String determineRedirectUrl(User.UserRole role) {
        return switch (role) {
            case GENERAL_MANAGER -> "/dashboard/gm";
            case ADMINISTRATOR -> "/access-denied?reason=role_not_supported";
            case IMPLEMENTOR -> "/access-denied?reason=role_not_supported";
            case CARE_TEAM_MEMBER -> "/access-denied?reason=role_not_supported";
            case CLIENT -> "/access-denied?reason=role_not_supported";
            case FAMILY_MEMBER -> "/access-denied?reason=role_not_supported";
            case HR -> "/access-denied?reason=role_not_supported";
            case FINANCE -> "/access-denied?reason=role_not_supported";
        };
    }
}