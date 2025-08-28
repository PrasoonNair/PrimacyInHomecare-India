package com.primacycare.allocation.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Intelligent Allocation Service Implementation
 * AI-powered care worker allocation with scoring algorithm
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class AllocationServiceImpl implements AllocationService {

    private final StaffRepository staffRepository;
    private final ClientRepository clientRepository;
    private final VisitRepository visitRepository;
    private final ShiftRepository shiftRepository;
    private final DistanceCalculator distanceCalculator;

    @Override
    @Transactional
    public AllocationResultDto allocateCareWorker(AllocationRequestDto request) {
        log.info("Starting intelligent allocation for client: {} on date: {}", 
                request.getClientId(), request.getDate());

        // TODO: Business Rule - Kerala-specific allocation constraints
        // Consider Kerala district boundaries and travel restrictions
        // Maximum travel distance: 25km in urban, 40km in rural areas

        Client client = clientRepository.findById(request.getClientId())
            .orElseThrow(() -> new ClientNotFoundException("Client not found"));

        // Get available staff
        List<Staff> availableStaff = getAvailableStaff(request.getDate(), 
                                                       request.getStartTime(), 
                                                       request.getEndTime());

        // Calculate scores for each staff member
        Map<Staff, Double> staffScores = new HashMap<>();
        
        for (Staff staff : availableStaff) {
            double score = calculateAllocationScore(staff, client, request);
            staffScores.put(staff, score);
            
            log.debug("Staff: {} - Score: {}", staff.getName(), score);
        }

        // TODO: Business Rule - Minimum score threshold
        // Staff must have minimum score of 60 to be eligible
        // Emergency cases can lower threshold to 40
        double minimumScore = request.isEmergency() ? 40.0 : 60.0;

        // Filter and sort by score
        List<Map.Entry<Staff, Double>> sortedStaff = staffScores.entrySet()
            .stream()
            .filter(entry -> entry.getValue() >= minimumScore)
            .sorted(Map.Entry.<Staff, Double>comparingByValue().reversed())
            .collect(Collectors.toList());

        if (sortedStaff.isEmpty()) {
            throw new NoSuitableStaffException("No suitable staff available for allocation");
        }

        // Select best match
        Staff selectedStaff = sortedStaff.get(0).getKey();
        double finalScore = sortedStaff.get(0).getValue();

        // TODO: Business Rule - Auto-approval for high scores
        // Scores above 85 can be auto-approved
        // Lower scores need manager approval
        boolean autoApproved = finalScore >= 85.0;

        // Create allocation
        return createAllocation(selectedStaff, client, request, finalScore, autoApproved);
    }

    private double calculateAllocationScore(Staff staff, Client client, 
                                           AllocationRequestDto request) {
        double score = 0.0;
        Map<String, Double> scoreBreakdown = new HashMap<>();

        // 1. Skill Match Score (30%)
        double skillScore = calculateSkillMatchScore(staff, client.getCareRequirements());
        score += skillScore * 0.30;
        scoreBreakdown.put("skillMatch", skillScore);

        // TODO: Business Rule - Language preference scoring
        // Malayalam speakers get +10 points in rural districts
        // Hindi speakers get +5 points in urban areas
        if (isRuralDistrict(client.getDistrict()) && 
            staff.getLanguages().contains("Malayalam")) {
            score += 10;
        }

        // 2. Proximity Score (25%)
        double distance = distanceCalculator.calculate(
            staff.getLocation(), 
            client.getLocation()
        );
        
        // TODO: Business Rule - Distance scoring formula
        // 0-5km: 100 points
        // 5-10km: 80 points
        // 10-20km: 60 points
        // 20-30km: 40 points
        // >30km: 20 points (only for emergency)
        double proximityScore = calculateProximityScore(distance, request.isEmergency());
        score += proximityScore * 0.25;
        scoreBreakdown.put("proximity", proximityScore);

        // 3. Availability Score (20%)
        double availabilityScore = calculateAvailabilityScore(staff, request.getDate());
        score += availabilityScore * 0.20;
        scoreBreakdown.put("availability", availabilityScore);

        // TODO: Business Rule - Workload balancing
        // Staff working >40 hours/week get -20 points
        // Staff working <20 hours/week get +10 points
        int weeklyHours = calculateWeeklyHours(staff, request.getDate());
        if (weeklyHours > 40) {
            score -= 20;
        } else if (weeklyHours < 20) {
            score += 10;
        }

        // 4. Client Preference Score (15%)
        double preferenceScore = calculatePreferenceScore(staff, client);
        score += preferenceScore * 0.15;
        scoreBreakdown.put("clientPreference", preferenceScore);

        // 5. Past Performance Score (10%)
        double performanceScore = staff.getPerformanceRating() != null ? 
                                 staff.getPerformanceRating() * 20 : 60.0;
        score += performanceScore * 0.10;
        scoreBreakdown.put("performance", performanceScore);

        // TODO: Business Rule - Gender matching for sensitive care
        // Female clients requiring personal care should have female caregivers
        if (requiresGenderMatch(client, request) && 
            !isGenderMatch(staff, client)) {
            score -= 50; // Significant penalty
        }

        // TODO: Business Rule - Continuity of care bonus
        // Staff who previously cared for client get +20 points
        if (hasPreviousCareHistory(staff, client)) {
            score += 20;
            scoreBreakdown.put("continuityBonus", 20.0);
        }

        // TODO: Business Rule - Emergency response capability
        // For emergency cases, prioritize staff with medical training
        if (request.isEmergency() && hasMedicalTraining(staff)) {
            score += 30;
            scoreBreakdown.put("emergencyCapability", 30.0);
        }

        log.debug("Score breakdown for staff {}: {}", staff.getName(), scoreBreakdown);
        
        return Math.min(100, Math.max(0, score)); // Normalize to 0-100
    }

    private double calculateSkillMatchScore(Staff staff, String careRequirements) {
        // TODO: Business Rule - Skill matching algorithm
        // Extract required skills from care requirements
        // Match against staff qualifications and certifications
        // Special skills (e.g., dementia care, physiotherapy) weighted higher
        
        Set<String> requiredSkills = extractRequiredSkills(careRequirements);
        Set<String> staffSkills = new HashSet<>(staff.getSkills());
        
        if (requiredSkills.isEmpty()) {
            return 80.0; // Default score for general care
        }
        
        long matchedSkills = requiredSkills.stream()
            .filter(staffSkills::contains)
            .count();
        
        return (matchedSkills * 100.0) / requiredSkills.size();
    }

    private double calculateProximityScore(double distance, boolean isEmergency) {
        if (distance <= 5) return 100;
        if (distance <= 10) return 80;
        if (distance <= 20) return 60;
        if (distance <= 30) return 40;
        return isEmergency ? 20 : 0; // Only allow >30km for emergencies
    }

    private double calculateAvailabilityScore(Staff staff, LocalDate date) {
        // TODO: Business Rule - Availability scoring
        // Check existing shifts and appointments
        // Consider break time requirements (30 min per 4 hours)
        // Factor in travel time between appointments
        
        List<Shift> existingShifts = shiftRepository.findByStaffAndDate(staff.getId(), date);
        
        if (existingShifts.isEmpty()) {
            return 100.0; // Fully available
        }
        
        int totalHours = existingShifts.stream()
            .mapToInt(shift -> shift.getDurationHours())
            .sum();
        
        // Max 8 hours per day
        return Math.max(0, (8 - totalHours) * 12.5);
    }

    private double calculatePreferenceScore(Staff staff, Client client) {
        // TODO: Business Rule - Client preference matching
        // Check if client has preferred caregivers list
        // Check if client has excluded caregivers list
        // Consider family member preferences
        
        if (client.getPreferredCaregivers() != null && 
            client.getPreferredCaregivers().contains(staff.getId())) {
            return 100.0;
        }
        
        if (client.getExcludedCaregivers() != null && 
            client.getExcludedCaregivers().contains(staff.getId())) {
            return 0.0;
        }
        
        return 50.0; // Neutral preference
    }

    private boolean isRuralDistrict(String district) {
        // TODO: Business Rule - Kerala district classification
        Set<String> ruralDistricts = Set.of(
            "Wayanad", "Idukki", "Pathanamthitta", "Kasaragod"
        );
        return ruralDistricts.contains(district);
    }

    private boolean requiresGenderMatch(Client client, AllocationRequestDto request) {
        // TODO: Business Rule - Gender-sensitive care identification
        Set<String> sensitiveCareTypes = Set.of(
            "personal_hygiene", "bathing", "dressing", "toileting"
        );
        return sensitiveCareTypes.stream()
            .anyMatch(type -> request.getServiceTypes().contains(type));
    }

    private boolean hasMedicalTraining(Staff staff) {
        // TODO: Business Rule - Medical qualification check
        Set<String> medicalQualifications = Set.of(
            "RN", "LPN", "Paramedic", "First Aid Certified"
        );
        return staff.getCertifications() != null &&
               staff.getCertifications().stream()
                   .anyMatch(cert -> medicalQualifications.contains(cert.getType()));
    }

    private Set<String> extractRequiredSkills(String careRequirements) {
        // TODO: Business Rule - NLP-based skill extraction
        // Parse care requirements text to identify needed skills
        // Use keyword matching or AI model for extraction
        
        Set<String> skills = new HashSet<>();
        String lowerReq = careRequirements.toLowerCase();
        
        if (lowerReq.contains("dementia") || lowerReq.contains("alzheimer")) {
            skills.add("Dementia Care");
        }
        if (lowerReq.contains("physiotherapy") || lowerReq.contains("mobility")) {
            skills.add("Physiotherapy");
        }
        if (lowerReq.contains("diabetes") || lowerReq.contains("insulin")) {
            skills.add("Diabetes Management");
        }
        if (lowerReq.contains("wound") || lowerReq.contains("dressing")) {
            skills.add("Wound Care");
        }
        
        return skills;
    }
}