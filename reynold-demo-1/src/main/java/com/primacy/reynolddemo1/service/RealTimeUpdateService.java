package com.primacy.reynolddemo1.service;

import com.primacy.reynolddemo1.model.notification.NotificationSeverity;
import com.primacy.reynolddemo1.model.notification.NotificationType;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

/**
 * Service for integrating real-time updates with business operations.
 * Provides methods to trigger notifications based on system events.
 *
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RealTimeUpdateService {

    private final NotificationService notificationService;

    /**
     * Notify when a new user is created.
     *
     * @param username created username
     * @param role user role
     * @param createdBy user who created the account
     */
    public void notifyUserCreated(final String username, final String role, final String createdBy) {
        String title = "New User Created";
        String message = String.format("User %s with role %s has been created by %s", username, role, createdBy);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("username", username);
        metadata.put("role", role);
        metadata.put("createdBy", createdBy);
        
        notificationService.broadcastToRole(NotificationType.USER_CREATED, NotificationSeverity.INFO,
                title, message, "GENERAL_MANAGER", "USER_MANAGEMENT");
        
        log.info("User creation notification sent: {}", username);
    }

    /**
     * Notify when a new client is registered.
     *
     * @param clientName client name
     * @param clientId client ID
     * @param district client district
     * @param registeredBy user who registered the client
     */
    public void notifyClientRegistered(final String clientName, final String clientId,
                                     final String district, final String registeredBy) {
        String title = "New Client Registered";
        String message = String.format("Client %s has been registered in %s district by %s",
                clientName, district, registeredBy);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("clientId", clientId);
        metadata.put("clientName", clientName);
        metadata.put("district", district);
        metadata.put("registeredBy", registeredBy);
        
        // Notify administrators in the same district
        notificationService.broadcastToRole(NotificationType.CLIENT_REGISTERED, NotificationSeverity.INFO,
                title, message, "ADMINISTRATOR", "CLIENT_MANAGEMENT");
        
        log.info("Client registration notification sent: {} in {}", clientName, district);
    }

    /**
     * Notify when a referral is created.
     *
     * @param referralId referral ID
     * @param clientName client name
     * @param urgency referral urgency
     * @param district target district
     */
    public void notifyReferralCreated(final String referralId, final String clientName,
                                    final String urgency, final String district) {
        String title = "New Referral Created";
        String message = String.format("Referral %s for client %s (Priority: %s) requires attention",
                referralId, clientName, urgency);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("referralId", referralId);
        metadata.put("clientName", clientName);
        metadata.put("urgency", urgency);
        metadata.put("district", district);
        
        NotificationSeverity severity = urgency.equalsIgnoreCase("HIGH") ? 
                NotificationSeverity.WARNING : NotificationSeverity.INFO;
        
        // Notify implementors and administrators
        notificationService.broadcastToRole(NotificationType.REFERRAL_CREATED, severity,
                title, message, "IMPLEMENTOR", "REFERRAL_MANAGEMENT");
        notificationService.broadcastToRole(NotificationType.REFERRAL_CREATED, severity,
                title, message, "ADMINISTRATOR", "REFERRAL_MANAGEMENT");
        
        log.info("Referral creation notification sent: {} for {}", referralId, clientName);
    }

    /**
     * Notify when an assessment is overdue.
     *
     * @param assessmentId assessment ID
     * @param clientName client name
     * @param daysPastDue days past due
     * @param assignedTo assigned implementor
     */
    public void notifyAssessmentOverdue(final String assessmentId, final String clientName,
                                      final int daysPastDue, final String assignedTo) {
        String title = "Assessment Overdue";
        String message = String.format("Assessment %s for client %s is %d days overdue (Assigned to: %s)",
                assessmentId, clientName, daysPastDue, assignedTo);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("assessmentId", assessmentId);
        metadata.put("clientName", clientName);
        metadata.put("daysPastDue", daysPastDue);
        metadata.put("assignedTo", assignedTo);
        
        NotificationSeverity severity = daysPastDue > 3 ? 
                NotificationSeverity.ERROR : NotificationSeverity.WARNING;
        
        // Notify the assigned implementor and their manager
        notificationService.sendToUser(NotificationType.ASSESSMENT_OVERDUE, severity,
                title, message, assignedTo, "ASSESSMENT_MONITOR");
        notificationService.broadcastToRole(NotificationType.ASSESSMENT_OVERDUE, severity,
                title, message, "ADMINISTRATOR", "ASSESSMENT_MONITOR");
        
        log.warn("Assessment overdue notification sent: {} - {} days", assessmentId, daysPastDue);
    }

    /**
     * Notify when system performance metrics cross thresholds.
     *
     * @param metricName performance metric name
     * @param currentValue current metric value
     * @param threshold threshold value
     * @param trend performance trend
     */
    public void notifyPerformanceAlert(final String metricName, final double currentValue,
                                     final double threshold, final String trend) {
        String title = "Performance Alert";
        String message = String.format("%s is at %.2f (Threshold: %.2f) - Trend: %s",
                metricName, currentValue, threshold, trend);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("metricName", metricName);
        metadata.put("currentValue", currentValue);
        metadata.put("threshold", threshold);
        metadata.put("trend", trend);
        
        NotificationSeverity severity = currentValue > (threshold * 1.5) ? 
                NotificationSeverity.CRITICAL : NotificationSeverity.WARNING;
        
        notificationService.broadcastToRole(NotificationType.SYSTEM_ALERT, severity,
                title, message, "GENERAL_MANAGER", "PERFORMANCE_MONITOR");
        
        log.warn("Performance alert sent: {} - {}", metricName, currentValue);
    }

    /**
     * Notify when resource capacity is low.
     *
     * @param resourceType type of resource
     * @param currentCapacity current capacity percentage
     * @param district affected district
     */
    public void notifyResourceCapacityAlert(final String resourceType, final double currentCapacity,
                                          final String district) {
        String title = "Resource Capacity Alert";
        String message = String.format("%s capacity in %s district is at %.1f%%",
                resourceType, district, currentCapacity);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("resourceType", resourceType);
        metadata.put("currentCapacity", currentCapacity);
        metadata.put("district", district);
        
        NotificationSeverity severity = currentCapacity < 20 ? 
                NotificationSeverity.CRITICAL : NotificationSeverity.WARNING;
        
        notificationService.broadcastToRole(NotificationType.CAPACITY_ALERT, severity,
                title, message, "GENERAL_MANAGER", "CAPACITY_MONITOR");
        notificationService.broadcastToRole(NotificationType.CAPACITY_ALERT, severity,
                title, message, "ADMINISTRATOR", "CAPACITY_MONITOR");
        
        log.warn("Resource capacity alert sent: {} in {} - {}%", resourceType, district, currentCapacity);
    }

    /**
     * Notify when a visit is missed.
     *
     * @param visitId visit ID
     * @param clientName client name
     * @param careWorker assigned care worker
     * @param scheduledTime scheduled visit time
     */
    public void notifyVisitMissed(final String visitId, final String clientName,
                                final String careWorker, final String scheduledTime) {
        String title = "Visit Missed";
        String message = String.format("Visit %s for client %s was missed (Scheduled: %s, Care Worker: %s)",
                visitId, clientName, scheduledTime, careWorker);
        
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("visitId", visitId);
        metadata.put("clientName", clientName);
        metadata.put("careWorker", careWorker);
        metadata.put("scheduledTime", scheduledTime);
        
        // Notify care worker and administrators
        notificationService.sendToUser(NotificationType.VISIT_MISSED, NotificationSeverity.WARNING,
                title, message, careWorker, "VISIT_MONITOR");
        notificationService.broadcastToRole(NotificationType.VISIT_MISSED, NotificationSeverity.WARNING,
                title, message, "ADMINISTRATOR", "VISIT_MONITOR");
        
        log.warn("Visit missed notification sent: {} for {}", visitId, clientName);
    }
}