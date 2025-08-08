package com.primacy.reynolddemo1.service;

import com.primacy.reynolddemo1.model.notification.NotificationMessage;
import com.primacy.reynolddemo1.model.notification.NotificationSeverity;
import com.primacy.reynolddemo1.model.notification.NotificationType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * Service for managing real-time notifications via WebSocket.
 * Handles broadcasting and targeted messaging for healthcare operations.
 *
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    /**
     * Broadcast notification to all connected users of a specific role.
     *
     * @param type notification type
     * @param severity notification severity
     * @param title notification title
     * @param message notification message
     * @param targetRole target role (GM, ADMIN, etc.)
     * @param source source system or module
     */
    public void broadcastToRole(final NotificationType type, final NotificationSeverity severity,
                               final String title, final String message, final String targetRole,
                               final String source) {
        NotificationMessage notification = createNotification(type, severity, title, message,
                null, targetRole, source, null);
        
        String destination = "/topic/role/" + targetRole.toLowerCase();
        messagingTemplate.convertAndSend(destination, notification);
        
        log.info("Broadcast notification to role {}: {}", targetRole, title);
    }

    /**
     * Send notification to a specific user.
     *
     * @param type notification type
     * @param severity notification severity
     * @param title notification title
     * @param message notification message
     * @param targetUserId target user ID
     * @param source source system or module
     */
    public void sendToUser(final NotificationType type, final NotificationSeverity severity,
                          final String title, final String message, final String targetUserId,
                          final String source) {
        NotificationMessage notification = createNotification(type, severity, title, message,
                targetUserId, null, source, null);
        
        String destination = "/user/" + targetUserId + "/queue/notifications";
        messagingTemplate.convertAndSend(destination, notification);
        
        log.info("Sent notification to user {}: {}", targetUserId, title);
    }

    /**
     * Send notification with metadata to a specific user.
     *
     * @param type notification type
     * @param severity notification severity
     * @param title notification title
     * @param message notification message
     * @param targetUserId target user ID
     * @param source source system or module
     * @param metadata additional data
     */
    public void sendToUserWithMetadata(final NotificationType type, final NotificationSeverity severity,
                                      final String title, final String message, final String targetUserId,
                                      final String source, final Map<String, Object> metadata) {
        NotificationMessage notification = createNotification(type, severity, title, message,
                targetUserId, null, source, metadata);
        
        String destination = "/user/" + targetUserId + "/queue/notifications";
        messagingTemplate.convertAndSend(destination, notification);
        
        log.info("Sent notification with metadata to user {}: {}", targetUserId, title);
    }

    /**
     * Broadcast system-wide notification to all connected users.
     *
     * @param type notification type
     * @param severity notification severity
     * @param title notification title
     * @param message notification message
     * @param source source system or module
     */
    public void broadcastSystemWide(final NotificationType type, final NotificationSeverity severity,
                                   final String title, final String message, final String source) {
        NotificationMessage notification = createNotification(type, severity, title, message,
                null, null, source, null);
        
        messagingTemplate.convertAndSend("/topic/system", notification);
        
        log.info("Broadcast system-wide notification: {}", title);
    }

    /**
     * Send emergency alert to all General Managers.
     *
     * @param title alert title
     * @param message alert message
     * @param source source system or module
     * @param metadata additional emergency data
     */
    public void sendEmergencyAlert(final String title, final String message, final String source,
                                  final Map<String, Object> metadata) {
        NotificationMessage notification = createNotification(
                NotificationType.CLIENT_EMERGENCY,
                NotificationSeverity.EMERGENCY,
                title, message, null, "GENERAL_MANAGER", source, metadata);
        
        notification.setRequiresAck(true);
        notification.setActionUrl("/emergency/details");
        notification.setActionLabel("View Details");
        
        messagingTemplate.convertAndSend("/topic/role/general_manager", notification);
        messagingTemplate.convertAndSend("/topic/emergency", notification);
        
        log.warn("Emergency alert sent: {}", title);
    }

    /**
     * Send SLA breach notification.
     *
     * @param title breach title
     * @param message breach details
     * @param targetRole affected role
     * @param metadata breach data
     */
    public void sendSLABreach(final String title, final String message, final String targetRole,
                             final Map<String, Object> metadata) {
        NotificationMessage notification = createNotification(
                NotificationType.SLA_BREACH,
                NotificationSeverity.WARNING,
                title, message, null, targetRole, "SLA_MONITOR", metadata);
        
        notification.setRequiresAck(true);
        notification.setActionUrl("/sla/management");
        notification.setActionLabel("Review SLA");
        
        String destination = "/topic/role/" + targetRole.toLowerCase();
        messagingTemplate.convertAndSend(destination, notification);
        
        log.warn("SLA breach notification sent to {}: {}", targetRole, title);
    }

    /**
     * Send workflow update notification.
     *
     * @param workflowType type of workflow
     * @param status workflow status
     * @param targetRole target role
     * @param metadata workflow data
     */
    public void sendWorkflowUpdate(final String workflowType, final String status, final String targetRole,
                                  final Map<String, Object> metadata) {
        String title = String.format("%s Workflow %s", workflowType, status);
        String message = String.format("Workflow %s has been %s", workflowType, status.toLowerCase());
        
        NotificationMessage notification = createNotification(
                NotificationType.WORKFLOW_UPDATE,
                NotificationSeverity.INFO,
                title, message, null, targetRole, "WORKFLOW_ENGINE", metadata);
        
        String destination = "/topic/role/" + targetRole.toLowerCase();
        messagingTemplate.convertAndSend(destination, notification);
        
        log.info("Workflow update sent to {}: {} - {}", targetRole, workflowType, status);
    }

    /**
     * Create a notification message with standard fields.
     */
    private NotificationMessage createNotification(final NotificationType type, final NotificationSeverity severity,
                                                  final String title, final String message,
                                                  final String targetUserId, final String targetRole,
                                                  final String source, final Map<String, Object> metadata) {
        return NotificationMessage.builder()
                .id(UUID.randomUUID().toString())
                .type(type)
                .severity(severity)
                .title(title)
                .message(message)
                .targetUserId(targetUserId)
                .targetRole(targetRole)
                .source(source)
                .metadata(metadata)
                .timestamp(LocalDateTime.now())
                .requiresAck(false)
                .dismissAfterSeconds(severity == NotificationSeverity.CRITICAL ? 0 : 30)
                .build();
    }
}