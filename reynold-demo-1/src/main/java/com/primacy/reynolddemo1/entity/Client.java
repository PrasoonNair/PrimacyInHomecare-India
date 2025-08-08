package com.primacy.reynolddemo1.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.JdbcType;
import org.hibernate.type.descriptor.jdbc.VarcharJdbcType;

import java.util.List;
import java.util.UUID;

/**
 * Client entity representing care recipients with extended information.
 * Contains medical history, care needs, and risk assessments.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Entity
@Table(name = "clients", indexes = {
    @Index(name = "idx_client_user_id", columnList = "user_id"),
    @Index(name = "idx_client_risk_level", columnList = "risk_level")
})
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class Client extends BaseEntity {

    /**
     * Risk level enumeration for care assessment.
     */
    public enum RiskLevel {
        LOW("low"),
        MEDIUM("medium"),
        HIGH("high"),
        CRITICAL("critical");

        private final String value;

        RiskLevel(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(name = "age")
    private Integer age;

    @Column(name = "medical_conditions", columnDefinition = "TEXT")
    private String medicalConditions;

    @Column(name = "emergency_contact")
    private String emergencyContact;

    @Column(name = "emergency_contact_phone")
    private String emergencyContactPhone;

    @Column(name = "care_needs", columnDefinition = "TEXT")
    private String careNeeds;

    @Enumerated(EnumType.STRING)
    @Column(name = "risk_level")
    @JdbcType(VarcharJdbcType.class)
    private RiskLevel riskLevel = RiskLevel.LOW;

    // Relationships
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", insertable = false, updatable = false)
    private User user;

    @OneToMany(mappedBy = "client", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Referral> referrals;

    @OneToMany(mappedBy = "client", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<CarePlan> carePlans;

    @OneToMany(mappedBy = "client", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Visit> visits;

    @OneToMany(mappedBy = "client", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<EmotionEntry> emotionEntries;

    /**
     * Get client's display name.
     * 
     * @return user's full name if available, otherwise username
     */
    public String getDisplayName() {
        if (user != null) {
            return user.getFullName();
        }
        return "Client";
    }

    /**
     * Check if client is high risk.
     * 
     * @return true if risk level is high or critical
     */
    public boolean isHighRisk() {
        return riskLevel == RiskLevel.HIGH || riskLevel == RiskLevel.CRITICAL;
    }

    /**
     * Get formatted age display.
     * 
     * @return formatted age string
     */
    public String getFormattedAge() {
        if (age == null) {
            return "Unknown";
        }
        return age + " years";
    }
}