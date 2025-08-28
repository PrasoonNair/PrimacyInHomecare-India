package com.primacycare.clients.service;

import com.primacycare.clients.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

/**
 * Client Service Interface
 * Manages all client-related operations
 */
public interface ClientService {

    /**
     * Create new client
     * @param dto Client creation data
     * @return Created client
     */
    @Transactional
    ClientDto createClient(ClientCreateDto dto);

    /**
     * Update client information
     * @param id Client ID
     * @param dto Update data
     * @return Updated client
     */
    @Transactional
    ClientDto updateClient(UUID id, ClientUpdateDto dto);

    /**
     * Get client by ID
     * @param id Client ID
     * @return Client details
     */
    ClientDto getClient(UUID id);

    /**
     * List clients with pagination and filtering
     * @param status Filter by status
     * @param district Filter by district
     * @param riskLevel Filter by risk level
     * @param pageable Pagination
     * @return Page of clients
     */
    Page<ClientDto> listClients(String status, String district, 
                                String riskLevel, Pageable pageable);

    /**
     * Perform geriatric assessment
     * @param clientId Client ID
     * @param assessment Assessment data
     * @return Assessment result
     */
    @Transactional
    AssessmentResultDto performGeriatricAssessment(UUID clientId, 
                                                   GeriatricAssessmentDto assessment);

    /**
     * Update care requirements
     * @param clientId Client ID
     * @param requirements New requirements
     */
    @Transactional
    void updateCareRequirements(UUID clientId, CareRequirementsDto requirements);

    /**
     * Discharge client
     * @param clientId Client ID
     * @param reason Discharge reason
     * @param notes Discharge notes
     */
    @Transactional
    void dischargeClient(UUID clientId, String reason, String notes);

    /**
     * Calculate client risk score
     * @param clientId Client ID
     * @return Risk score and factors
     */
    RiskScoreDto calculateRiskScore(UUID clientId);

    /**
     * Get client care history
     * @param clientId Client ID
     * @return Care history timeline
     */
    CareHistoryDto getClientCareHistory(UUID clientId);
}