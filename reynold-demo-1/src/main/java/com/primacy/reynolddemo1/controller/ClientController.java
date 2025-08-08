package com.primacy.reynolddemo1.controller;

import com.primacy.reynolddemo1.entity.Client;
import com.primacy.reynolddemo1.entity.User;
import com.primacy.reynolddemo1.repository.ClientRepository;
import com.primacy.reynolddemo1.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * REST controller for client management operations.
 * GM-only access for client administration.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@RestController
@RequestMapping("/api/clients")
@PreAuthorize("hasAuthority('GENERAL_MANAGER')")
@Slf4j
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080"})
public class ClientController {

    private final ClientRepository clientRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ClientController(ClientRepository clientRepository, 
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.clientRepository = clientRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    /**
     * Get all clients with pagination.
     * 
     * @param page page number (default: 0)
     * @param size page size (default: 20)
     * @param sortBy sort field (default: createdAt)
     * @param sortDir sort direction (default: desc)
     * @param authentication the authentication object
     * @return paginated client list
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllClients(
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size,
            @RequestParam(value = "sortBy", defaultValue = "createdAt") String sortBy,
            @RequestParam(value = "sortDir", defaultValue = "desc") String sortDir,
            Authentication authentication) {
        
        log.info("Client list requested by GM: {}", authentication.getName());
        
        Sort.Direction direction = sortDir.equalsIgnoreCase("desc") ? 
            Sort.Direction.DESC : Sort.Direction.ASC;
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        Page<Client> clientPage = clientRepository.findAll(pageable);
        
        Map<String, Object> response = Map.of(
            "clients", clientPage.getContent(),
            "currentPage", clientPage.getNumber(),
            "totalItems", clientPage.getTotalElements(),
            "totalPages", clientPage.getTotalPages(),
            "hasNext", clientPage.hasNext(),
            "hasPrevious", clientPage.hasPrevious()
        );
        
        log.debug("Returning {} clients (page {} of {})", 
                clientPage.getContent().size(), page + 1, clientPage.getTotalPages());
        
        return ResponseEntity.ok(response);
    }

    /**
     * Get client by ID.
     * 
     * @param clientId the client ID
     * @param authentication the authentication object
     * @return client details
     */
    @GetMapping("/{clientId}")
    public ResponseEntity<Client> getClientById(@PathVariable UUID clientId, Authentication authentication) {
        log.info("Client details requested for ID: {} by GM: {}", clientId, authentication.getName());
        
        Optional<Client> client = clientRepository.findById(clientId);
        
        if (client.isPresent()) {
            return ResponseEntity.ok(client.get());
        } else {
            log.warn("Client not found with ID: {}", clientId);
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * Search clients by term.
     * 
     * @param searchTerm search term
     * @param page page number (default: 0)
     * @param size page size (default: 20)
     * @param authentication the authentication object
     * @return search results
     */
    @GetMapping("/search")
    public ResponseEntity<Map<String, Object>> searchClients(
            @RequestParam("term") String searchTerm,
            @RequestParam(value = "page", defaultValue = "0") int page,
            @RequestParam(value = "size", defaultValue = "20") int size,
            Authentication authentication) {
        
        log.info("Client search for term '{}' by GM: {}", searchTerm, authentication.getName());
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "user.firstName"));
        Page<Client> clientPage = clientRepository.searchClients(searchTerm, pageable);
        
        Map<String, Object> response = Map.of(
            "clients", clientPage.getContent(),
            "searchTerm", searchTerm,
            "currentPage", clientPage.getNumber(),
            "totalItems", clientPage.getTotalElements(),
            "totalPages", clientPage.getTotalPages(),
            "hasNext", clientPage.hasNext(),
            "hasPrevious", clientPage.hasPrevious()
        );
        
        log.debug("Search returned {} clients for term '{}'", clientPage.getContent().size(), searchTerm);
        
        return ResponseEntity.ok(response);
    }

    /**
     * Get clients by risk level.
     * 
     * @param riskLevel client risk level
     * @param authentication the authentication object
     * @return clients with specified risk level
     */
    @GetMapping("/by-risk/{riskLevel}")
    public ResponseEntity<List<Client>> getClientsByRiskLevel(
            @PathVariable String riskLevel, 
            Authentication authentication) {
        
        log.info("Clients by risk level '{}' requested by GM: {}", riskLevel, authentication.getName());
        
        try {
            Client.RiskLevel clientRiskLevel = Client.RiskLevel.valueOf(riskLevel.toUpperCase());
            List<Client> clients = clientRepository.findByRiskLevel(clientRiskLevel);
            
            log.debug("Found {} clients with risk level '{}'", clients.size(), riskLevel);
            return ResponseEntity.ok(clients);
        } catch (IllegalArgumentException e) {
            log.warn("Invalid risk level requested: {}", riskLevel);
            return ResponseEntity.badRequest().build();
        }
    }

    /**
     * Create a new client.
     * 
     * @param clientRequest client creation request
     * @param authentication the authentication object
     * @return created client
     */
    @PostMapping
    public ResponseEntity<?> createClient(@RequestBody ClientCreateRequest clientRequest, Authentication authentication) {
        log.info("Creating new client: {} {} by GM: {}", 
                clientRequest.getFirstName(), clientRequest.getLastName(), authentication.getName());
        
        try {
            // Create user account for client first
            String username = generateUsername(clientRequest.getFirstName(), clientRequest.getLastName());
            String defaultPassword = "TempPass123!"; // Client should change on first login
            
            // Check if username already exists
            int counter = 1;
            String originalUsername = username;
            while (userRepository.existsByUsername(username)) {
                username = originalUsername + counter;
                counter++;
            }
            
            // Create user entity
            User newUser = User.builder()
                .firstName(clientRequest.getFirstName())
                .lastName(clientRequest.getLastName())
                .email(clientRequest.getEmail())
                .username(username)
                .passwordHash(passwordEncoder.encode(defaultPassword))
                .role(User.UserRole.CLIENT)
                .phoneNumber(clientRequest.getPhoneNumber())
                .address(clientRequest.getAddress())
                .language("en")
                .status(User.UserStatus.ACTIVE)
                .authMethod(User.AuthMethod.PASSWORD)
                .grantedBy(authentication.getName())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
            
            User savedUser = userRepository.save(newUser);
            
            // Create client entity
            Client newClient = Client.builder()
                .userId(savedUser.getId())
                .age(clientRequest.getAge())
                .medicalConditions(clientRequest.getMedicalConditions())
                .emergencyContact(clientRequest.getEmergencyContact())
                .emergencyContactPhone(clientRequest.getEmergencyContactPhone())
                .careNeeds(clientRequest.getCareNeeds())
                .riskLevel(clientRequest.getRiskLevel() != null ? clientRequest.getRiskLevel() : Client.RiskLevel.LOW)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
            
            Client savedClient = clientRepository.save(newClient);
            log.info("Client created successfully with username: {}", username);
            
            Map<String, Object> response = Map.of(
                "client", savedClient,
                "username", username,
                "temporaryPassword", defaultPassword,
                "message", "Client created successfully. Temporary password: " + defaultPassword
            );
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error creating client: {}", e.getMessage());
            return ResponseEntity.status(500)
                .body(Map.of("message", "Failed to create client: " + e.getMessage()));
        }
    }

    /**
     * Update an existing client.
     * 
     * @param clientId the client ID
     * @param clientRequest client update request
     * @param authentication the authentication object
     * @return updated client
     */
    @PutMapping("/{clientId}")
    public ResponseEntity<?> updateClient(@PathVariable UUID clientId, 
                                         @RequestBody ClientUpdateRequest clientRequest, 
                                         Authentication authentication) {
        log.info("Updating client: {} by GM: {}", clientId, authentication.getName());
        
        try {
            Optional<Client> existingClientOpt = clientRepository.findById(clientId);
            if (existingClientOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Client existingClient = existingClientOpt.get();
            
            // Update client fields
            existingClient.setAge(clientRequest.getAge());
            existingClient.setMedicalConditions(clientRequest.getMedicalConditions());
            existingClient.setEmergencyContact(clientRequest.getEmergencyContact());
            existingClient.setEmergencyContactPhone(clientRequest.getEmergencyContactPhone());
            existingClient.setCareNeeds(clientRequest.getCareNeeds());
            existingClient.setRiskLevel(clientRequest.getRiskLevel());
            existingClient.setUpdatedAt(LocalDateTime.now());
            
            // Update associated user information if provided
            if (existingClient.getUser() != null) {
                User user = existingClient.getUser();
                if (clientRequest.getFirstName() != null) {
                    user.setFirstName(clientRequest.getFirstName());
                }
                if (clientRequest.getLastName() != null) {
                    user.setLastName(clientRequest.getLastName());
                }
                if (clientRequest.getEmail() != null) {
                    user.setEmail(clientRequest.getEmail());
                }
                if (clientRequest.getPhoneNumber() != null) {
                    user.setPhoneNumber(clientRequest.getPhoneNumber());
                }
                if (clientRequest.getAddress() != null) {
                    user.setAddress(clientRequest.getAddress());
                }
                user.setUpdatedAt(LocalDateTime.now());
                userRepository.save(user);
            }
            
            Client updatedClient = clientRepository.save(existingClient);
            log.info("Client updated successfully: {}", updatedClient.getId());
            
            return ResponseEntity.ok(updatedClient);
            
        } catch (Exception e) {
            log.error("Error updating client: {}", e.getMessage());
            return ResponseEntity.status(500)
                .body(Map.of("message", "Failed to update client: " + e.getMessage()));
        }
    }

    /**
     * Delete a client.
     * 
     * @param clientId the client ID
     * @param authentication the authentication object
     * @return deletion result
     */
    @DeleteMapping("/{clientId}")
    public ResponseEntity<?> deleteClient(@PathVariable UUID clientId, Authentication authentication) {
        log.info("Deleting client: {} by GM: {}", clientId, authentication.getName());
        
        try {
            Optional<Client> clientOpt = clientRepository.findById(clientId);
            if (clientOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Client client = clientOpt.get();
            
            // Delete the client (this will also handle cascading deletes)
            clientRepository.delete(client);
            
            // Also delete the associated user account
            if (client.getUser() != null) {
                userRepository.delete(client.getUser());
            }
            
            log.info("Client deleted successfully: {}", clientId);
            
            return ResponseEntity.ok(Map.of("message", "Client deleted successfully"));
            
        } catch (Exception e) {
            log.error("Error deleting client: {}", e.getMessage());
            return ResponseEntity.status(500)
                .body(Map.of("message", "Failed to delete client: " + e.getMessage()));
        }
    }

    // Helper methods
    
    private String generateUsername(String firstName, String lastName) {
        String baseUsername = (firstName != null ? firstName.toLowerCase() : "") + 
                             (lastName != null ? lastName.toLowerCase() : "");
        // Remove spaces and special characters
        baseUsername = baseUsername.replaceAll("[^a-zA-Z0-9]", "");
        return baseUsername.isEmpty() ? "client" : baseUsername;
    }

    /**
     * Request DTO for client creation.
     */
    public static class ClientCreateRequest {
        private String firstName;
        private String lastName;
        private String email;
        private String phoneNumber;
        private String address;
        private Integer age;
        private String medicalConditions;
        private String emergencyContact;
        private String emergencyContactPhone;
        private String careNeeds;
        private Client.RiskLevel riskLevel;

        // Getters and setters
        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }
        
        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }
        
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        
        public String getPhoneNumber() { return phoneNumber; }
        public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
        
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        
        public String getMedicalConditions() { return medicalConditions; }
        public void setMedicalConditions(String medicalConditions) { this.medicalConditions = medicalConditions; }
        
        public String getEmergencyContact() { return emergencyContact; }
        public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }
        
        public String getEmergencyContactPhone() { return emergencyContactPhone; }
        public void setEmergencyContactPhone(String emergencyContactPhone) { this.emergencyContactPhone = emergencyContactPhone; }
        
        public String getCareNeeds() { return careNeeds; }
        public void setCareNeeds(String careNeeds) { this.careNeeds = careNeeds; }
        
        public Client.RiskLevel getRiskLevel() { return riskLevel; }
        public void setRiskLevel(Client.RiskLevel riskLevel) { this.riskLevel = riskLevel; }
    }

