package com.primacy.reynolddemo1.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.WebAttributes;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;

/**
 * Authentication controller handling login/logout operations.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Controller
@Slf4j
public class AuthController {

    /**
     * Login page.
     * 
     * @param error optional error parameter
     * @param logout optional logout parameter
     * @param model the model for template rendering
     * @return template name
     */
    @GetMapping("/login")
    public String login(@RequestParam(value = "error", required = false) String error,
                       @RequestParam(value = "logout", required = false) String logout,
                       Model model) {
        
        if (error != null) {
            log.warn("Login attempt failed with error");
            model.addAttribute("error", "Invalid username or password. Please try again.");
        }
        
        if (logout != null) {
            log.info("User logged out successfully");
            model.addAttribute("message", "You have been logged out successfully.");
        }
        
        model.addAttribute("pageTitle", "Login - Reynold Demo 1");
        return "auth/login";
    }

    /**
     * Login error page.
     * 
     * @param request the HTTP request
     * @param model the model for template rendering
     * @return template name
     */
    @GetMapping("/login-error")
    public String loginError(HttpServletRequest request, Model model) {
        HttpSession session = request.getSession(false);
        String errorMessage = "An authentication error occurred.";
        
        if (session != null) {
            AuthenticationException ex = (AuthenticationException) session
                    .getAttribute(WebAttributes.AUTHENTICATION_EXCEPTION);
            if (ex != null) {
                errorMessage = ex.getMessage();
                log.warn("Authentication failed: {}", ex.getMessage());
            }
        }
        
        model.addAttribute("error", errorMessage);
        model.addAttribute("pageTitle", "Login Error - Reynold Demo 1");
        return "auth/login";
    }

    /**
     * Access denied page.
     * 
     * @param reason optional reason parameter
     * @param authentication the authentication object
     * @param model the model for template rendering
     * @return template name
     */
    @GetMapping("/access-denied")
    public String accessDenied(@RequestParam(value = "reason", required = false) String reason,
                              Authentication authentication,
                              Model model) {
        
        String message = "You don't have permission to access this resource.";
        
        if ("role_not_supported".equals(reason)) {
            message = "This application only supports General Manager role access. Your role is not currently supported in Reynold Demo 1.";
        } else if ("insufficient_privileges".equals(reason)) {
            message = "You don't have sufficient privileges to access this resource.";
        }
        
        if (authentication != null) {
            log.warn("Access denied for user: {} with reason: {}", 
                    authentication.getName(), reason);
        } else {
            log.warn("Access denied for unauthenticated user with reason: {}", reason);
        }
        
        model.addAttribute("message", message);
        model.addAttribute("reason", reason);
        model.addAttribute("pageTitle", "Access Denied - Reynold Demo 1");
        return "error/access-denied";
    }

    /**
     * Root path redirect.
     * 
     * @param authentication the authentication object
     * @return redirect URL
     */
    @GetMapping("/")
    public String root(Authentication authentication) {
        if (authentication != null && authentication.isAuthenticated()) {
            return "redirect:/dashboard";
        }
        return "redirect:/login";
    }
}