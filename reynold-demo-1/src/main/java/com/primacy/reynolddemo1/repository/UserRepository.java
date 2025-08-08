package com.primacy.reynolddemo1.repository;

import com.primacy.reynolddemo1.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository interface for User entity operations.
 * Provides comprehensive user management and querying capabilities.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    /**
     * Find user by username and status.
     * 
     * @param username the username
     * @param status the user status
     * @return Optional User
     */
    Optional<User> findByUsernameAndStatus(String username, User.UserStatus status);

    /**
     * Find user by username.
     * 
     * @param username the username
     * @return Optional User
     */
    Optional<User> findByUsername(String username);

    /**
     * Find users by email.
     * 
     * @param email the email address
     * @return List of Users (multiple roles per email supported)
     */
    List<User> findByEmail(String email);

    /**
     * Find users by role.
     * 
     * @param role the user role
     * @return List of Users
     */
    List<User> findByRole(User.UserRole role);

    /**
     * Find users by role and status.
     * 
     * @param role the user role
     * @param status the user status
     * @return List of Users
     */
    List<User> findByRoleAndStatus(User.UserRole role, User.UserStatus status);

    /**
     * Find users by district.
     * 
     * @param district the district name
     * @return List of Users
     */
    List<User> findByDistrict(String district);

    /**
     * Find users by district and role.
     * 
     * @param district the district name
     * @param role the user role
     * @return List of Users
     */
    List<User> findByDistrictAndRole(String district, User.UserRole role);

    /**
     * Find active users by role.
     * 
     * @param role the user role
     * @return List of active Users
     */
    @Query("SELECT u FROM User u WHERE u.role = :role AND u.status = 'ACTIVE'")
    List<User> findActiveUsersByRole(@Param("role") User.UserRole role);

    /**
     * Find General Managers.
     * 
     * @return List of GM Users
     */
    @Query("SELECT u FROM User u WHERE u.role = 'GENERAL_MANAGER' AND u.status = 'ACTIVE'")
    List<User> findActiveGeneralManagers();

    /**
     * Find users with pagination by role.
     * 
     * @param role the user role
     * @param pageable pagination information
     * @return Page of Users
     */
    Page<User> findByRole(User.UserRole role, Pageable pageable);

    /**
     * Count users by role.
     * 
     * @param role the user role
     * @return count of users
     */
    long countByRole(User.UserRole role);

    /**
     * Count active users by role.
     * 
     * @param role the user role
     * @return count of active users
     */
    @Query("SELECT COUNT(u) FROM User u WHERE u.role = :role AND u.status = 'ACTIVE'")
    long countActiveUsersByRole(@Param("role") User.UserRole role);

    /**
     * Check if username exists.
     * 
     * @param username the username
     * @return true if exists
     */
    boolean existsByUsername(String username);

    /**
     * Check if email and role combination exists.
     * 
     * @param email the email
     * @param role the role
     * @return true if exists
     */
    boolean existsByEmailAndRole(String email, User.UserRole role);

    /**
     * Find users by full text search.
     * 
     * @param searchTerm the search term
     * @param pageable pagination information
     * @return Page of matching Users
     */
    @Query("SELECT u FROM User u WHERE " +
           "LOWER(u.firstName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(u.lastName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(u.username) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<User> findBySearchTerm(@Param("searchTerm") String searchTerm, Pageable pageable);

    /**
     * Find users created in the last N days.
     * 
     * @param days number of days
     * @return List of recently created Users
     */
    @Query("SELECT u FROM User u WHERE u.createdAt >= CURRENT_TIMESTAMP - :days DAY")
    List<User> findUsersCreatedInLastDays(@Param("days") int days);

    /**
     * Count users by status.
     * 
     * @param status the user status
     * @return count of users with the specified status
     */
    long countByStatus(User.UserStatus status);
}