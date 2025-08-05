import { db } from "./db";
import { users, clients, referrals } from "@shared/schema";
import { desc, gte } from "drizzle-orm";

// Simple AI-Powered Insights Generator for Healthcare Management
// Production-ready version with fallback analytics

export interface HealthcareInsight {
  id: string;
  type: 'trend' | 'prediction' | 'recommendation' | 'alert' | 'summary';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  actionItems: string[];
  metrics?: Record<string, number>;
  generatedAt: Date;
}

export interface InsightRequest {
  timeframe: 'day' | 'week' | 'month';
  focusArea: 'operations' | 'clients' | 'staff' | 'all';
  district?: string;
}

class HealthcareInsightsGenerator {
  // Generate comprehensive healthcare insights
  async generateInsights(request: InsightRequest): Promise<HealthcareInsight[]> {
    try {
      const data = await this.gatherSystemData(request.timeframe);
      const insights: HealthcareInsight[] = [];

      // Add operational insights
      insights.push(...await this.generateOperationalInsights(data, request));
      
      // Add staffing insights
      insights.push(...await this.generateStaffingInsights(data, request));
      
      // Add client care insights
      insights.push(...await this.generateClientCareInsights(data, request));
      
      // Add system summary
      insights.push(await this.generateSystemSummary(data, request));

      return insights;
    } catch (error) {
      console.error("Error generating healthcare insights:", error);
      throw new Error("Failed to generate insights");
    }
  }

