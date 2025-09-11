import { apiRequest } from "@/lib/api";

export interface CareRecommendation {
  id: string;
  type: 'care_plan' | 'medication' | 'activity' | 'assessment' | 'intervention';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  reasoning: string;
  evidence: string[];
  confidence: number;
  actions: string[];
  expectedOutcome: string;
  riskFactors?: string[];
  contraindications?: string[];
  createdAt: string;
}

export interface HealthRiskPrediction {
  id: string;
  clientId: string;
  riskType: 'fall' | 'medication_non_adherence' | 'hospitalization' | 'deterioration' | 'isolation';
  riskLevel: 'critical' | 'high' | 'medium' | 'low';
  probability: number;
  timeframe: string;
  factors: RiskFactor[];
  recommendations: string[];
  preventiveActions: string[];
}

export interface RiskFactor {
  name: string;
  impact: 'high' | 'medium' | 'low';
  description: string;
  mitigationStrategy: string;
}

export interface StaffAllocationScore {
  staffId: string;
  clientId: string;
  matchScore: number;
  factors: {
    skillMatch: number;
    proximity: number;
    availability: number;
    experience: number;
    clientPreference: number;
    languageMatch: number;
    specialization: number;
  };
  strengths: string[];
  concerns: string[];
}

export interface PredictiveInsight {
  id: string;
  category: 'resource' | 'staffing' | 'client_health' | 'financial' | 'operational';
  insight: string;
  trend: 'improving' | 'stable' | 'declining';
  prediction: string;
  confidence: number;
  timeframe: string;
  recommendedActions: string[];
  dataPoints: any[];
}

class AIRecommendationsService {
  /**
   * Generate care plan recommendations based on client assessment
   */
  async generateCareRecommendations(
    clientId: string,
    assessmentData: any
  ): Promise<CareRecommendation[]> {
    // In production, this would call an AI/ML endpoint
    // For demo, we'll generate intelligent recommendations based on assessment
    
    const recommendations: CareRecommendation[] = [];
    
    // Analyze mobility status
    if (assessmentData.mobilityScore < 5) {
      recommendations.push({
        id: `rec-${Date.now()}-1`,
        type: 'intervention',
        priority: 'high',
        title: 'Fall Prevention Program',
        description: 'Implement comprehensive fall prevention measures',
        reasoning: 'Low mobility score indicates increased fall risk. Studies show 30% reduction in falls with prevention programs.',
        evidence: [
          'Mobility score: ' + assessmentData.mobilityScore + '/10',
          'Previous fall history noted',
          'Age > 65 years'
        ],
        confidence: 0.92,
        actions: [
          'Install grab bars in bathroom and bedroom',
          'Provide walking aid assessment',
          'Schedule physiotherapy 2x per week',
          'Review medications for fall risk',
          'Ensure adequate lighting in all areas'
        ],
        expectedOutcome: 'Reduce fall risk by 40% within 3 months',
        riskFactors: ['Balance issues', 'Muscle weakness', 'Environmental hazards'],
        createdAt: new Date().toISOString()
      });
    }
    
    // Analyze cognitive status
    if (assessmentData.cognitiveScore < 7) {
      recommendations.push({
        id: `rec-${Date.now()}-2`,
        type: 'activity',
        priority: 'medium',
        title: 'Cognitive Stimulation Therapy',
        description: 'Structured activities to maintain cognitive function',
        reasoning: 'Cognitive assessment indicates mild impairment. Early intervention can slow progression.',
        evidence: [
          'MMSE score: ' + assessmentData.cognitiveScore + '/10',
          'Memory complaints reported',
          'Difficulty with daily tasks'
        ],
        confidence: 0.88,
        actions: [
          'Daily cognitive exercises (puzzles, memory games)',
          'Social engagement activities 3x per week',
          'Music therapy sessions',
          'Reality orientation exercises',
          'Family education on communication strategies'
        ],
        expectedOutcome: 'Maintain current cognitive level for 6+ months',
        createdAt: new Date().toISOString()
      });
    }
    
    // Analyze social factors
    if (assessmentData.socialIsolationRisk) {
      recommendations.push({
        id: `rec-${Date.now()}-3`,
        type: 'care_plan',
        priority: 'medium',
        title: 'Social Engagement Plan',
        description: 'Reduce isolation and improve social wellbeing',
        reasoning: 'Social isolation increases risk of depression and cognitive decline by 50%.',
        evidence: [
          'Lives alone',
          'Limited family visits',
          'Reduced community participation'
        ],
        confidence: 0.85,
        actions: [
          'Arrange weekly video calls with family',
          'Enroll in community day program 2x per week',
          'Pair with volunteer visitor',
          'Facilitate participation in group activities',
          'Consider pet therapy if appropriate'
        ],
        expectedOutcome: 'Improve social wellbeing score by 30% in 2 months',
        createdAt: new Date().toISOString()
      });
    }
    
    // Medication optimization
    if (assessmentData.medications?.length > 5) {
      recommendations.push({
        id: `rec-${Date.now()}-4`,
        type: 'medication',
        priority: 'high',
        title: 'Medication Review & Optimization',
        description: 'Comprehensive medication review to reduce polypharmacy risks',
        reasoning: 'Taking >5 medications increases adverse event risk by 88%. Optimization can improve outcomes.',
        evidence: [
          'Currently taking ' + assessmentData.medications.length + ' medications',
          'Potential drug interactions identified',
          'Risk of adverse effects'
        ],
        confidence: 0.91,
        actions: [
          'Schedule pharmacist medication review',
          'Assess for deprescribing opportunities',
          'Implement medication reminder system',
          'Educate on proper medication administration',
          'Monitor for side effects'
        ],
        expectedOutcome: 'Reduce medication burden by 20% and improve adherence to 95%',
        contraindications: ['Do not stop medications without physician approval'],
        createdAt: new Date().toISOString()
      });
    }
    
    return recommendations;
  }

