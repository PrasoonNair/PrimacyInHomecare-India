package com.primacy.reynolddemo1.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.JdbcType;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.descriptor.jdbc.VarcharJdbcType;
import org.hibernate.type.SqlTypes;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * Visit entity representing scheduled and completed care visits.
 * Tracks visit scheduling, check-in/out times, tasks, and documentation.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Entity
@Table(name = "visits", indexes = {
    @Index(name = "idx_visit_care_plan_id", columnList = "care_plan_id"),
    @Index(name = "idx_visit_caregiver_id", columnList = "caregiver_id"),
    @Index(name = "idx_visit_client_id", columnList = "client_id"),
    @Index(name = "idx_visit_status", columnList = "status"),
    @Index(name = "idx_visit_scheduled_date", columnList = "scheduled_date")
})
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class Visit extends BaseEntity {

    /**
     * Visit status enumeration.
     */
    public enum VisitStatus {
        SCHEDULED("scheduled"),
        IN_PROGRESS("in_progress"),
        COMPLETED("completed"),
        MISSED("missed"),
        CANCELLED("cancelled");

        private final String value;

        VisitStatus(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    @Column(name = "care_plan_id", nullable = false)
    private UUID carePlanId;

    @Column(name = "caregiver_id", nullable = false)
    private UUID caregiverId;

    @Column(name = "client_id", nullable = false)
    private UUID clientId;

    @Column(name = "scheduled_date", nullable = false)
    private LocalDateTime scheduledDate;

    @Column(name = "check_in_time")
    private LocalDateTime checkInTime;

    @Column(name = "check_out_time")
    private LocalDateTime checkOutTime;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @JdbcType(VarcharJdbcType.class)
    private VisitStatus status = VisitStatus.SCHEDULED;

    @Column(name = "location")
    private String location;

    @Column(name = "gps_coordinates")
    private String gpsCoordinates;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "tasks", columnDefinition = "jsonb")
    private Map<String, Object> tasks;

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;

    @Column(name = "duration")
    private Integer duration; // in minutes

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "care_plan_id", insertable = false, updatable = false)
    private CarePlan carePlan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "caregiver_id", insertable = false, updatable = false)
    private User caregiver;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", insertable = false, updatable = false)
    private Client client;

    /**
     * Check if visit is completed.
     * 
     * @return true if status is completed
     */
    public boolean isCompleted() {
        return status == VisitStatus.COMPLETED;
    }

    /**
     * Check if visit is in progress.
     * 
     * @return true if status is in progress
     */
    public boolean isInProgress() {
        return status == VisitStatus.IN_PROGRESS;
    }

    /**
     * Check if visit is overdue.
     * 
     * @return true if scheduled date has passed and visit not completed
     */
    public boolean isOverdue() {
        if (status == VisitStatus.COMPLETED || status == VisitStatus.CANCELLED) {
            return false;
        }
        return scheduledDate.isBefore(LocalDateTime.now());
    }

    /**
     * Calculate actual visit duration.
     * 
     * @return actual duration in minutes, null if not completed
     */
    public Integer getActualDuration() {
        if (checkInTime == null || checkOutTime == null) {
            return null;
        }
        Duration duration = Duration.between(checkInTime, checkOutTime);
        return (int) duration.toMinutes();
    }

    /**
     * Get formatted visit duration.
     * 
     * @return formatted duration string
     */
    public String getFormattedDuration() {
        Integer actualDuration = getActualDuration();
        if (actualDuration != null) {
            int hours = actualDuration / 60;
            int minutes = actualDuration % 60;
            if (hours > 0) {
                return String.format("%dh %dm", hours, minutes);
            } else {
                return String.format("%dm", minutes);
            }
        }
        if (duration != null) {
            int hours = duration / 60;
            int minutes = duration % 60;
            if (hours > 0) {
                return String.format("%dh %dm (scheduled)", hours, minutes);
            } else {
                return String.format("%dm (scheduled)", minutes);
            }
        }
        return "Unknown";
    }

    /**
     * Start the visit by setting check-in time and status.
     */
    public void startVisit() {
        this.checkInTime = LocalDateTime.now();
        this.status = VisitStatus.IN_PROGRESS;
    }

    /**
     * End the visit by setting check-out time and status.
     */
    public void endVisit() {
        this.checkOutTime = LocalDateTime.now();
        this.status = VisitStatus.COMPLETED;
    }
}