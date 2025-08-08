package com.primacy.reynolddemo1.controller;

import com.primacy.reynolddemo1.model.notification.NotificationMessage;
import com.primacy.reynolddemo1.model.notification.NotificationSeverity;
import com.primacy.reynolddemo1.model.notification.NotificationType;
import com.primacy.reynolddemo1.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.Map;

/**
 * Controller for handling WebSocket notifications and real-time messaging.
 *
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Controller
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080"})
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * Handle client connection and send welcome message.
     *
     * @param principal authenticated user
     * @return welcome notification
     */
    @MessageMapping("/connect")
    @SendToUser("/queue/notifications")
    public NotificationMessage handleConnect(final Principal principal) {
        String username = principal != null ? principal.getName() : "anonymous";
        log.info("WebSocket connection established for user: {}", username);
        
        return NotificationMessage.builder()
                .type(NotificationType.SYSTEM_UPDATE)
                .severity(NotificationSeverity.INFO)
                .title("Connected")
                .message("Real-time notifications enabled")
                .source("WEBSOCKET_SERVER")
                .build();
    }

    /**
     * Handle notification acknowledgment from client.
     *
     * @param notificationId notification ID to acknowledge
     * @param principal authenticated user
     */
    @MessageMapping("/ack")
    public void handleAcknowledgment(@Payload final String notificationId,
                                   final Principal principal) {
        String username = principal != null ? principal.getName() : "anonymous";
        log.info("Notification {} acknowledged by user: {}", notificationId, username);
        
        // Here you could update notification status in database
        // or perform any other acknowledgment logic
    }

    /**
     * Handle user status updates (online/offline).
     *
     * @param status user status
     * @param principal authenticated user
     */
    @MessageMapping("/status")
    @SendTo("/topic/user-status")
    public Map<String, Object> handleUserStatus(@Payload final String status,
                                               final Principal principal) {
        String username = principal != null ? principal.getName() : "anonymous";
        log.info("User {} status updated to: {}", username, status);
        
        Map<String, Object> statusUpdate = new HashMap<>();
        statusUpdate.put("username", username);
        statusUpdate.put("status", status);
        statusUpdate.put("timestamp", System.currentTimeMillis());
        
        return statusUpdate;
    }

    /**
     * REST endpoint to send test notification.
     *
     * @param type notification type
     * @param severity notification severity
     * @param title notification title
     * @param message notification message
     * @param targetRole target role
     * @return response status
     */
    @PostMapping("/api/notifications/test")
    @PreAuthorize("hasRole('GENERAL_MANAGER')")
    public ResponseEntity<Map<String, String>> sendTestNotification(
            @RequestParam final String type,
            @RequestParam final String severity,
            @RequestParam final String title,
            @RequestParam final String message,
            @RequestParam(required = false) final String targetRole) {
        
        try {
            NotificationType notificationType = NotificationType.valueOf(type.toUpperCase());
            NotificationSeverity notificationSeverity = NotificationSeverity.valueOf(severity.toUpperCase());
            
            if (targetRole != null && !targetRole.isEmpty()) {
                notificationService.broadcastToRole(notificationType, notificationSeverity,
                        title, message, targetRole, "TEST_SYSTEM");
            } else {
                notificationService.broadcastSystemWide(notificationType, notificationSeverity,
                        title, message, "TEST_SYSTEM");
            }
            
            Map<String, String> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Test notification sent successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (final Exception e) {
            log.error("Error sending test notification", e);
            
            Map<String, String> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", "Failed to send test notification: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * REST endpoint to get notification types.
     *
     * @return available notification types
     */
    @GetMapping("/api/notifications/types")
    public ResponseEntity<NotificationType[]> getNotificationTypes() {
        return ResponseEntity.ok(NotificationType.values());
    }

    /**
     * REST endpoint to get notification severities.
     *
     * @return available notification severities
     */
    @GetMapping("/api/notifications/severities")
    public ResponseEntity<NotificationSeverity[]> getNotificationSeverities() {
        return ResponseEntity.ok(NotificationSeverity.values());
    }

    /**
     * REST endpoint to trigger emergency alert (GM only).
     *
     * @param title alert title
     * @param message alert message
     * @param clientId related client ID
     * @return response status
     */
    @PostMapping("/api/notifications/emergency")
    @PreAuthorize("hasRole('GENERAL_MANAGER')")
    public ResponseEntity<Map<String, String>> triggerEmergencyAlert(
            @RequestParam final String title,
            @RequestParam final String message,
            @RequestParam(required = false) final String clientId) {
        
        try {
            Map<String, Object> metadata = new HashMap<>();
            if (clientId != null) {
                metadata.put("clientId", clientId);
            }
            metadata.put("triggeredBy", "MANUAL");
            
            notificationService.sendEmergencyAlert(title, message, "EMERGENCY_SYSTEM", metadata);
            
            Map<String, String> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Emergency alert triggered successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (final Exception e) {
            log.error("Error triggering emergency alert", e);
            
            Map<String, String> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", "Failed to trigger emergency alert: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }

    /**
     * REST endpoint to send workflow notification.
     *
     * @param workflowType workflow type
     * @param status workflow status
     * @param targetRole target role
     * @return response status
     */
    @PostMapping("/api/notifications/workflow")
    @PreAuthorize("hasRole('GENERAL_MANAGER') or hasRole('ADMINISTRATOR')")
    public ResponseEntity<Map<String, String>> sendWorkflowNotification(
            @RequestParam final String workflowType,
            @RequestParam final String status,
            @RequestParam final String targetRole) {
        
        try {
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("workflowType", workflowType);
            metadata.put("status", status);
            
            notificationService.sendWorkflowUpdate(workflowType, status, targetRole, metadata);
            
            Map<String, String> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Workflow notification sent successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (final Exception e) {
            log.error("Error sending workflow notification", e);
            
            Map<String, String> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", "Failed to send workflow notification: " + e.getMessage());
            
            return ResponseEntity.badRequest().body(response);
        }
    }
}