  /**
   * Predict health risks for a client
   */
  async predictHealthRisks(
    clientId: string,
    clientData: any
  ): Promise<HealthRiskPrediction[]> {
    const predictions: HealthRiskPrediction[] = [];
    
    // Fall risk prediction
    const fallRiskScore = this.calculateFallRisk(clientData);
    if (fallRiskScore > 0.3) {
      predictions.push({
        id: `risk-${Date.now()}-1`,
        clientId,
        riskType: 'fall',
        riskLevel: fallRiskScore > 0.7 ? 'critical' : fallRiskScore > 0.5 ? 'high' : 'medium',
        probability: fallRiskScore,
        timeframe: '30 days',
        factors: [
          {
            name: 'Previous falls',
            impact: 'high',
            description: 'History of 2+ falls in past year',
            mitigationStrategy: 'Implement fall prevention protocol'
          },
          {
            name: 'Medication side effects',
            impact: 'medium',
            description: 'Taking medications that affect balance',
            mitigationStrategy: 'Review and adjust medications'
          },
          {
            name: 'Environmental hazards',
            impact: 'medium',
            description: 'Home has stairs and loose rugs',
            mitigationStrategy: 'Home safety assessment and modifications'
          }
        ],
        recommendations: [
          'Immediate home safety assessment',
          'Physical therapy evaluation',
          'Vision and hearing check',
          'Medication review with pharmacist'
        ],
        preventiveActions: [
          'Install grab bars and remove trip hazards',
          'Provide mobility aid if needed',
          'Ensure adequate lighting',
          'Regular strength and balance exercises'
        ]
      });
    }
    
    // Hospitalization risk
    const hospRiskScore = this.calculateHospitalizationRisk(clientData);
    if (hospRiskScore > 0.4) {
      predictions.push({
        id: `risk-${Date.now()}-2`,
        clientId,
        riskType: 'hospitalization',
        riskLevel: hospRiskScore > 0.7 ? 'high' : 'medium',
        probability: hospRiskScore,
        timeframe: '90 days',
        factors: [
          {
            name: 'Chronic conditions',
            impact: 'high',
            description: 'Multiple chronic conditions requiring management',
            mitigationStrategy: 'Intensive care coordination'
          },
          {
            name: 'Recent ED visits',
            impact: 'high',
            description: '2+ emergency visits in past 6 months',
            mitigationStrategy: 'Proactive symptom management'
          }
        ],
        recommendations: [
          'Increase monitoring frequency',
          'Implement telehealth check-ins',
          'Care coordinator assignment',
          'Medication adherence program'
        ],
        preventiveActions: [
          'Daily vital signs monitoring',
          'Early intervention protocols',
          'Direct physician hotline',
          'Caregiver education on warning signs'
        ]
      });
    }
    
    return predictions;
  }

  /**
   * Calculate optimal staff allocation scores
   */
  async calculateStaffAllocation(
    clientId: string,
    availableStaff: any[]
  ): Promise<StaffAllocationScore[]> {
    return availableStaff.map(staff => {
      const factors = {
        skillMatch: this.calculateSkillMatch(staff.skills, clientId),
        proximity: this.calculateProximityScore(staff.location, clientId),
        availability: this.calculateAvailabilityScore(staff.schedule),
        experience: this.calculateExperienceScore(staff.experience),
        clientPreference: Math.random() * 0.3 + 0.7, // Simulated
        languageMatch: staff.languages?.includes('Hindi') ? 1.0 : 0.5,
        specialization: this.calculateSpecializationMatch(staff.specialization, clientId)
      };
      
      const matchScore = Object.values(factors).reduce((sum, score) => sum + score, 0) / Object.keys(factors).length;
      
      return {
        staffId: staff.id,
        clientId,
        matchScore,
        factors,
        strengths: this.identifyStrengths(factors),
        concerns: this.identifyConcerns(factors)
      };
    }).sort((a, b) => b.matchScore - a.matchScore);
  }

