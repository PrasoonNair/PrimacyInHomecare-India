// AI Service Module for CMS India
// Provides AI-powered features across the application

interface AIAnalysisResult {
  confidence: number;
  predictions: any;
  recommendations: string[];
  insights: string[];
}

interface ClientRiskAssessment {
  riskLevel: 'low' | 'medium' | 'high';
  factors: string[];
  score: number;
  recommendations: string[];
}

interface StaffSchedulingRecommendation {
  staffId: string;
  matchScore: number;
  reasons: string[];
  availability: boolean;
}

interface CareInsight {
  category: string;
  insight: string;
  priority: 'low' | 'medium' | 'high';
  actionRequired: boolean;
}

class AIService {
  private apiKey: string | null = null;
  private useOpenAI: boolean = false;

  constructor() {
    // Check if OpenAI API key is available
    this.apiKey = import.meta.env.VITE_OPENAI_API_KEY || null;
    this.useOpenAI = !!this.apiKey;
  }

  // Client Risk Assessment
  async assessClientRisk(clientData: any): Promise<ClientRiskAssessment> {
    // Advanced risk assessment logic
    const age = clientData.age || 0;
    const conditions = clientData.medicalConditions || [];
    const recentIncidents = clientData.incidents || [];
    const compliance = clientData.medicationCompliance || 100;
    
    let riskScore = 0;
    const factors = [];
    const recommendations = [];

    // Age-based risk
    if (age > 80) {
      riskScore += 20;
      factors.push('Advanced age (80+)');
      recommendations.push('Increase monitoring frequency');
    } else if (age > 70) {
      riskScore += 10;
      factors.push('Senior age (70+)');
    }

    // Medical conditions
    if (conditions.includes('dementia') || conditions.includes('alzheimer')) {
      riskScore += 30;
      factors.push('Cognitive impairment');
      recommendations.push('Implement memory care protocols');
      recommendations.push('Consider specialized dementia training for caregivers');
    }

    if (conditions.includes('diabetes')) {
      riskScore += 15;
      factors.push('Diabetes management required');
      recommendations.push('Regular blood sugar monitoring');
    }

    if (conditions.includes('heart disease')) {
      riskScore += 20;
      factors.push('Cardiovascular conditions');
      recommendations.push('Monitor vital signs closely');
    }

    // Recent incidents
    if (recentIncidents.length > 2) {
      riskScore += 25;
      factors.push('Multiple recent incidents');
      recommendations.push('Review care plan immediately');
      recommendations.push('Consider additional safety measures');
    }

    // Medication compliance
    if (compliance < 80) {
      riskScore += 20;
      factors.push('Low medication compliance');
      recommendations.push('Implement medication reminder system');
      recommendations.push('Consider supervised medication administration');
    }

    // Determine risk level
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    if (riskScore >= 60) {
      riskLevel = 'high';
    } else if (riskScore >= 30) {
      riskLevel = 'medium';
    }

    return {
      riskLevel,
      factors,
      score: riskScore,
      recommendations
    };
  }

  // Predict Client Churn
  async predictChurn(clientData: any): Promise<number> {
    // Churn prediction based on multiple factors
    let churnProbability = 0;
    
    const satisfactionScore = clientData.satisfactionScore || 5;
    const engagementLevel = clientData.engagementLevel || 100;
    const complaintsCount = clientData.complaintsCount || 0;
    const missedVisits = clientData.missedVisits || 0;
    const paymentDelays = clientData.paymentDelays || 0;

    // Satisfaction impact
    if (satisfactionScore < 3) {
      churnProbability += 40;
    } else if (satisfactionScore < 4) {
      churnProbability += 20;
    }

    // Engagement impact
    if (engagementLevel < 50) {
      churnProbability += 30;
    } else if (engagementLevel < 70) {
      churnProbability += 15;
    }

    // Complaints impact
    churnProbability += Math.min(complaintsCount * 10, 30);

    // Missed visits impact
    churnProbability += Math.min(missedVisits * 5, 20);

    // Payment delays impact
    churnProbability += Math.min(paymentDelays * 8, 25);

    return Math.min(churnProbability, 95);
  }

  // Staff Performance Prediction
  async predictStaffPerformance(staffData: any): Promise<number> {
    // Predict future performance based on historical data
    const currentPerformance = staffData.performanceScore || 3;
    const attendanceRate = staffData.attendanceRate || 85;
    const trainingCompleted = staffData.completedTrainings || 0;
    const experience = staffData.experienceYears || 0;
    const clientFeedback = staffData.clientSatisfaction || 3;

    let predictedScore = currentPerformance;

    // Training impact
    if (trainingCompleted > 10) {
      predictedScore += 0.5;
    } else if (trainingCompleted > 5) {
      predictedScore += 0.3;
    }

    // Experience impact
    if (experience > 5) {
      predictedScore += 0.3;
    } else if (experience > 2) {
      predictedScore += 0.2;
    }

    // Attendance impact
    if (attendanceRate > 95) {
      predictedScore += 0.2;
    } else if (attendanceRate < 80) {
      predictedScore -= 0.3;
    }

    // Client feedback impact
    const feedbackDiff = clientFeedback - currentPerformance;
    predictedScore += feedbackDiff * 0.3;

    return Math.max(1, Math.min(5, predictedScore));
  }

