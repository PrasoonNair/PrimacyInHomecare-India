package com.primacycare.visits.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Visit Form DTO with comprehensive validation
 * Used for scheduling and documenting visits
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Visit scheduling and documentation form")
public class VisitFormDto {

    // ============================================
    // SCHEDULING FIELDS
    // ============================================
    
    @NotNull(message = "Client is required")
    @Schema(description = "Client ID", required = true)
    private UUID clientId;

    @NotNull(message = "Staff member is required")
    @Schema(description = "Staff member ID", required = true)
    private UUID staffId;

    @NotNull(message = "Visit date is required")
    @Future(message = "Visit date must be in the future")
    @Schema(description = "Scheduled visit date", example = "2025-02-01", required = true)
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd")
    private LocalDate scheduledDate;

    @NotNull(message = "Start time is required")
    @Schema(description = "Visit start time", example = "09:00", required = true)
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "HH:mm")
    private LocalTime startTime;

    @NotNull(message = "End time is required")
    @Schema(description = "Visit end time", example = "13:00", required = true)
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "HH:mm")
    private LocalTime endTime;

    @NotNull(message = "Visit type is required")
    @Schema(description = "Type of visit", required = true)
    private VisitType visitType;

    @NotEmpty(message = "At least one service is required")
    @Schema(description = "Services to be provided", required = true)
    private List<ServiceType> services;

    @Size(max = 1000, message = "Notes cannot exceed 1000 characters")
    @Schema(description = "Special instructions or notes")
    private String specialInstructions;

    // ============================================
    // DOCUMENTATION FIELDS (Post-Visit)
    // ============================================

    @Schema(description = "Actual check-in time")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "HH:mm")
    private LocalTime actualCheckInTime;

    @Schema(description = "Actual check-out time")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "HH:mm")
    private LocalTime actualCheckOutTime;

    @Schema(description = "Check-in location (GPS)")
    private LocationDto checkInLocation;

    @Schema(description = "Check-out location (GPS)")
    private LocationDto checkOutLocation;

    @Schema(description = "Services actually provided")
    private List<ProvidedServiceDto> servicesProvided;

    @Size(max = 2000, message = "Observations cannot exceed 2000 characters")
    @Schema(description = "Care worker observations")
    private String observations;

    @Schema(description = "Vital signs recorded")
    private VitalsDto vitalsRecorded;

    @Schema(description = "Medications administered")
    private List<MedicationDto> medicationsAdministered;

    @Schema(description = "Client mood assessment")
    private ClientMood clientMood;

    @Schema(description = "Client cooperation level")
    private CooperationLevel clientCooperation;

    @Schema(description = "Incidents or issues")
    private List<IncidentDto> incidents;

    @Schema(description = "Photos taken during visit")
    private List<PhotoDto> photos;

    @Schema(description = "Digital signatures")
    private SignaturesDto signatures;

    // ============================================
    // VALIDATION CONSTRAINTS
    // ============================================

    @AssertTrue(message = "End time must be after start time")
    public boolean isValidTimeRange() {
        if (startTime == null || endTime == null) return true;
        return endTime.isAfter(startTime);
    }

    @AssertTrue(message = "Visit duration must be between 30 minutes and 12 hours")
    public boolean isValidDuration() {
        if (startTime == null || endTime == null) return true;
        long minutes = java.time.Duration.between(startTime, endTime).toMinutes();
        return minutes >= 30 && minutes <= 720;
    }

    // ============================================
    // ENUMS
    // ============================================

    public enum VisitType {
        ROUTINE_CARE("Routine Care"),
        MEDICAL_CARE("Medical Care"),
        PERSONAL_CARE("Personal Care"),
        COMPANIONSHIP("Companionship"),
        PHYSIOTHERAPY("Physiotherapy"),
        EMERGENCY("Emergency Response"),
        ASSESSMENT("Initial Assessment"),
        REVIEW("Care Plan Review");

        private final String displayName;

        VisitType(String displayName) {
            this.displayName = displayName;
        }

        public String getDisplayName() {
            return displayName;
        }
    }

    public enum ServiceType {
        BATHING("Bathing Assistance"),
        DRESSING("Dressing Assistance"),
        TOILETING("Toileting Assistance"),
        FEEDING("Feeding Assistance"),
        MEDICATION_ADMIN("Medication Administration"),
        MEDICATION_REMINDER("Medication Reminder"),
        WOUND_CARE("Wound Care"),
        VITAL_MONITORING("Vital Signs Monitoring"),
        MOBILITY_ASSISTANCE("Mobility Assistance"),
        EXERCISE_THERAPY("Exercise Therapy"),
        COMPANIONSHIP("Companionship"),
        MEAL_PREPARATION("Meal Preparation"),
        LIGHT_HOUSEWORK("Light Housework"),
        TRANSPORTATION("Transportation"),
        SHOPPING("Shopping Assistance");

        private final String displayName;

        ServiceType(String displayName) {
            this.displayName = displayName;
        }

        public String getDisplayName() {
            return displayName;
        }
    }

    public enum ClientMood {
        HAPPY("Happy"),
        CONTENT("Content"),
        NEUTRAL("Neutral"),
        ANXIOUS("Anxious"),
        SAD("Sad"),
        AGITATED("Agitated"),
        CONFUSED("Confused"),
        WITHDRAWN("Withdrawn");

        private final String displayName;

        ClientMood(String displayName) {
            this.displayName = displayName;
        }
    }

    public enum CooperationLevel {
        EXCELLENT("Excellent - Fully cooperative"),
        GOOD("Good - Mostly cooperative"),
        FAIR("Fair - Some resistance"),
        POOR("Poor - Significant resistance"),
        REFUSED("Refused care");

        private final String description;

        CooperationLevel(String description) {
            this.description = description;
        }
    }

    // ============================================
    // NESTED DTOs
    // ============================================

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LocationDto {
        @NotNull
        @DecimalMin(value = "-90.0")
        @DecimalMax(value = "90.0")
        private Double latitude;

        @NotNull
        @DecimalMin(value = "-180.0")
        @DecimalMax(value = "180.0")
        private Double longitude;

        private Double accuracy;
        private String address;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProvidedServiceDto {
        @NotNull
        private ServiceType serviceType;
        
        private LocalTime startTime;
        private LocalTime endTime;
        
        @Size(max = 500)
        private String notes;
        
        private Boolean completed;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class VitalsDto {
        @Min(40) @Max(300)
        private Integer heartRate;
        
        @Pattern(regexp = "\\d{2,3}/\\d{2,3}")
        private String bloodPressure;
        
        @DecimalMin("35.0") @DecimalMax("42.0")
        private Double temperature;
        
        @Min(8) @Max(40)
        private Integer respiratoryRate;
        
        @Min(70) @Max(100)
        private Integer oxygenSaturation;
        
        @DecimalMin("3.0") @DecimalMax("30.0")
        private Double bloodSugar;
        
        private LocalTime recordedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MedicationDto {
        @NotBlank
        private String name;
        
        @NotBlank
        private String dosage;
        
        @NotBlank
        private String route;
        
        @NotNull
        private LocalTime administeredAt;
        
        private String notes;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IncidentDto {
        @NotNull
        private IncidentType type;
        
        @NotBlank
        @Size(max = 1000)
        private String description;
        
        @NotNull
        private LocalTime occurredAt;
        
        private String actionTaken;
        
        private Boolean requiresFollowUp;
        
        public enum IncidentType {
            FALL,
            MEDICATION_ERROR,
            BEHAVIORAL,
            MEDICAL_EMERGENCY,
            PROPERTY_DAMAGE,
            OTHER
        }
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PhotoDto {
        @NotBlank
        private String fileName;
        
        @NotBlank
        private String category;
        
        @Size(max = 500)
        private String description;
        
        @NotNull
        private LocalTime takenAt;
        
        private String url;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SignaturesDto {
        private String clientSignature;
        private LocalTime clientSignedAt;
        
        private String caregiverSignature;
        private LocalTime caregiverSignedAt;
        
        private String familySignature;
        private LocalTime familySignedAt;
        
        private String supervisorSignature;
        private LocalTime supervisorSignedAt;
    }
}