  /**
   * Generate predictive insights for operations
   */
  async generatePredictiveInsights(
    timeRange: string = '30days'
  ): Promise<PredictiveInsight[]> {
    const insights: PredictiveInsight[] = [];
    
    // Staffing prediction
    insights.push({
      id: `insight-${Date.now()}-1`,
      category: 'staffing',
      insight: 'Staffing shortage predicted for next weekend',
      trend: 'declining',
      prediction: 'Expected 15% staff shortage on Saturday/Sunday shifts',
      confidence: 0.87,
      timeframe: '7 days',
      recommendedActions: [
        'Send shift availability request to part-time staff',
        'Consider offering overtime incentives',
        'Prepare contingency scheduling plan',
        'Contact agency staff as backup'
      ],
      dataPoints: [
        { date: '2024-01-15', staffLevel: 95 },
        { date: '2024-01-16', staffLevel: 92 },
        { date: '2024-01-17', staffLevel: 88 }
      ]
    });
    
    // Resource utilization
    insights.push({
      id: `insight-${Date.now()}-2`,
      category: 'resource',
      insight: 'Medical supplies running low',
      trend: 'declining',
      prediction: 'PPE supplies will reach reorder point in 5 days',
      confidence: 0.94,
      timeframe: '5 days',
      recommendedActions: [
        'Place order for PPE supplies immediately',
        'Review consumption patterns',
        'Adjust par levels based on usage',
        'Consider bulk ordering for cost savings'
      ],
      dataPoints: []
    });
    
    // Client health trends
    insights.push({
      id: `insight-${Date.now()}-3`,
      category: 'client_health',
      insight: 'Seasonal health pattern detected',
      trend: 'stable',
      prediction: 'Expected 20% increase in respiratory issues due to weather change',
      confidence: 0.82,
      timeframe: '14 days',
      recommendedActions: [
        'Stock up on respiratory care supplies',
        'Schedule preventive care visits',
        'Educate clients on prevention',
        'Prepare emergency response protocols'
      ],
      dataPoints: []
    });
    
    return insights;
  }

  // Helper methods
  private calculateFallRisk(clientData: any): number {
    let risk = 0;
    if (clientData.age > 65) risk += 0.2;
    if (clientData.previousFalls > 0) risk += 0.3;
    if (clientData.mobilityScore < 5) risk += 0.25;
    if (clientData.medications?.length > 4) risk += 0.15;
    if (clientData.visionProblems) risk += 0.1;
    return Math.min(risk, 1.0);
  }

  private calculateHospitalizationRisk(clientData: any): number {
    let risk = 0;
    if (clientData.chronicConditions > 2) risk += 0.3;
    if (clientData.recentHospitalizations > 0) risk += 0.25;
    if (clientData.medicationAdherence < 0.8) risk += 0.2;
    if (clientData.socialSupport === 'low') risk += 0.15;
    if (clientData.age > 75) risk += 0.1;
    return Math.min(risk, 1.0);
  }

  private calculateSkillMatch(skills: string[], clientId: string): number {
    // Simplified skill matching logic
    const requiredSkills = ['dementia care', 'mobility assistance', 'medication management'];
    const matches = requiredSkills.filter(skill => skills?.includes(skill)).length;
    return matches / requiredSkills.length;
  }

  private calculateProximityScore(staffLocation: any, clientId: string): number {
    // Simplified proximity calculation
    return Math.random() * 0.4 + 0.6; // 0.6 to 1.0
  }

  private calculateAvailabilityScore(schedule: any): number {
    // Simplified availability calculation
    return Math.random() * 0.3 + 0.7; // 0.7 to 1.0
  }

  private calculateExperienceScore(experience: number): number {
    if (experience > 5) return 1.0;
    if (experience > 3) return 0.8;
    if (experience > 1) return 0.6;
    return 0.4;
  }

  private calculateSpecializationMatch(specialization: string, clientId: string): number {
    // Simplified specialization matching
    const clientNeeds = ['geriatric', 'dementia', 'palliative'];
    return clientNeeds.includes(specialization) ? 1.0 : 0.5;
  }

  private identifyStrengths(factors: any): string[] {
    const strengths = [];
    if (factors.skillMatch > 0.8) strengths.push('Excellent skill match');
    if (factors.proximity > 0.8) strengths.push('Close proximity');
    if (factors.experience > 0.8) strengths.push('Highly experienced');
    if (factors.languageMatch === 1.0) strengths.push('Language match');
    return strengths;
  }

  private identifyConcerns(factors: any): string[] {
    const concerns = [];
    if (factors.availability < 0.5) concerns.push('Limited availability');
    if (factors.proximity < 0.5) concerns.push('Long travel distance');
    if (factors.skillMatch < 0.5) concerns.push('Skill gaps identified');
    return concerns;
  }
}

// Create singleton instance
export const aiRecommendationsService = new AIRecommendationsService();