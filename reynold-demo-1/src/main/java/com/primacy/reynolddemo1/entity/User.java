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

/**
 * User entity representing all system users with role-based access.
 * Supports multiple authentication methods and multi-tenant operations.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Entity
@Table(name = "users", indexes = {
    @Index(name = "idx_user_email_role", columnList = "email, role"),
    @Index(name = "idx_user_username", columnList = "username"),
    @Index(name = "idx_user_district", columnList = "district")
})
@Data
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class User extends BaseEntity {

    /**
     * User role enumeration.
     */
    public enum UserRole {
        GENERAL_MANAGER("general_manager"),
        ADMINISTRATOR("administrator"),
        IMPLEMENTOR("implementor"),
        CARE_TEAM_MEMBER("care_team_member"),
        CLIENT("client"),
        FAMILY_MEMBER("family_member"),
        HR("hr"),
        FINANCE("finance");

        private final String value;

        UserRole(String value) {
            this.value = value;
        }

        public String getValue() {
            return value;
        }
    }

    /**
     * User status enumeration.
     */
    public enum UserStatus {
        ACTIVE, INACTIVE, SUSPENDED
    }

    /**
     * Authentication method enumeration.
     */
    public enum AuthMethod {
        REPLIT, PASSWORD
    }

    @Column(name = "email", nullable = false)
    private String email;

    @Column(name = "username", unique = true)
    private String username;

    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "profile_image_url")
    private String profileImageUrl;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    @JdbcType(VarcharJdbcType.class)
    private UserRole role = UserRole.CLIENT;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @JdbcType(VarcharJdbcType.class)
    private UserStatus status = UserStatus.ACTIVE;

    @Column(name = "phone_number")
    private String phoneNumber;

    @Column(name = "address", columnDefinition = "TEXT")
    private String address;

    @Column(name = "district")
    private String district;

    @Column(name = "language")
    private String language = "en";

    @Enumerated(EnumType.STRING)
    @Column(name = "auth_method", nullable = false)
    @JdbcType(VarcharJdbcType.class)
    private AuthMethod authMethod = AuthMethod.REPLIT;

    @Column(name = "last_login")
    private LocalDateTime lastLogin;

    @Column(name = "granted_by")
    private String grantedBy;

    @Column(name = "replit_user_id")
    private String replitUserId = "";

    // Relationships
    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Client client;

    @OneToMany(mappedBy = "administrator", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Referral> referralsAsAdmin;

    @OneToMany(mappedBy = "implementor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Referral> referralsAsImplementor;

    @OneToMany(mappedBy = "implementor", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<CarePlan> carePlans;

    /**
     * Get user's full name.
     * 
     * @return full name combining first and last name
     */
    public String getFullName() {
        if (firstName == null && lastName == null) {
            return username;
        }
        if (firstName == null) {
            return lastName;
        }
        if (lastName == null) {
            return firstName;
        }
        return firstName + " " + lastName;
    }

    /**
     * Check if user has specific role.
     * 
     * @param role the role to check
     * @return true if user has the specified role
     */
    public boolean hasRole(UserRole role) {
        return this.role == role;
    }

    /**
     * Check if user is active.
     * 
     * @return true if user status is active
     */
    public boolean isActive() {
        return status == UserStatus.ACTIVE;
    }
}