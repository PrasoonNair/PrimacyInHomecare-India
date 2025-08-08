package com.primacy.reynolddemo1.model.notification;

/**
 * Enumeration of notification severity levels.
 *
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
public enum NotificationSeverity {
    
    /**
     * Informational notifications - general updates and status changes.
     */
    INFO,
    
    /**
     * Success notifications - positive confirmations and completions.
     */
    SUCCESS,
    
    /**
     * Warning notifications - potential issues requiring attention.
     */
    WARNING,
    
    /**
     * Error notifications - failures and problems that need resolution.
     */
    ERROR,
    
    /**
     * Critical notifications - urgent issues requiring immediate action.
     */
    CRITICAL,
    
    /**
     * Emergency notifications - life-threatening or system-critical situations.
     */
    EMERGENCY
}