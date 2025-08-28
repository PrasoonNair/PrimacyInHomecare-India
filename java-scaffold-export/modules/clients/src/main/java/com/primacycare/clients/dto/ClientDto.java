package com.primacycare.clients.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

/**
 * Client DTO - Complete client information
 * Generated from OpenAPI specification
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Client information with care requirements")
public class ClientDto {

    @Schema(description = "Client ID", example = "550e8400-e29b-41d4-a716-446655440000")
    @JsonProperty("id")
    private UUID id;

    @NotBlank
    @Pattern(regexp = "^CL\\d{6}$", message = "Client code must match pattern CL######")
    @Schema(description = "Unique client code", example = "CL000001", required = true)
    @JsonProperty("clientCode")
    private String clientCode;

    @NotBlank
    @Size(min = 2, max = 100)
    @Schema(description = "First name", example = "Rajesh", required = true)
    @JsonProperty("firstName")
    private String firstName;

    @NotBlank
    @Size(min = 2, max = 100)
    @Schema(description = "Last name", example = "Kumar", required = true)
    @JsonProperty("lastName")
    private String lastName;

    @Past(message = "Date of birth must be in the past")
    @Schema(description = "Date of birth", example = "1950-06-15")
    @JsonProperty("dateOfBirth")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate dateOfBirth;

    @Schema(description = "Gender")
    @JsonProperty("gender")
    private Gender gender;

    @Email(message = "Invalid email format")
    @Schema(description = "Email address", example = "rajesh.kumar@email.com")
    @JsonProperty("email")
    private String email;

    @Pattern(regexp = "^\\+?[1-9]\\d{1,14}$", message = "Invalid phone number")
    @Schema(description = "Phone number", example = "+919876543210")
    @JsonProperty("phone")
    private String phone;

    @Size(max = 500)
    @Schema(description = "Address")
    @JsonProperty("address")
    private String address;

    @NotBlank
    @Schema(description = "District", example = "Thiruvananthapuram", required = true)
    @JsonProperty("district")
    private String district;

    @Schema(description = "Emergency contact information")
    @JsonProperty("emergencyContact")
    private EmergencyContactDto emergencyContact;

    @Schema(description = "Medical history")
    @JsonProperty("medicalHistory")
    private Map<String, Object> medicalHistory;

    @Size(max = 2000)
    @Schema(description = "Care requirements description")
    @JsonProperty("careRequirements")
    private String careRequirements;

    @Schema(description = "Client preferences")
    @JsonProperty("preferences")
    private Map<String, Object> preferences;

    @Schema(description = "Risk level assessment")
    @JsonProperty("riskLevel")
    private RiskLevel riskLevel;

    @Schema(description = "Client status")
    @JsonProperty("status")
    private ClientStatus status;

    @Schema(description = "Onboarding date")
    @JsonProperty("onboardingDate")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate onboardingDate;

    @Schema(description = "Discharge date")
    @JsonProperty("dischargeDate")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate dischargeDate;

    @Schema(description = "Created by user ID")
    @JsonProperty("createdBy")
    private UUID createdBy;

    @Schema(description = "Creation timestamp")
    @JsonProperty("createdAt")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime createdAt;

    @Schema(description = "Last update timestamp")
    @JsonProperty("updatedAt")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    private LocalDateTime updatedAt;

    /**
     * Gender enum
     */
    public enum Gender {
        @JsonProperty("male")
        MALE,
        
        @JsonProperty("female")
        FEMALE,
        
        @JsonProperty("other")
        OTHER
    }

    /**
     * Risk level enum
     */
    public enum RiskLevel {
        @JsonProperty("low")
        LOW,
        
        @JsonProperty("medium")
        MEDIUM,
        
        @JsonProperty("high")
        HIGH,
        
        @JsonProperty("critical")
        CRITICAL
    }

    /**
     * Client status enum
     */
    public enum ClientStatus {
        @JsonProperty("active")
        ACTIVE,
        
        @JsonProperty("inactive")
        INACTIVE,
        
        @JsonProperty("discharged")
        DISCHARGED,
        
        @JsonProperty("deceased")
        DECEASED
    }

    /**
     * Emergency contact nested DTO
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmergencyContactDto {
        
        @NotBlank
        @Schema(description = "Contact name", example = "Priya Kumar")
        private String name;
        
        @NotBlank
        @Schema(description = "Relationship", example = "Daughter")
        private String relationship;
        
        @NotBlank
        @Pattern(regexp = "^\\+?[1-9]\\d{1,14}$")
        @Schema(description = "Phone number", example = "+919876543211")
        private String phone;
        
        @Email
        @Schema(description = "Email address")
        private String email;
    }
}