  // Generate Care Recommendations
  async generateCareRecommendations(clientData: any): Promise<string[]> {
    const recommendations = [];
    const conditions = clientData.medicalConditions || [];
    const age = clientData.age || 0;
    const mobilityLevel = clientData.mobilityLevel || 'independent';
    
    // Condition-specific recommendations
    if (conditions.includes('dementia')) {
      recommendations.push('Establish consistent daily routines to reduce confusion');
      recommendations.push('Use visual cues and labels throughout living space');
      recommendations.push('Implement reality orientation therapy sessions');
      recommendations.push('Create a safe wandering path if needed');
    }

    if (conditions.includes('diabetes')) {
      recommendations.push('Monitor blood glucose levels before and after meals');
      recommendations.push('Ensure balanced diet with controlled carbohydrate intake');
      recommendations.push('Schedule regular foot care and inspection');
      recommendations.push('Maintain medication schedule for insulin/oral medications');
    }

    if (conditions.includes('arthritis')) {
      recommendations.push('Incorporate gentle range-of-motion exercises daily');
      recommendations.push('Apply heat therapy before activities, cold after');
      recommendations.push('Ensure adequate pain management strategies');
      recommendations.push('Adapt living environment for easier mobility');
    }

    // Age-specific recommendations
    if (age > 80) {
      recommendations.push('Increase fall prevention measures');
      recommendations.push('Monitor hydration levels closely');
      recommendations.push('Ensure adequate social interaction');
    }

    // Mobility-specific recommendations
    if (mobilityLevel === 'wheelchair') {
      recommendations.push('Perform regular pressure relief techniques');
      recommendations.push('Ensure wheelchair maintenance and proper fitting');
      recommendations.push('Adapt exercise routine for seated activities');
    } else if (mobilityLevel === 'limited') {
      recommendations.push('Use assistive devices consistently');
      recommendations.push('Practice balance exercises under supervision');
      recommendations.push('Clear pathways of obstacles');
    }

    return recommendations;
  }

  // Smart Staff Matching
  async matchStaffToClient(
    clientNeeds: any,
    availableStaff: any[]
  ): Promise<StaffSchedulingRecommendation[]> {
    const recommendations: StaffSchedulingRecommendation[] = [];

    for (const staff of availableStaff) {
      let matchScore = 50; // Base score
      const reasons = [];

      // Check specialization match
      const requiredSkills = clientNeeds.requiredSkills || [];
      const staffSpecializations = staff.specializations || [];
      
      const matchedSkills = requiredSkills.filter((skill: string) =>
        staffSpecializations.includes(skill)
      );

      if (matchedSkills.length > 0) {
        matchScore += matchedSkills.length * 15;
        reasons.push(`Matches ${matchedSkills.length} required specializations`);
      }

      // Language match
      if (clientNeeds.preferredLanguage && staff.languages?.includes(clientNeeds.preferredLanguage)) {
        matchScore += 20;
        reasons.push(`Speaks client's preferred language`);
      }

      // Experience with condition
      if (clientNeeds.primaryCondition && staff.experienceWith?.includes(clientNeeds.primaryCondition)) {
        matchScore += 25;
        reasons.push(`Experience with ${clientNeeds.primaryCondition}`);
      }

      // Gender preference
      if (clientNeeds.genderPreference && staff.gender === clientNeeds.genderPreference) {
        matchScore += 10;
        reasons.push('Matches gender preference');
      }

      // Performance score
      if (staff.performanceScore >= 4.5) {
        matchScore += 15;
        reasons.push('High performance rating');
      } else if (staff.performanceScore >= 4) {
        matchScore += 10;
        reasons.push('Good performance rating');
      }

      // Client satisfaction
      if (staff.clientSatisfaction >= 4.5) {
        matchScore += 10;
        reasons.push('Excellent client feedback');
      }

      recommendations.push({
        staffId: staff.id,
        matchScore: Math.min(100, matchScore),
        reasons,
        availability: staff.available || true
      });
    }

    // Sort by match score
    return recommendations.sort((a, b) => b.matchScore - a.matchScore);
  }

