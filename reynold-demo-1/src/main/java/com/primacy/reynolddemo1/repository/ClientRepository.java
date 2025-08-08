package com.primacy.reynolddemo1.repository;

import com.primacy.reynolddemo1.entity.Client;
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
 * Repository interface for Client entity operations.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Repository
public interface ClientRepository extends JpaRepository<Client, UUID> {

    /**
     * Find client by user ID.
     * 
     * @param userId the user ID
     * @return Optional Client
     */
    Optional<Client> findByUserId(UUID userId);

    /**
     * Find clients by risk level.
     * 
     * @param riskLevel the risk level
     * @return List of Clients
     */
    List<Client> findByRiskLevel(Client.RiskLevel riskLevel);

    /**
     * Find high-risk clients.
     * 
     * @return List of high-risk Clients
     */
    @Query("SELECT c FROM Client c WHERE c.riskLevel IN ('HIGH', 'CRITICAL')")
    List<Client> findHighRiskClients();

    /**
     * Count clients by risk level.
     * 
     * @param riskLevel the risk level
     * @return count of clients
     */
    long countByRiskLevel(Client.RiskLevel riskLevel);

    /**
     * Find clients with active care plans.
     * 
     * @return List of Clients with active care plans
     */
    @Query("SELECT DISTINCT c FROM Client c JOIN c.carePlans cp WHERE cp.isActive = true")
    List<Client> findClientsWithActiveCarePlans();

    /**
     * Search clients by name or medical conditions.
     * 
     * @param searchTerm the search term
     * @param pageable pagination information
     * @return Page of matching Clients
     */
    @Query("SELECT c FROM Client c JOIN c.user u WHERE " +
           "LOWER(u.firstName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(u.lastName) LIKE LOWER(CONCAT('%', :searchTerm, '%')) OR " +
           "LOWER(c.medicalConditions) LIKE LOWER(CONCAT('%', :searchTerm, '%'))")
    Page<Client> searchClients(@Param("searchTerm") String searchTerm, Pageable pageable);
}