    /**
     * Request DTO for client updates.
     */
    public static class ClientUpdateRequest {
        private String firstName;
        private String lastName;
        private String email;
        private String phoneNumber;
        private String address;
        private Integer age;
        private String medicalConditions;
        private String emergencyContact;
        private String emergencyContactPhone;
        private String careNeeds;
        private Client.RiskLevel riskLevel;

        // Getters and setters
        public String getFirstName() { return firstName; }
        public void setFirstName(String firstName) { this.firstName = firstName; }
        
        public String getLastName() { return lastName; }
        public void setLastName(String lastName) { this.lastName = lastName; }
        
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        
        public String getPhoneNumber() { return phoneNumber; }
        public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
        
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        
        public Integer getAge() { return age; }
        public void setAge(Integer age) { this.age = age; }
        
        public String getMedicalConditions() { return medicalConditions; }
        public void setMedicalConditions(String medicalConditions) { this.medicalConditions = medicalConditions; }
        
        public String getEmergencyContact() { return emergencyContact; }
        public void setEmergencyContact(String emergencyContact) { this.emergencyContact = emergencyContact; }
        
        public String getEmergencyContactPhone() { return emergencyContactPhone; }
        public void setEmergencyContactPhone(String emergencyContactPhone) { this.emergencyContactPhone = emergencyContactPhone; }
        
        public String getCareNeeds() { return careNeeds; }
        public void setCareNeeds(String careNeeds) { this.careNeeds = careNeeds; }
        
        public Client.RiskLevel getRiskLevel() { return riskLevel; }
        public void setRiskLevel(Client.RiskLevel riskLevel) { this.riskLevel = riskLevel; }
    }
}