  // Generate Insights
  async generateInsights(data: any, type: string): Promise<CareInsight[]> {
    const insights: CareInsight[] = [];

    switch (type) {
      case 'client':
        // Client-specific insights
        if (data.missedMedications > 3) {
          insights.push({
            category: 'Medication',
            insight: 'Client has missed medications 3+ times this week. Consider medication reminder system or supervised administration.',
            priority: 'high',
            actionRequired: true
          });
        }

        if (data.satisfactionScore < 3) {
          insights.push({
            category: 'Satisfaction',
            insight: 'Client satisfaction is below acceptable levels. Schedule a care review meeting.',
            priority: 'high',
            actionRequired: true
          });
        }

        if (data.socialInteractionHours < 2) {
          insights.push({
            category: 'Social',
            insight: 'Limited social interaction detected. Consider group activities or companion visits.',
            priority: 'medium',
            actionRequired: false
          });
        }
        break;

      case 'staff':
        // Staff-specific insights
        if (data.overtimeHours > 10) {
          insights.push({
            category: 'Workload',
            insight: 'Staff member has excessive overtime. Review workload distribution.',
            priority: 'high',
            actionRequired: true
          });
        }

        if (data.trainingDue) {
          insights.push({
            category: 'Training',
            insight: 'Mandatory training is due. Schedule training session immediately.',
            priority: 'high',
            actionRequired: true
          });
        }

        if (data.performanceTrend === 'declining') {
          insights.push({
            category: 'Performance',
            insight: 'Performance showing downward trend. Consider support intervention.',
            priority: 'medium',
            actionRequired: true
          });
        }
        break;

      case 'operations':
        // Operational insights
        if (data.utilizationRate < 70) {
          insights.push({
            category: 'Efficiency',
            insight: 'Staff utilization below optimal levels. Review scheduling efficiency.',
            priority: 'medium',
            actionRequired: false
          });
        }

        if (data.pendingAssessments > 5) {
          insights.push({
            category: 'Compliance',
            insight: 'Multiple assessments pending completion. Prioritize to maintain compliance.',
            priority: 'high',
            actionRequired: true
          });
        }
        break;
    }

    return insights;
  }

  // Predict Resource Needs
  async predictResourceNeeds(historicalData: any): Promise<any> {
    // Analyze trends and predict future needs
    const currentStaffCount = historicalData.currentStaff || 50;
    const currentClientCount = historicalData.currentClients || 100;
    const growthRate = historicalData.monthlyGrowthRate || 0.05;
    
    const projectedClients = Math.round(currentClientCount * (1 + growthRate * 3));
    const staffClientRatio = currentStaffCount / currentClientCount;
    const projectedStaffNeeded = Math.round(projectedClients * staffClientRatio * 1.1); // 10% buffer
    
    return {
      threeMonthProjection: {
        clients: projectedClients,
        staffNeeded: projectedStaffNeeded,
        additionalStaffRequired: Math.max(0, projectedStaffNeeded - currentStaffCount)
      },
      recommendations: [
        projectedStaffNeeded > currentStaffCount 
          ? `Hire ${projectedStaffNeeded - currentStaffCount} additional staff members`
          : 'Current staffing levels adequate',
        'Focus on training for specialized care needs',
        'Consider automation for administrative tasks'
      ]
    };
  }

  // Natural Language Processing for Notes
  async analyzeNotes(notes: string): Promise<any> {
    // Simple keyword-based analysis for care notes
    const keywords = {
      urgent: ['urgent', 'emergency', 'critical', 'immediate', 'severe'],
      medical: ['pain', 'fever', 'swelling', 'bleeding', 'dizzy', 'nausea'],
      behavioral: ['aggressive', 'confused', 'anxious', 'depressed', 'agitated'],
      positive: ['improved', 'better', 'stable', 'good', 'excellent', 'happy']
    };

    const notesLower = notes.toLowerCase();
    const detectedIssues = [];
    let sentiment = 'neutral';
    let urgency = 'low';

    // Check for urgent keywords
    if (keywords.urgent.some(word => notesLower.includes(word))) {
      urgency = 'high';
      detectedIssues.push('Urgent attention required');
    }

    // Check for medical issues
    const medicalIssues = keywords.medical.filter(word => notesLower.includes(word));
    if (medicalIssues.length > 0) {
      detectedIssues.push(`Medical concerns: ${medicalIssues.join(', ')}`);
      urgency = urgency === 'low' ? 'medium' : urgency;
    }

    // Check for behavioral issues
    const behavioralIssues = keywords.behavioral.filter(word => notesLower.includes(word));
    if (behavioralIssues.length > 0) {
      detectedIssues.push(`Behavioral observations: ${behavioralIssues.join(', ')}`);
    }

    // Check sentiment
    if (keywords.positive.some(word => notesLower.includes(word))) {
      sentiment = 'positive';
    } else if (medicalIssues.length > 0 || behavioralIssues.length > 0) {
      sentiment = 'negative';
    }

    return {
      sentiment,
      urgency,
      detectedIssues,
      requiresFollowUp: urgency !== 'low' || detectedIssues.length > 0
    };
  }
}

// Export singleton instance
export const aiService = new AIService();

// Export types for use in components
export type {
  AIAnalysisResult,
  ClientRiskAssessment,
  StaffSchedulingRecommendation,
  CareInsight
};