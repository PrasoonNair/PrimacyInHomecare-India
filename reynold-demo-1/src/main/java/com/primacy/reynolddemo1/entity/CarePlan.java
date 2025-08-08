package com.primacy.reynolddemo1.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Care plan entity representing individualized care planning and management.
 * Contains structured care plan data, goals, and interventions.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Entity
@Table(name = "care_plans", indexes = {
    @Index(name = "idx_care_plan_client_id", columnList = "client_id"),
    @Index(name = "idx_care_plan_implementor_id", columnList = "implementor_id"),
    @Index(name = "idx_care_plan_active", columnList = "is_active"),
    @Index(name = "idx_care_plan_dates", columnList = "start_date, end_date")
})
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class CarePlan extends BaseEntity {

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "referral_id")
    private UUID referralId;

    @Column(name = "implementor_id", nullable = false)
    private UUID implementorId;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "plan_details", columnDefinition = "jsonb")
    private Map<String, Object> planDetails;

    @Column(name = "goals", columnDefinition = "TEXT")
    private String goals;

    @Column(name = "interventions", columnDefinition = "TEXT")
    private String interventions;

    @Column(name = "start_date")
    private LocalDateTime startDate;

    @Column(name = "end_date")
    private LocalDateTime endDate;

    @Column(name = "review_date")
    private LocalDateTime reviewDate;

    @Column(name = "is_active")
    private Boolean isActive = true;

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", insertable = false, updatable = false)
    private Client client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "referral_id", insertable = false, updatable = false)
    private Referral referral;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "implementor_id", insertable = false, updatable = false)
    private User implementor;

    @OneToMany(mappedBy = "carePlan", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Visit> visits;

    @OneToMany(mappedBy = "carePlan", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<CareTeamAssignment> assignments;

    /**
     * Check if care plan is currently active.
     * 
     * @return true if plan is active and within date range
     */
    public boolean isCurrentlyActive() {
        if (!Boolean.TRUE.equals(isActive)) {
            return false;
        }
        LocalDateTime now = LocalDateTime.now();
        if (startDate != null && startDate.isAfter(now)) {
            return false;
        }
        if (endDate != null && endDate.isBefore(now)) {
            return false;
        }
        return true;
    }

    /**
     * Check if review is due.
     * 
     * @return true if review date has passed
     */
    public boolean isReviewDue() {
        if (reviewDate == null) {
            return false;
        }
        return reviewDate.isBefore(LocalDateTime.now());
    }

    /**
     * Get plan duration in days.
     * 
     * @return number of days between start and end date
     */
    public long getDurationDays() {
        if (startDate == null || endDate == null) {
            return 0;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(
            startDate.toLocalDate(),
            endDate.toLocalDate()
        );
    }

    /**
     * Get days remaining until end date.
     * 
     * @return number of days remaining, negative if expired
     */
    public long getDaysRemaining() {
        if (endDate == null) {
            return Long.MAX_VALUE;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(
            LocalDateTime.now().toLocalDate(),
            endDate.toLocalDate()
        );
    }
}