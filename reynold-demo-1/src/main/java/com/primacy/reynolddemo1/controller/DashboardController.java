package com.primacy.reynolddemo1.controller;

import com.primacy.reynolddemo1.entity.User;
import com.primacy.reynolddemo1.security.CustomUserDetailsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * Main dashboard controller for server-rendered pages.
 * Handles routing to role-specific dashboards.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Controller
@RequestMapping("/dashboard")
@Slf4j
public class DashboardController {

    /**
     * GM dashboard page.
     * 
     * @param authentication the authentication object
     * @param model the model for template rendering
     * @return template name
     */
    @GetMapping("/gm")
    public String gmDashboard(Authentication authentication, Model model) {
        CustomUserDetailsService.CustomUserPrincipal userPrincipal = 
            (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        
        // Verify user has GM role
        if (!userPrincipal.hasRole(User.UserRole.GENERAL_MANAGER)) {
            log.warn("Non-GM user {} attempted to access GM dashboard", userPrincipal.getUsername());
            return "redirect:/access-denied?reason=insufficient_privileges";
        }
        
        log.info("GM dashboard accessed by user: {} ({})", 
                userPrincipal.getUsername(), userPrincipal.getFullName());
        
        // Add user context to model
        model.addAttribute("user", userPrincipal.getUser());
        model.addAttribute("userContext", userPrincipal);
        model.addAttribute("pageTitle", "General Manager Dashboard");
        model.addAttribute("breadcrumb", "Dashboard > General Manager");
        
        return "dashboard/gm-dashboard";
    }

    /**
     * Main dashboard redirect based on user role.
     * 
     * @param authentication the authentication object
     * @return redirect URL
     */
    @GetMapping("/")
    public String dashboard(Authentication authentication) {
        CustomUserDetailsService.CustomUserPrincipal userPrincipal = 
            (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        
        User.UserRole role = userPrincipal.getRole();
        
        return switch (role) {
            case GENERAL_MANAGER -> "redirect:/dashboard/gm";
            default -> "redirect:/access-denied?reason=role_not_supported";
        };
    }

    /**
     * Dashboard home page (fallback).
     * 
     * @param authentication the authentication object
     * @param model the model for template rendering
     * @return template name
     */
    @GetMapping("/home")
    public String dashboardHome(Authentication authentication, Model model) {
        CustomUserDetailsService.CustomUserPrincipal userPrincipal = 
            (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        
        model.addAttribute("user", userPrincipal.getUser());
        model.addAttribute("userContext", userPrincipal);
        model.addAttribute("pageTitle", "Dashboard Home");
        
        return "dashboard/home";
    }
}