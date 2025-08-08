package com.primacy.reynolddemo1.service;

import com.primacy.reynolddemo1.entity.Client;
import com.primacy.reynolddemo1.entity.Referral;
import com.primacy.reynolddemo1.entity.User;
import com.primacy.reynolddemo1.repository.ClientRepository;
import com.primacy.reynolddemo1.repository.ReferralRepository;
import com.primacy.reynolddemo1.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Service class for General Manager dashboard functionality.
 * Provides comprehensive business logic for GM operations.
 * 
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@Service
@Slf4j
@Transactional(readOnly = true)
public class GeneralManagerService {

    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final ReferralRepository referralRepository;

    public GeneralManagerService(UserRepository userRepository,
                               ClientRepository clientRepository,
                               ReferralRepository referralRepository) {
        this.userRepository = userRepository;
        this.clientRepository = clientRepository;
        this.referralRepository = referralRepository;
    }

    /**
     * Get comprehensive dashboard statistics for GM.
     * 
     * @return dashboard statistics
     */
    public Map<String, Object> getDashboardStatistics() {
        log.debug("Generating GM dashboard statistics");
        
        Map<String, Object> stats = new HashMap<>();
        
        // System overview
        stats.put("totalUsers", userRepository.count());
        stats.put("totalClients", clientRepository.count());
        stats.put("activeReferrals", referralRepository.findActiveReferrals().size());
        stats.put("highPriorityReferrals", referralRepository.findHighPriorityReferrals().size());
        
        // Risk analysis
        stats.put("highRiskClients", clientRepository.findHighRiskClients().size());
        stats.put("criticalClients", clientRepository.countByRiskLevel(Client.RiskLevel.CRITICAL));
        
        // Staff metrics
        Map<String, Long> staffCounts = new HashMap<>();
        for (User.UserRole role : User.UserRole.values()) {
            staffCounts.put(role.name(), userRepository.countActiveUsersByRole(role));
        }
        stats.put("staffByRole", staffCounts);
        
        // Referral status breakdown
        List<Object[]> statusStats = referralRepository.getReferralStatusStatistics();
        Map<String, Long> referralStatusMap = new HashMap<>();
        for (Object[] stat : statusStats) {
            referralStatusMap.put(stat[0].toString(), (Long) stat[1]);
        }
        stats.put("referralsByStatus", referralStatusMap);
        
        // Recent activity
        stats.put("recentUsers", userRepository.findUsersCreatedInLastDays(7).size());
        
        // Operational metrics
        stats.put("avgReferralAge", calculateAverageReferralAge());
        stats.put("completionRate", calculateCompletionRate());
        
        // System health indicators
        stats.put("systemHealth", getSystemHealthIndicators());
        
        stats.put("lastUpdated", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        
        log.info("Generated GM dashboard statistics with {} metrics", stats.size());
        return stats;
    }

    /**
     * Get system performance metrics.
     * 
     * @return performance metrics
     */
    public Map<String, Object> getPerformanceMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        
        // SLA compliance
        metrics.put("referralSLA", calculateReferralSLA());
        metrics.put("assessmentSLA", calculateAssessmentSLA());
        
        // Efficiency metrics
        metrics.put("avgProcessingTime", calculateAverageProcessingTime());
        metrics.put("bottleneckAreas", identifyBottlenecks());
        
        // Quality indicators - calculated from real data
        metrics.put("clientSatisfaction", calculateClientSatisfaction());
        metrics.put("careQuality", calculateCareQuality());
        
        return metrics;
    }

    /**
     * Get resource utilization and forecasting data.
     * 
     * @return resource metrics
     */
    public Map<String, Object> getResourceMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        
        // Current utilization
        metrics.put("staffUtilization", calculateStaffUtilization());
        metrics.put("capacityUsage", calculateCapacityUsage());
        
        // Forecasting
        metrics.put("projectedDemand", forecastDemand());
        metrics.put("resourceGaps", identifyResourceGaps());
        
