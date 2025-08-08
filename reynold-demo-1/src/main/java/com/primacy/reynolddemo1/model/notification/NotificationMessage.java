package com.primacy.reynolddemo1.model.notification;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Base notification message model for WebSocket communications.
 * Used for real-time updates across the healthcare management system.
 *
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationMessage {

    /**
     * Unique identifier for the notification.
     */
    private String id;

    /**
     * Type of notification.
     */
    private NotificationType type;

    /**
     * Notification severity level.
     */
    private NotificationSeverity severity;

    /**
     * Title of the notification.
     */
    private String title;

    /**
     * Detailed message content.
     */
    private String message;

    /**
     * Target user ID (null for broadcast messages).
     */
    private String targetUserId;

    /**
     * Target role (null for user-specific messages).
     */
    private String targetRole;

    /**
     * Source module or service that generated the notification.
     */
    private String source;

    /**
     * Additional metadata or payload.
     */
    private Map<String, Object> metadata;

    /**
     * Timestamp when the notification was created.
     */
    @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime timestamp;

    /**
     * Whether the notification requires acknowledgment.
     */
    private boolean requiresAck;

    /**
     * Auto-dismiss timeout in seconds (0 for persistent).
     */
    private int dismissAfterSeconds;

    /**
     * Action URL or endpoint for interactive notifications.
     */
    private String actionUrl;

    /**
     * Action label for interactive notifications.
     */
    private String actionLabel;
}