package com.primacy.reynolddemo1.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.JdbcType;
import org.hibernate.type.descriptor.jdbc.VarcharJdbcType;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Referral entity representing care service referrals.
 * Manages the entire referral lifecycle from creation to completion.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Entity
@Table(name = "referrals", indexes = {
    @Index(name = "idx_referral_client_id", columnList = "client_id"),
    @Index(name = "idx_referral_status", columnList = "status"),
    @Index(name = "idx_referral_priority", columnList = "priority"),
    @Index(name = "idx_referral_admin_id", columnList = "administrator_id")
})
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class Referral extends BaseEntity {

    /**
     * Referral status enumeration.
     */
    public enum ReferralStatus {
        NEW("new"),
        ASSIGNED("assigned"),
        ASSESSMENT_IN_PROGRESS("assessment_in_progress"),
        ASSESSMENT_COMPLETED("assessment_completed"),
        PACKAGE_SELECTION("package_selection"),
        SERVICE_AGREEMENT_CREATED("service_agreement_created"),
        SERVICE_AGREEMENT_SIGNED("service_agreement_signed"),
        CARE_WORKERS_ALLOCATED("care_workers_allocated"),
        SERVICE_ACTIVE("service_active"),
        COMPLETED("completed"),
        CANCELLED("cancelled");

        private final String value;

        ReferralStatus(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    /**
     * Referral priority enumeration.
     */
    public enum ReferralPriority {
        LOW("low"),
        STANDARD("standard"),
        URGENT("urgent"),
        CRITICAL("critical");

        private final String value;

        ReferralPriority(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "administrator_id")
    private UUID administratorId;

    @Column(name = "implementor_id")
    private UUID implementorId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @JdbcType(VarcharJdbcType.class)
    private ReferralStatus status = ReferralStatus.NEW;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false)
    @JdbcType(VarcharJdbcType.class)
    private ReferralPriority priority = ReferralPriority.STANDARD;

    @Column(name = "referral_source")
    private String referralSource;

    @Column(name = "referral_reason", columnDefinition = "TEXT")
    private String referralReason;

    @Column(name = "assessment_date")
    private LocalDateTime assessmentDate;

    @Column(name = "assigned_date")
    private LocalDateTime assignedDate;

    @Column(name = "completed_date")
    private LocalDateTime completedDate;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", insertable = false, updatable = false)
    private Client client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "administrator_id", insertable = false, updatable = false)
    private User administrator;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "implementor_id", insertable = false, updatable = false)
    private User implementor;

    @OneToMany(mappedBy = "referral", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<CarePlan> carePlans;

    /**
     * Check if referral is active.
     * 
     * @return true if status indicates an active referral
     */
    public boolean isActive() {
        return status != ReferralStatus.COMPLETED && status != ReferralStatus.CANCELLED;
    }

    /**
     * Check if referral is high priority.
     * 
     * @return true if priority is urgent or critical
     */
    public boolean isHighPriority() {
        return priority == ReferralPriority.URGENT || priority == ReferralPriority.CRITICAL;
    }

    /**
     * Get status display text.
     * 
     * @return formatted status text
     */
    public String getStatusDisplay() {
        return status.getValue().replace("_", " ").toUpperCase();
    }

    /**
     * Calculate days since referral created.
     * 
     * @return number of days since creation
     */
    public long getDaysSinceCreated() {
        if (getCreatedAt() == null) {
            return 0;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(
            getCreatedAt().toLocalDate(),
            LocalDateTime.now().toLocalDate()
        );
    }
}