package com.primacy.reynolddemo1.repository;

import com.primacy.reynolddemo1.entity.Referral;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Repository interface for Referral entity operations.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Repository
public interface ReferralRepository extends JpaRepository<Referral, UUID> {

    /**
     * Find referrals by status.
     * 
     * @param status the referral status
     * @return List of Referrals
     */
    List<Referral> findByStatus(Referral.ReferralStatus status);

    /**
     * Find referrals by priority.
     * 
     * @param priority the referral priority
     * @return List of Referrals
     */
    List<Referral> findByPriority(Referral.ReferralPriority priority);

    /**
     * Find active referrals.
     * 
     * @return List of active Referrals
     */
    @Query("SELECT r FROM Referral r WHERE r.status NOT IN ('COMPLETED', 'CANCELLED')")
    List<Referral> findActiveReferrals();

    /**
     * Find high priority referrals.
     * 
     * @return List of high priority Referrals
     */
    @Query("SELECT r FROM Referral r WHERE r.priority IN ('URGENT', 'CRITICAL')")
    List<Referral> findHighPriorityReferrals();

    /**
     * Count referrals by status.
     * 
     * @param status the referral status
     * @return count of referrals
     */
    long countByStatus(Referral.ReferralStatus status);

    /**
     * Find referrals assigned to administrator.
     * 
     * @param administratorId the administrator ID
     * @return List of Referrals
     */
    List<Referral> findByAdministratorId(UUID administratorId);

    /**
     * Find referrals assigned to implementor.
     * 
     * @param implementorId the implementor ID
     * @return List of Referrals
     */
    List<Referral> findByImplementorId(UUID implementorId);

    /**
     * Find referrals created in date range.
     * 
     * @param startDate start date
     * @param endDate end date
     * @return List of Referrals
     */
    @Query("SELECT r FROM Referral r WHERE r.createdAt BETWEEN :startDate AND :endDate")
    List<Referral> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate, 
                                         @Param("endDate") LocalDateTime endDate);

    /**
     * Find overdue referrals (no progress for specified days).
     * 
     * @param days number of days
     * @return List of overdue Referrals
     */
    @Query("SELECT r FROM Referral r WHERE r.status NOT IN ('COMPLETED', 'CANCELLED') " +
           "AND r.createdAt < :cutoffDate AND r.assignedDate IS NULL")
    List<Referral> findOverdueReferrals(@Param("cutoffDate") LocalDateTime cutoffDate);

    /**
     * Get referral statistics by status.
     * 
     * @return List of status counts
     */
    @Query("SELECT r.status, COUNT(r) FROM Referral r GROUP BY r.status")
    List<Object[]> getReferralStatusStatistics();
}