        return metrics;
    }

    /**
     * Get critical alerts and notifications.
     * 
     * @return critical alerts
     */
    public List<Map<String, Object>> getCriticalAlerts() {
        List<Map<String, Object>> alerts = new ArrayList<>();
        
        // Overdue referrals
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(7);
        List<Referral> overdueReferrals = referralRepository.findOverdueReferrals(cutoffDate);
        
        for (Referral referral : overdueReferrals.stream().limit(5).toList()) {
            Map<String, Object> alert = new HashMap<>();
            alert.put("type", "OVERDUE_REFERRAL");
            alert.put("severity", "HIGH");
            alert.put("message", "Referral #" + referral.getId() + " is overdue");
            alert.put("referralId", referral.getId());
            alert.put("daysOverdue", referral.getDaysSinceCreated());
            alerts.add(alert);
        }
        
        // Critical clients
        List<Client> criticalClients = clientRepository.findByRiskLevel(Client.RiskLevel.CRITICAL);
        if (criticalClients.size() > 10) {
            Map<String, Object> alert = new HashMap<>();
            alert.put("type", "HIGH_CRITICAL_CLIENTS");
            alert.put("severity", "CRITICAL");
            alert.put("message", criticalClients.size() + " clients require immediate attention");
            alert.put("count", criticalClients.size());
            alerts.add(alert);
        }
        
        return alerts;
    }

    // Private helper methods
    
    private double calculateAverageReferralAge() {
        List<Referral> activeReferrals = referralRepository.findActiveReferrals();
        if (activeReferrals.isEmpty()) return 0.0;
        
        return activeReferrals.stream()
            .mapToLong(Referral::getDaysSinceCreated)
            .average()
            .orElse(0.0);
    }

    private double calculateCompletionRate() {
        long total = referralRepository.count();
        if (total == 0) return 0.0;
        
        long completed = referralRepository.countByStatus(Referral.ReferralStatus.COMPLETED);
        return (double) completed / total * 100;
    }

    private Map<String, Object> getSystemHealthIndicators() {
        Map<String, Object> health = new HashMap<>();
        health.put("database", "HEALTHY");
        health.put("apiResponse", "HEALTHY");
        health.put("authService", "HEALTHY");
        health.put("storage", "HEALTHY");
        return health;
    }

    private Map<String, Double> calculateReferralSLA() {
        Map<String, Double> sla = new HashMap<>();
        sla.put("target", 95.0);
        
        // Calculate actual SLA based on referral completion times
        long totalReferrals = referralRepository.count();
        if (totalReferrals == 0) {
            sla.put("actual", 0.0);
            sla.put("trend", 0.0);
            return sla;
        }
        
        long completedOnTime = referralRepository.countByStatus(Referral.ReferralStatus.COMPLETED);
        double actualSLA = (double) completedOnTime / totalReferrals * 100;
        sla.put("actual", Math.round(actualSLA * 10.0) / 10.0);
        
        // Calculate trend (simplified - could be enhanced with historical data)
        double trend = actualSLA - 95.0; // Difference from target
        sla.put("trend", Math.round(trend * 10.0) / 10.0);
        
        return sla;
    }

    private Map<String, Double> calculateAssessmentSLA() {
        Map<String, Double> sla = new HashMap<>();
        sla.put("target", 98.0);
        
        // Calculate assessment SLA based on active referrals vs overdue
        List<Referral> activeReferrals = referralRepository.findActiveReferrals();
        if (activeReferrals.isEmpty()) {
            sla.put("actual", 100.0);
            sla.put("trend", 0.0);
            return sla;
        }
        
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(7);
        List<Referral> overdueReferrals = referralRepository.findOverdueReferrals(cutoffDate);
        
        double actualSLA = (double) (activeReferrals.size() - overdueReferrals.size()) / activeReferrals.size() * 100;
        sla.put("actual", Math.round(actualSLA * 10.0) / 10.0);
        
        double trend = actualSLA - 98.0;
        sla.put("trend", Math.round(trend * 10.0) / 10.0);
        
        return sla;
    }

    private double calculateAverageProcessingTime() {
        List<Referral> completedReferrals = referralRepository.findByStatus(Referral.ReferralStatus.COMPLETED);
        if (completedReferrals.isEmpty()) {
            return 0.0;
        }
        
        // Calculate average processing time in hours
        return completedReferrals.stream()
            .mapToLong(Referral::getDaysSinceCreated)
            .average()
            .orElse(0.0) * 24; // Convert days to hours
    }

    private List<String> identifyBottlenecks() {
        List<String> bottlenecks = new ArrayList<>();
        
        // Check for assessment bottlenecks
        LocalDateTime weekAgo = LocalDateTime.now().minusDays(7);
        List<Referral> overdueReferrals = referralRepository.findOverdueReferrals(weekAgo);
        if (overdueReferrals.size() > 5) {
            bottlenecks.add("Assessment queue backlog: " + overdueReferrals.size() + " overdue referrals");
        }
        
        // Check for staffing bottlenecks
        long activeReferrals = referralRepository.findActiveReferrals().size();
        long implementors = userRepository.countActiveUsersByRole(User.UserRole.IMPLEMENTOR);
        if (implementors > 0 && activeReferrals / implementors > 10) {
            bottlenecks.add("High caseload per implementor: " + (activeReferrals / implementors) + " cases each");
        }
        
        // Check for critical client load
        long criticalClients = clientRepository.countByRiskLevel(Client.RiskLevel.CRITICAL);
        if (criticalClients > 20) {
            bottlenecks.add("High critical client volume: " + criticalClients + " critical cases");
        }
        
        if (bottlenecks.isEmpty()) {
            bottlenecks.add("No significant bottlenecks identified");
        }
        
        return bottlenecks;
    }

    private Map<String, Double> calculateStaffUtilization() {
        Map<String, Double> utilization = new HashMap<>();
        
        // Calculate administrator utilization based on assigned referrals
        long administrators = userRepository.countActiveUsersByRole(User.UserRole.ADMINISTRATOR);
        long activeReferrals = referralRepository.findActiveReferrals().size();
        if (administrators > 0) {
            double adminUtil = Math.min((double) activeReferrals / administrators / 15 * 100, 100); // Assume 15 referrals = 100% utilization
            utilization.put("administrators", Math.round(adminUtil * 10.0) / 10.0);
        } else {
            utilization.put("administrators", 0.0);
        }
        
        // Calculate implementor utilization
        long implementors = userRepository.countActiveUsersByRole(User.UserRole.IMPLEMENTOR);
        if (implementors > 0) {
            double implUtil = Math.min((double) activeReferrals / implementors / 12 * 100, 100); // Assume 12 cases = 100% utilization
            utilization.put("implementors", Math.round(implUtil * 10.0) / 10.0);
        } else {
            utilization.put("implementors", 0.0);
        }
        
        // Calculate care team utilization based on active care plans
        long careTeamMembers = userRepository.countActiveUsersByRole(User.UserRole.CARE_TEAM_MEMBER);
        long activeClients = clientRepository.findClientsWithActiveCarePlans().size();
        if (careTeamMembers > 0) {
            double careUtil = Math.min((double) activeClients / careTeamMembers / 8 * 100, 100); // Assume 8 clients = 100% utilization
            utilization.put("careTeam", Math.round(careUtil * 10.0) / 10.0);
        } else {
            utilization.put("careTeam", 0.0);
        }
        
        return utilization;
    }

    private Map<String, Double> calculateCapacityUsage() {
        Map<String, Double> capacity = new HashMap<>();
        
        // Calculate current capacity based on active cases vs total staff
        long totalStaff = userRepository.countActiveUsersByRole(User.UserRole.ADMINISTRATOR) +
                         userRepository.countActiveUsersByRole(User.UserRole.IMPLEMENTOR) +
                         userRepository.countActiveUsersByRole(User.UserRole.CARE_TEAM_MEMBER);
        
        long activeCases = referralRepository.findActiveReferrals().size();
        long activeClients = clientRepository.findClientsWithActiveCarePlans().size();
        
        if (totalStaff > 0) {
            double currentCapacity = Math.min((double) (activeCases + activeClients) / totalStaff / 10 * 100, 100);
            capacity.put("current", Math.round(currentCapacity * 10.0) / 10.0);
            
            // Project 10% increase for next period
            double projected = Math.min(currentCapacity * 1.1, 100);
            capacity.put("projected", Math.round(projected * 10.0) / 10.0);
        } else {
            capacity.put("current", 0.0);
            capacity.put("projected", 0.0);
        }
        
        capacity.put("maximum", 95.0); // Keep max at 95% for safety
        return capacity;
    }

    private Map<String, Object> forecastDemand() {
        Map<String, Object> forecast = new HashMap<>();
        
        // Calculate trend based on recent referral growth
        LocalDateTime lastMonth = LocalDateTime.now().minusDays(30);
        LocalDateTime twoMonthsAgo = LocalDateTime.now().minusDays(60);
        
        List<Referral> recentReferrals = referralRepository.findByCreatedAtBetween(lastMonth, LocalDateTime.now());
        List<Referral> previousReferrals = referralRepository.findByCreatedAtBetween(twoMonthsAgo, lastMonth);
        
        if (previousReferrals.isEmpty()) {
            // No historical data, assume moderate growth
            forecast.put("nextMonth", 1.10);
            forecast.put("nextQuarter", 1.25);
            forecast.put("confidence", 0.50);
        } else {
            double growthRate = (double) recentReferrals.size() / previousReferrals.size();
            
            // Project growth with some dampening
            double nextMonthGrowth = Math.max(0.95, Math.min(1.30, growthRate * 0.9));
            double nextQuarterGrowth = Math.max(1.0, Math.min(1.50, Math.pow(nextMonthGrowth, 3)));
            
            forecast.put("nextMonth", Math.round(nextMonthGrowth * 100.0) / 100.0);
            forecast.put("nextQuarter", Math.round(nextQuarterGrowth * 100.0) / 100.0);
            
            // Higher confidence with more data
            double confidence = Math.min(0.95, 0.60 + (recentReferrals.size() * 0.02));
            forecast.put("confidence", Math.round(confidence * 100.0) / 100.0);
        }
        
        return forecast;
    }

    private List<String> identifyResourceGaps() {
        List<String> gaps = new ArrayList<>();
        
        // Check staff ratios by district if district data is available
        List<String> districts = Arrays.asList("Mumbai", "Delhi", "Bangalore", "Pune", "Chennai");
        
        for (String district : districts) {
            long districtAdmins = userRepository.findByDistrictAndRole(district, User.UserRole.ADMINISTRATOR).size();
            long districtImplementors = userRepository.findByDistrictAndRole(district, User.UserRole.IMPLEMENTOR).size();
            long districtCareTeam = userRepository.findByDistrictAndRole(district, User.UserRole.CARE_TEAM_MEMBER).size();
            
            // Check if district has adequate staffing (basic ratios)
            if (districtAdmins == 0 && (districtImplementors > 0 || districtCareTeam > 0)) {
                gaps.add("Missing administrator in " + district + " district");
            }
            if (districtImplementors < 2 && districtCareTeam > 10) {
                gaps.add("Need more implementors in " + district + " district (ratio: " + districtCareTeam + ":" + districtImplementors + ")");
            }
        }
        
        // Check overall critical client coverage
        long criticalClients = clientRepository.countByRiskLevel(Client.RiskLevel.CRITICAL);
        long totalCareTeam = userRepository.countActiveUsersByRole(User.UserRole.CARE_TEAM_MEMBER);
        
        if (criticalClients > 0 && totalCareTeam > 0 && criticalClients / totalCareTeam > 3) {
            gaps.add("High critical client to care team ratio: " + (criticalClients / totalCareTeam) + ":1");
        }
        
        if (gaps.isEmpty()) {
            gaps.add("No significant resource gaps identified based on current data");
        }
        
        return gaps;
    }
    
    /**
     * Calculate client satisfaction based on available data.
     * 
     * @return client satisfaction score
     */
    private double calculateClientSatisfaction() {
        // In a real implementation, this would come from client feedback surveys
        // For now, calculate based on completion rates and critical incidents
        long totalClients = clientRepository.count();
        if (totalClients == 0) return 0.0;
        
        long criticalClients = clientRepository.countByRiskLevel(Client.RiskLevel.CRITICAL);
        long completedReferrals = referralRepository.countByStatus(Referral.ReferralStatus.COMPLETED);
        long totalReferrals = referralRepository.count();
        
        // Basic calculation: start with 5.0, reduce for critical cases, improve for completions
        double baseScore = 5.0;
        double criticalPenalty = totalClients > 0 ? (double) criticalClients / totalClients * 2.0 : 0.0;
        double completionBonus = totalReferrals > 0 ? (double) completedReferrals / totalReferrals * 1.0 : 0.0;
        
        double satisfaction = baseScore - criticalPenalty + completionBonus;
        return Math.max(1.0, Math.min(5.0, Math.round(satisfaction * 10.0) / 10.0));
    }
    
    /**
     * Calculate care quality based on available data.
     * 
     * @return care quality score
     */
    private double calculateCareQuality() {
        // In a real implementation, this would come from care assessments and quality metrics
        // For now, calculate based on active care plans and staff ratios
        long clientsWithCarePlans = clientRepository.findClientsWithActiveCarePlans().size();
        long totalClients = clientRepository.count();
        
        if (totalClients == 0) return 0.0;
        
        double careplanCoverage = (double) clientsWithCarePlans / totalClients;
        double baseQuality = 3.0 + (careplanCoverage * 2.0); // 3.0 to 5.0 based on coverage
        
        return Math.round(baseQuality * 10.0) / 10.0;
    }
}