  // Gather system data for analysis
  private async gatherSystemData(timeframe: string) {
    const now = new Date();
    let timeFilter: Date;

    switch (timeframe) {
      case 'day':
        timeFilter = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        timeFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        timeFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        timeFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    const [allUsers, allClients, recentReferrals] = await Promise.all([
      db.select().from(users),
      db.select().from(clients),
      db.select().from(referrals).where(gte(referrals.createdAt, timeFilter)).orderBy(desc(referrals.createdAt))
    ]);

    return {
      timeFilter,
      allUsers,
      allClients,
      recentReferrals,
      usersByRole: this.groupByRole(allUsers),
      referralsByPriority: this.groupByPriority(recentReferrals),
      referralsByStatus: this.groupByStatus(recentReferrals)
    };
  }

  // Generate operational efficiency insights
  private async generateOperationalInsights(data: any, request: InsightRequest): Promise<HealthcareInsight[]> {
    const insights: HealthcareInsight[] = [];

    // Referral volume analysis
    const totalReferrals = data.recentReferrals.length;
    const highPriorityCount = data.referralsByPriority.high || 0;
    const highPriorityRatio = totalReferrals > 0 ? highPriorityCount / totalReferrals : 0;

    if (highPriorityRatio > 0.4) {
      insights.push({
        id: `insight_high_priority_${Date.now()}`,
        type: 'alert',
        title: 'High Volume of Priority Referrals',
        description: `${Math.round(highPriorityRatio * 100)}% of recent referrals are high priority (${highPriorityCount}/${totalReferrals}). This indicates increased care complexity or system strain.`,
        priority: 'high',
        confidence: 0.9,
        actionItems: [
          'Review resource allocation for priority cases',
          'Assess care team capacity and availability',
          'Implement enhanced triage protocols',
          'Consider temporary staffing augmentation'
        ],
        metrics: {
          totalReferrals,
          highPriorityCount,
          highPriorityRatio: Math.round(highPriorityRatio * 100)
        },
        generatedAt: new Date()
      });
    }

    // Response time analysis
    const completedReferrals = data.recentReferrals.filter((r: any) => r.status === 'completed');
    if (completedReferrals.length > 0) {
      const avgResponseTime = this.calculateAverageResponseTime(completedReferrals);
      if (avgResponseTime > 48) { // More than 48 hours
        insights.push({
          id: `insight_response_time_${Date.now()}`,
          type: 'recommendation',
          title: 'Opportunity for Response Time Improvement',
          description: `Average referral response time is ${Math.round(avgResponseTime)} hours. Industry best practice is 24-48 hours for optimal patient outcomes.`,
          priority: 'medium',
          confidence: 0.8,
          actionItems: [
            'Streamline initial assessment processes',
            'Implement automated referral routing',
            'Enhance care team coordination tools',
            'Review and optimize workflow bottlenecks'
          ],
          metrics: {
            averageResponseHours: Math.round(avgResponseTime),
            completedReferrals: completedReferrals.length,
            targetResponseHours: 36
          },
          generatedAt: new Date()
        });
      }
    }

    return insights;
  }

  // Generate staffing and resource insights
  private async generateStaffingInsights(data: any, request: InsightRequest): Promise<HealthcareInsight[]> {
    const insights: HealthcareInsight[] = [];

    const careStaff = (data.usersByRole.care_team_member || 0) + (data.usersByRole.implementor || 0);
    const activeClients = data.allClients.length;
    const clientToStaffRatio = careStaff > 0 ? activeClients / careStaff : 0;

    // Staffing ratio analysis
    if (clientToStaffRatio > 15) {
      insights.push({
        id: `insight_staffing_${Date.now()}`,
        type: 'recommendation',
        title: 'Staffing Optimization Opportunity',
        description: `Current client-to-staff ratio is ${clientToStaffRatio.toFixed(1)}:1. Optimal healthcare delivery typically requires 10-12:1 ratio for quality care.`,
        priority: clientToStaffRatio > 20 ? 'high' : 'medium',
        confidence: 0.85,
        actionItems: [
          'Recruit additional care team members',
          'Optimize staff scheduling and assignments',
          'Implement care team efficiency programs',
          'Consider part-time or contract staff augmentation'
        ],
        metrics: {
          currentRatio: Math.round(clientToStaffRatio * 10) / 10,
          targetRatio: 12,
          totalCareStaff: careStaff,
          activeClients
        },
        generatedAt: new Date()
      });
    }

    // Staff distribution analysis
    const totalStaff = Object.values(data.usersByRole).reduce((sum: number, count) => sum + (count as number), 0);
    const adminStaff = (data.usersByRole.administrator || 0) + (data.usersByRole.general_manager || 0);
    const adminRatio = totalStaff > 0 ? adminStaff / totalStaff : 0;

    if (adminRatio > 0.3) {
      insights.push({
        id: `insight_admin_ratio_${Date.now()}`,
        type: 'recommendation',
        title: 'Administrative Staff Distribution',
        description: `Administrative staff comprises ${Math.round(adminRatio * 100)}% of total workforce. Consider rebalancing toward direct care roles for improved client service.`,
        priority: 'low',
        confidence: 0.7,
        actionItems: [
          'Review administrative task efficiency',
          'Consider cross-training opportunities',
          'Evaluate automation of routine admin tasks',
          'Optimize role assignments for maximum care impact'
        ],
        metrics: {
          adminPercentage: Math.round(adminRatio * 100),
          recommendedAdminPercentage: 20,
          totalStaff,
          adminStaff
        },
        generatedAt: new Date()
      });
    }

    return insights;
  }

  // Generate client care insights
  private async generateClientCareInsights(data: any, request: InsightRequest): Promise<HealthcareInsight[]> {
    const insights: HealthcareInsight[] = [];

    // Medical condition analysis
    const clientsWithConditions = data.allClients.filter((c: any) => c.medicalConditions).length;
    const conditionCoverage = data.allClients.length > 0 ? clientsWithConditions / data.allClients.length : 0;

    if (conditionCoverage < 0.8) {
      insights.push({
        id: `insight_medical_data_${Date.now()}`,
        type: 'recommendation',
        title: 'Medical History Data Completeness',
        description: `${Math.round(conditionCoverage * 100)}% of client profiles have documented medical conditions. Complete medical histories enhance care planning and risk assessment.`,
        priority: 'medium',
        confidence: 0.8,
        actionItems: [
          'Implement medical history collection protocols',
          'Train staff on comprehensive intake procedures',
          'Create medical condition documentation templates',
          'Establish regular profile update workflows'
        ],
        metrics: {
          completionPercentage: Math.round(conditionCoverage * 100),
          targetPercentage: 95,
          totalClients: data.allClients.length,
          completeProfiles: clientsWithConditions
        },
        generatedAt: new Date()
      });
    }

    // Care continuity analysis
    const newReferrals = data.referralsByStatus.new || 0;
    const inProgressReferrals = data.referralsByStatus.in_progress || 0;
    const continuityRatio = data.recentReferrals.length > 0 ? (newReferrals + inProgressReferrals) / data.recentReferrals.length : 0;

    if (continuityRatio > 0.7) {
      insights.push({
        id: `insight_care_continuity_${Date.now()}`,
        type: 'trend',
        title: 'Active Care Engagement Trend',
        description: `${Math.round(continuityRatio * 100)}% of referrals are actively progressing through the care system. This indicates strong care engagement and effective case management.`,
        priority: 'low',
        confidence: 0.9,
        actionItems: [
          'Maintain current care coordination practices',
          'Document best practices for replication',
          'Monitor for potential capacity constraints',
          'Prepare for scaling successful approaches'
        ],
        metrics: {
          activeEngagementPercentage: Math.round(continuityRatio * 100),
          newReferrals,
          inProgressReferrals,
          totalReferrals: data.recentReferrals.length
        },
        generatedAt: new Date()
      });
    }

    return insights;
  }

  // Generate comprehensive system summary
  private async generateSystemSummary(data: any, request: InsightRequest): Promise<HealthcareInsight> {
    const totalUsers = data.allUsers.length;
    const totalClients = data.allClients.length;
    const totalReferrals = data.recentReferrals.length;
    const careStaff = (data.usersByRole.care_team_member || 0) + (data.usersByRole.implementor || 0);

    return {
      id: `summary_${Date.now()}`,
      type: 'summary',
      title: `Healthcare System Overview - ${request.timeframe.toUpperCase()}`,
      description: `Managing ${totalClients} active clients with ${careStaff} care staff members. System processed ${totalReferrals} referrals in the last ${request.timeframe}, maintaining operational efficiency across all care domains.`,
      priority: 'low',
      confidence: 1.0,
      actionItems: [
        'Continue monitoring system performance metrics',
        'Review insights for actionable opportunities',
        'Maintain focus on patient care quality',
        'Ensure staff wellness and capacity management'
      ],
      metrics: {
        totalUsers,
        totalClients,
        totalReferrals,
        careStaffCount: careStaff,
        clientToStaffRatio: careStaff > 0 ? Math.round((totalClients / careStaff) * 10) / 10 : 0,
        systemUtilization: Math.round((totalReferrals / Math.max(totalClients, 1)) * 100)
      },
      generatedAt: new Date()
    };
  }

  // Helper methods
  private groupByRole(users: any[]) {
    return users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private groupByPriority(referrals: any[]) {
    return referrals.reduce((acc, referral) => {
      acc[referral.priority] = (acc[referral.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private groupByStatus(referrals: any[]) {
    return referrals.reduce((acc, referral) => {
      acc[referral.status] = (acc[referral.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  private calculateAverageResponseTime(referrals: any[]): number {
    const responseTimes = referrals
      .filter(r => r.createdAt && r.updatedAt)
      .map(r => {
        const created = new Date(r.createdAt).getTime();
        const updated = new Date(r.updatedAt).getTime();
        return updated - created;
      });
    
    if (responseTimes.length === 0) return 0;
    
    const avgMs = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
    return avgMs / (1000 * 60 * 60); // Convert to hours
  }
}

export const healthcareInsights = new HealthcareInsightsGenerator();