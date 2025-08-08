package com.primacy.reynolddemo1.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;

import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Care team assignment entity representing staff assignments to care plans.
 * Tracks role assignments, dates, and active status.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Entity
@Table(name = "care_team_assignments", indexes = {
    @Index(name = "idx_assignment_care_plan_id", columnList = "care_plan_id"),
    @Index(name = "idx_assignment_caregiver_id", columnList = "caregiver_id"),
    @Index(name = "idx_assignment_active", columnList = "is_active"),
    @Index(name = "idx_assignment_role", columnList = "role")
})
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class CareTeamAssignment extends BaseEntity {

    /**
     * Care team role enumeration.
     */
    public enum CareTeamRole {
        PRIMARY("primary"),
        BACKUP("backup"),
        SPECIALIST("specialist");

        private final String value;

        CareTeamRole(String value) {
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

    @Enumerated(EnumType.STRING)
    @Column(name = "role")
    private CareTeamRole role;

    @Column(name = "assigned_date")
    private LocalDateTime assignedDate = LocalDateTime.now();

    @Column(name = "is_active")
    private Boolean isActive = true;

    // Relationships
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "care_plan_id", insertable = false, updatable = false)
    private CarePlan carePlan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "caregiver_id", insertable = false, updatable = false)
    private User caregiver;

    /**
     * Check if assignment is currently active.
     * 
     * @return true if assignment is active
     */
    public boolean isCurrentlyActive() {
        return Boolean.TRUE.equals(isActive);
    }

    /**
     * Check if this is primary caregiver assignment.
     * 
     * @return true if role is primary
     */
    public boolean isPrimaryCaregiver() {
        return role == CareTeamRole.PRIMARY;
    }

    /**
     * Get role display name.
     * 
     * @return formatted role name
     */
    public String getRoleDisplay() {
        if (role == null) {
            return "Unspecified";
        }
        return role.getValue().substring(0, 1).toUpperCase() + 
               role.getValue().substring(1);
    }

    /**
     * Calculate days since assignment.
     * 
     * @return number of days since assigned
     */
    public long getDaysSinceAssigned() {
        if (assignedDate == null) {
            return 0;
        }
        return java.time.temporal.ChronoUnit.DAYS.between(
            assignedDate.toLocalDate(),
            LocalDateTime.now().toLocalDate()
        );
    }
}