package com.primacy.reynolddemo1.model.notification;

/**
 * Enumeration of notification types in the healthcare management system.
 *
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
public enum NotificationType {
    
    // System Notifications
    SYSTEM_ALERT,
    SYSTEM_MAINTENANCE,
    SYSTEM_UPDATE,
    
    // User Management
    USER_LOGIN,
    USER_LOGOUT,
    USER_CREATED,
    USER_UPDATED,
    USER_DEACTIVATED,
    
    // Client Management
    CLIENT_REGISTERED,
    CLIENT_UPDATED,
    CLIENT_EMERGENCY,
    CLIENT_DISCHARGE,
    
    // Referral Management
    REFERRAL_CREATED,
    REFERRAL_ASSIGNED,
    REFERRAL_UPDATED,
    REFERRAL_COMPLETED,
    REFERRAL_OVERDUE,
    
    // Assessment Management
    ASSESSMENT_SCHEDULED,
    ASSESSMENT_COMPLETED,
    ASSESSMENT_OVERDUE,
    ASSESSMENT_UPDATED,
    
    // Care Plan Management
    CARE_PLAN_CREATED,
    CARE_PLAN_UPDATED,
    CARE_PLAN_REVIEWED,
    CARE_PLAN_EXPIRED,
    
    // Visit Management
    VISIT_SCHEDULED,
    VISIT_COMPLETED,
    VISIT_MISSED,
    VISIT_RESCHEDULED,
    VISIT_CANCELLED,
    
    // Staff Management
    STAFF_ASSIGNED,
    STAFF_UNASSIGNED,
    STAFF_AVAILABILITY_CHANGED,
    STAFF_PERFORMANCE_ALERT,
    
    // Quality Assurance
    QA_REVIEW_REQUIRED,
    QA_ISSUE_IDENTIFIED,
    QA_COMPLIANCE_ALERT,
    
    // Operational
    SLA_BREACH,
    CAPACITY_ALERT,
    RESOURCE_SHORTAGE,
    WORKFLOW_UPDATE,
    
    // Financial
    BILLING_ALERT,
    PAYMENT_RECEIVED,
    INVOICE_OVERDUE,
    
    // General
    TASK_ASSIGNED,
    TASK_COMPLETED,
    TASK_OVERDUE,
    REMINDER,
    MESSAGE
}