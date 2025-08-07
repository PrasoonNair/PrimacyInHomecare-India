import OpenAI from "openai";
import { db } from "./db";
import { users, clients, referrals, alerts } from "@shared/schema";
import { and, desc, eq, gte } from "drizzle-orm";

// AI Insights Generator for Healthcare Management System
// Provides intelligent analytics and recommendations

interface HealthcareInsight {
  id: string;
  type: 'trend' | 'prediction' | 'recommendation' | 'alert' | 'summary';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  actionItems?: string[];
  relatedData?: any;
  generatedAt: Date;
}

interface InsightGenerationContext {
  timeframe: 'day' | 'week' | 'month' | 'quarter';
  focusArea: 'operations' | 'clients' | 'staff' | 'financial' | 'quality' | 'all';
  district?: string;
  includeRawData: boolean;
}

class AIInsightsGenerator {
  private openai: OpenAI | null = null;

  constructor() {
    // Initialize OpenAI only if API key is available
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ 
        apiKey: process.env.OPENAI_API_KEY 
      });
    }
  }

  private isAIEnabled(): boolean {
    return this.openai !== null;
  }

  // Generate comprehensive healthcare insights
  async generateInsights(context: InsightGenerationContext): Promise<HealthcareInsight[]> {
    try {
      // Gather healthcare data for analysis
      const data = await this.gatherHealthcareData(context);
      
      if (this.isAIEnabled()) {
        return await this.generateAIInsights(data, context);
      } else {
        return await this.generateRuleBasedInsights(data, context);
      }
    } catch (error) {
      console.error("Error generating healthcare insights:", error);
      throw new Error("Failed to generate insights");
    }
  }

  // Gather relevant healthcare data for analysis
  private async gatherHealthcareData(context: InsightGenerationContext) {
    const now = new Date();
    let timeFilter: Date;

    switch (context.timeframe) {
      case 'day':
        timeFilter = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        timeFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        timeFilter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case 'quarter':
        timeFilter = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      default:
        timeFilter = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    // Gather comprehensive healthcare data
    const [
      totalUsers,
      activeClients,
      recentReferrals,
      urgentAlerts,
      clientsByDistrict,
      referralsByPriority
    ] = await Promise.all([
      db.select().from(users),
      db.select().from(clients),
      db.select().from(referrals).where(gte(referrals.createdAt, timeFilter)).orderBy(desc(referrals.createdAt)),
      db.select().from(alerts).where(and(eq(alerts.status, 'active'), eq(alerts.severity, 'critical'))),
      this.getClientsByDistrict(context.district),
      this.getReferralsByPriority(timeFilter)
    ]);

    return {
      timeframe: context.timeframe,
      timeFilter,
      totalUsers: totalUsers.length,
      activeClients: activeClients.length,
      recentReferrals,
      urgentAlerts,
      clientsByDistrict,
      referralsByPriority,
      systemMetrics: {
        usersByRole: this.groupByRole(totalUsers),
        clientsWithMedicalConditions: activeClients.filter(c => c.medicalConditions).length,
        averageResponseTime: this.calculateAverageResponseTime(recentReferrals),
        criticalAlerts: urgentAlerts.length
      }
    };
  }

  // Generate AI-powered insights using OpenAI
  private async generateAIInsights(data: any, context: InsightGenerationContext): Promise<HealthcareInsight[]> {
    if (!this.openai) {
      throw new Error("OpenAI not initialized");
    }

    const prompt = this.buildHealthcareAnalysisPrompt(data, context);

    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
        messages: [
          {
            role: "system",
            content: "You are an expert healthcare analytics AI specializing in home care management systems. Analyze the provided healthcare data and generate actionable insights for administrators, care managers, and healthcare teams. Focus on patient outcomes, operational efficiency, and care quality improvements."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3, // Lower temperature for more consistent healthcare recommendations
        max_tokens: 2000
      });

      const aiResponse = JSON.parse(response.choices[0].message.content || "{}");
      return this.formatAIInsights(aiResponse, data);

    } catch (error) {
      console.error("OpenAI API error:", error);
      // Fallback to rule-based insights if AI fails
      return await this.generateRuleBasedInsights(data, context);
    }
  }

  // Generate rule-based insights (fallback when AI is not available)
  private async generateRuleBasedInsights(data: any, context: InsightGenerationContext): Promise<HealthcareInsight[]> {
    const insights: HealthcareInsight[] = [];

    // Operational Efficiency Insights
    if (data.recentReferrals.length > 0) {
      const highPriorityReferrals = data.recentReferrals.filter((r: any) => r.priority === 'high');
      if (highPriorityReferrals.length > data.recentReferrals.length * 0.3) {
        insights.push({
          id: `insight_high_priority_${Date.now()}`,
          type: 'alert',
          title: 'High Volume of Priority Referrals',
          description: `${highPriorityReferrals.length} high-priority referrals (${Math.round(highPriorityReferrals.length / data.recentReferrals.length * 100)}%) in the last ${context.timeframe}. This may indicate increased care complexity or system strain.`,
          priority: 'high',
          confidence: 0.9,
          actionItems: [
            'Review resource allocation for high-priority cases',
            'Consider expanding care team capacity',
            'Implement priority triage protocols'
          ],
          generatedAt: new Date()
        });
      }
    }

    // Staffing and Resource Insights
    const careStaff = data.systemMetrics.usersByRole.care_team_member || 0;
    const implementors = data.systemMetrics.usersByRole.implementor || 0;
    const clientToStaffRatio = data.activeClients / (careStaff + implementors);

    if (clientToStaffRatio > 15) {
      insights.push({
        id: `insight_staffing_${Date.now()}`,
        type: 'recommendation',
        title: 'Staffing Optimization Needed',
        description: `Client-to-staff ratio is ${clientToStaffRatio.toFixed(1)}:1, which may impact care quality. Recommended ratio is 10-12:1 for optimal care delivery.`,
        priority: 'medium',
        confidence: 0.85,
        actionItems: [
          'Recruit additional care team members',
          'Optimize staff scheduling',
          'Consider implementing care team efficiency programs'
        ],
        generatedAt: new Date()
      });
    }

    // Quality and Safety Insights
    if (data.urgentAlerts.length > 5) {
      insights.push({
        id: `insight_safety_${Date.now()}`,
        type: 'alert',
        title: 'Multiple Active Safety Alerts',
        description: `${data.urgentAlerts.length} active high-priority alerts require immediate attention. This may indicate systemic quality or safety concerns.`,
        priority: 'critical',
        confidence: 0.95,
        actionItems: [
          'Review all active alerts immediately',
          'Implement enhanced monitoring protocols',
          'Conduct safety assessment review'
        ],
        generatedAt: new Date()
      });
    }

    // Performance and Trend Insights
    insights.push({
      id: `insight_summary_${Date.now()}`,
      type: 'summary',
      title: `Healthcare Operations Summary - ${context.timeframe.toUpperCase()}`,
      description: `Managing ${data.activeClients} active clients with ${data.recentReferrals.length} new referrals. System shows ${data.systemMetrics.criticalAlerts} critical alerts requiring attention.`,
      priority: 'low',
      confidence: 1.0,
      relatedData: {
        totalClients: data.activeClients,
        newReferrals: data.recentReferrals.length,
        staffCount: careStaff + implementors,
        criticalAlerts: data.systemMetrics.criticalAlerts
      },
      generatedAt: new Date()
    });

    return insights;
  }

  // Build comprehensive prompt for AI analysis
  private buildHealthcareAnalysisPrompt(data: any, context: InsightGenerationContext): string {
    return `
Analyze the following healthcare management system data and provide actionable insights in JSON format.

HEALTHCARE DATA SUMMARY:
- Timeframe: ${context.timeframe}
- Total Active Clients: ${data.activeClients}
- Recent Referrals: ${data.recentReferrals.length}
- Critical Alerts: ${data.urgentAlerts.length}
- Staff Distribution: ${JSON.stringify(data.systemMetrics.usersByRole)}
- Focus Area: ${context.focusArea}

REFERRAL ANALYSIS:
- Total Referrals: ${data.recentReferrals.length}
- High Priority: ${data.recentReferrals.filter((r: any) => r.priority === 'high').length}
- Medium Priority: ${data.recentReferrals.filter((r: any) => r.priority === 'medium').length}
- Low Priority: ${data.recentReferrals.filter((r: any) => r.priority === 'low').length}

SYSTEM METRICS:
- Client-to-Staff Ratio: ${(data.activeClients / ((data.systemMetrics.usersByRole.care_team_member || 0) + (data.systemMetrics.usersByRole.implementor || 0))).toFixed(2)}
- Clients with Medical Conditions: ${data.systemMetrics.clientsWithMedicalConditions}
- Active High-Priority Alerts: ${data.urgentAlerts.length}

Please provide insights in the following JSON structure:
{
  "insights": [
    {
      "type": "trend|prediction|recommendation|alert|summary",
      "title": "Brief insight title",
      "description": "Detailed explanation of the insight",
      "priority": "low|medium|high|critical",
      "confidence": 0.0-1.0,
      "actionItems": ["specific action 1", "specific action 2"],
      "healthcareImpact": "patient care impact description"
    }
  ],
  "keyFindings": [
    "Most important finding 1",
    "Most important finding 2"
  ],
  "recommendations": [
    "Strategic recommendation 1",
    "Strategic recommendation 2"
  ]
}

Focus on:
1. Patient care quality and safety
2. Operational efficiency
3. Resource allocation
4. Risk identification
5. Performance optimization
`;
  }

  // Format AI response into standardized insights
  private formatAIInsights(aiResponse: any, data: any): HealthcareInsight[] {
    const insights: HealthcareInsight[] = [];

    if (aiResponse.insights) {
      aiResponse.insights.forEach((insight: any, index: number) => {
        insights.push({
          id: `ai_insight_${Date.now()}_${index}`,
          type: insight.type || 'recommendation',
          title: insight.title || 'AI-Generated Insight',
          description: insight.description || '',
          priority: insight.priority || 'medium',
          confidence: insight.confidence || 0.8,
          actionItems: insight.actionItems || [],
          relatedData: {
            healthcareImpact: insight.healthcareImpact,
            keyFindings: aiResponse.keyFindings,
            recommendations: aiResponse.recommendations
          },
          generatedAt: new Date()
        });
      });
    }

    return insights;
  }

  // Helper methods for data analysis
  private async getClientsByDistrict(district?: string) {
    if (district) {
      return await db.select().from(clients);
    }
    return await db.select().from(clients);
  }

  private async getReferralsByPriority(timeFilter: Date) {
    const referralList = await db.select().from(referrals).where(gte(referrals.createdAt, timeFilter));
    return {
      high: referralList.filter((r: any) => r.priority === 'high').length,
      medium: referralList.filter((r: any) => r.priority === 'medium').length,
      low: referralList.filter((r: any) => r.priority === 'low').length
    };
  }

  private groupByRole(users: any[]) {
    return users.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});
  }

  private calculateAverageResponseTime(referrals: any[]): number {
    if (referrals.length === 0) return 0;
    
    const responseTimes = referrals
      .filter(r => r.createdAt && r.updatedAt)
      .map(r => new Date(r.updatedAt).getTime() - new Date(r.createdAt).getTime());
    
    return responseTimes.length > 0 
      ? responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length / (1000 * 60 * 60) // Convert to hours
      : 0;
  }

  // Generate specific insight types
  async generatePatientRiskAssessment(clientId: string): Promise<HealthcareInsight[]> {
    try {
      const clientResult = await db.select({
        client: clients,
        user: users
      })
      .from(clients)
      .innerJoin(users, eq(clients.userId, users.id))
      .where(eq(clients.id, clientId))
      .limit(1);
      
      const clientReferrals = await db.select().from(referrals).where(eq(referrals.clientId, clientId));

      if (clientResult.length === 0) {
        throw new Error("Client not found");
      }

      const insights: HealthcareInsight[] = [];
      const { client: clientData, user: userData } = clientResult[0];

      // Risk assessment based on medical conditions and referral history
      const highRiskConditions = ['Heart Disease', 'Diabetes', 'COPD', 'Stroke', 'Cancer'];
      const hasHighRiskCondition = highRiskConditions.some(condition => 
        clientData.medicalConditions?.includes(condition)
      );

      if (hasHighRiskCondition) {
        insights.push({
          id: `risk_assessment_${clientId}_${Date.now()}`,
          type: 'prediction',
          title: 'High-Risk Patient Identified',
          description: `Patient ${userData.firstName || 'Unknown'} ${userData.lastName || ''} has high-risk medical conditions requiring enhanced monitoring and proactive care management.`,
          priority: 'high',
          confidence: 0.9,
          actionItems: [
            'Schedule regular health monitoring visits',
            'Implement preventive care protocols',
            'Ensure emergency contact availability',
            'Consider specialist consultations'
          ],
          relatedData: {
            medicalConditions: clientData.medicalConditions,
            referralCount: clientReferrals.length,
            lastReferral: clientReferrals[0]?.createdAt
          },
          generatedAt: new Date()
        });
      }

      return insights;
    } catch (error) {
      console.error("Error generating patient risk assessment:", error);
      throw error;
    }
  }
}

export const aiInsightsGenerator = new AIInsightsGenerator();
export { HealthcareInsight, InsightGenerationContext };