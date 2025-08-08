package com.primacy.reynolddemo1.controller;

import com.primacy.reynolddemo1.security.CustomUserDetailsService;
import com.primacy.reynolddemo1.service.GeneralManagerService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST controller for General Manager specific operations.
 * Provides comprehensive API endpoints for GM dashboard functionality.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@RestController
@RequestMapping("/api/gm")
@PreAuthorize("hasAuthority('GENERAL_MANAGER')")
@Slf4j
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080"})
public class GeneralManagerController {

    private final GeneralManagerService generalManagerService;

    public GeneralManagerController(GeneralManagerService generalManagerService) {
        this.generalManagerService = generalManagerService;
    }

    /**
     * Get comprehensive dashboard statistics.
     * 
     * @param authentication the authentication object
     * @return dashboard statistics
     */
    @GetMapping("/dashboard/statistics")
    public ResponseEntity<Map<String, Object>> getDashboardStatistics(Authentication authentication) {
        log.info("GM dashboard statistics requested by user: {}", authentication.getName());
        
        Map<String, Object> statistics = generalManagerService.getDashboardStatistics();
        
        log.debug("Returning dashboard statistics with {} metrics", statistics.size());
        return ResponseEntity.ok(statistics);
    }

    /**
     * Get system performance metrics.
     * 
     * @param authentication the authentication object
     * @return performance metrics
     */
    @GetMapping("/performance/metrics")
    public ResponseEntity<Map<String, Object>> getPerformanceMetrics(Authentication authentication) {
        log.info("Performance metrics requested by user: {}", authentication.getName());
        
        Map<String, Object> metrics = generalManagerService.getPerformanceMetrics();
        
        return ResponseEntity.ok(metrics);
    }

    /**
     * Get resource utilization and forecasting data.
     * 
     * @param authentication the authentication object
     * @return resource metrics
     */
    @GetMapping("/resources/metrics")
    public ResponseEntity<Map<String, Object>> getResourceMetrics(Authentication authentication) {
        log.info("Resource metrics requested by user: {}", authentication.getName());
        
        Map<String, Object> metrics = generalManagerService.getResourceMetrics();
        
        return ResponseEntity.ok(metrics);
    }

    /**
     * Get critical alerts and notifications.
     * 
     * @param authentication the authentication object
     * @return critical alerts
     */
    @GetMapping("/alerts/critical")
    public ResponseEntity<List<Map<String, Object>>> getCriticalAlerts(Authentication authentication) {
        log.info("Critical alerts requested by user: {}", authentication.getName());
        
        List<Map<String, Object>> alerts = generalManagerService.getCriticalAlerts();
        
        log.debug("Returning {} critical alerts", alerts.size());
        return ResponseEntity.ok(alerts);
    }

    /**
     * Get current user context and permissions.
     * 
     * @param authentication the authentication object
     * @return user context
     */
    @GetMapping("/user/context")
    public ResponseEntity<Map<String, Object>> getUserContext(Authentication authentication) {
        log.debug("User context requested by: {}", authentication.getName());
        
        CustomUserDetailsService.CustomUserPrincipal userPrincipal = 
            (CustomUserDetailsService.CustomUserPrincipal) authentication.getPrincipal();
        
        Map<String, Object> context = Map.of(
            "username", userPrincipal.getUsername(),
            "fullName", userPrincipal.getFullName(),
            "role", userPrincipal.getRole(),
            "district", userPrincipal.getDistrict(),
            "permissions", userPrincipal.getAuthorities().stream()
                .map(auth -> auth.getAuthority())
                .toList()
        );
        
        return ResponseEntity.ok(context);
    }

    /**
     * Health check endpoint for GM services.
     * 
     * @return health status
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> health = Map.of(
            "status", "UP",
            "service", "General Manager API",
            "timestamp", java.time.LocalDateTime.now().toString()
        );
        
        return ResponseEntity.ok(health);
    }
}