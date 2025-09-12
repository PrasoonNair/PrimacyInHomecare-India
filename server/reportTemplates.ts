// Predefined Report Templates for the Healthcare Care Management System
// This module provides comprehensive report templates for different stakeholder needs

import { storage } from "./storage";
import { InsertReportTemplate } from "@shared/schema";

// Executive Summary Report Template
const executiveReportTemplate: Omit<InsertReportTemplate, "createdBy"> = {
  name: "Executive Satisfaction Summary",
  code: "EXEC_SUMMARY",
  description: "High-level executive overview of satisfaction metrics across all stakeholders",
  reportType: "executive",
  category: "satisfaction",
  targetAudience: "executives",
  
  template: {
    format: "pdf",
    layout: "executive",
    sections: [
      {
        id: "exec_overview",
        title: "Executive Summary",
        type: "summary",
        config: {
          includeTrends: true,
          includeComparisons: true,
          highlightCritical: true
        },
        order: 1
      },
      {
        id: "key_metrics",
        title: "Key Performance Indicators",
        type: "chart",
        config: {
          chartTypes: ["gauge", "trend", "comparison"],
          metrics: ["overall_satisfaction", "nps", "response_rate", "critical_alerts"],
          showTargets: true,
          showBenchmarks: true
        },
        order: 2
      },
      {
        id: "stakeholder_overview",
        title: "Stakeholder Satisfaction Overview",
        type: "chart",
        config: {
          chartType: "multi_bar",
          segmentBy: ["client", "family", "staff", "stakeholder"],
          includeNPS: true,
          timeComparison: "month_over_month"
        },
        order: 3
      },
      {
        id: "critical_insights",
        title: "Critical Issues & Opportunities",
        type: "insights",
        config: {
          priorityLevel: ["critical", "high"],
          maxItems: 5,
          includeRecommendations: true,
          showImpact: true
        },
        order: 4
      },
      {
        id: "strategic_recommendations",
        title: "Strategic Action Items",
        type: "recommendations",
        config: {
          timeframe: "strategic",
          maxRecommendations: 3,
          includeROI: true,
          showImplementationTimeline: true
        },
        order: 5
      }
    ],
    styling: {
      branding: true,
      colorScheme: "executive",
      logoUrl: "/assets/company-logo.png",
      customCSS: "executive-report.css"
    }
  },

  dataConfig: {
    surveyTypes: ["client", "family", "staff", "stakeholder"],
    dateRange: {
      type: "relative",
      period: "monthly",
      customDays: 30
    },
    filters: {
      responseThreshold: 5
    },
    aggregation: {
      groupBy: ["respondent_type", "branch", "district"],
      metrics: ["satisfaction", "nps", "response_rate", "completion_rate", "trends"],
      calculations: ["average", "median", "trends", "percentiles"]
    }
  },

  analyticsConfig: {
    enableAIInsights: true,
    insightTypes: ["trends", "anomalies", "predictions", "recommendations"],
    sentimentAnalysis: true,
    benchmarking: {
      enabled: true,
      compareWith: ["industry", "historical", "organization"]
    },
    alertThresholds: {
      satisfaction: { min: 6.0, max: 10.0 },
      nps: { min: 30 },
      responseRate: { min: 60 },
      alertSeverity: "high"
    }
  },

  isActive: true,
  version: 1
};

// Departmental Report Template
const departmentalReportTemplate: Omit<InsertReportTemplate, "createdBy"> = {
  name: "Department Performance Analysis",
  code: "DEPT_ANALYSIS",
  description: "Detailed analysis of satisfaction metrics by department with actionable insights",
  reportType: "departmental",
  category: "satisfaction",
  targetAudience: "managers",
  
  template: {
    format: "pdf",
    layout: "detailed",
    sections: [
      {
        id: "dept_summary",
        title: "Department Overview",
        type: "summary",
        config: {
          includeStaffCount: true,
          includeClientCount: true,
          departmentMetrics: true,
          comparisonPeriod: "last_month"
        },
        order: 1
      },
      {
        id: "satisfaction_breakdown",
        title: "Satisfaction Score Breakdown",
        type: "chart",
        config: {
          chartType: "stacked_bar",
          groupBy: "service_type",
          showTrends: true,
          includePeerComparison: true,
          timeRange: "3_months"
        },
        order: 2
      },
      {
        id: "client_feedback",
        title: "Client Satisfaction Analysis",
        type: "table",
        config: {
          includeComments: true,
          categorizeByTheme: true,
          showSentiment: true,
          highlowlightConcerns: true
        },
        order: 3
      },
      {
        id: "staff_performance",
        title: "Staff Satisfaction & Performance",
        type: "chart",
        config: {
          chartType: "scatter_plot",
          xAxis: "satisfaction_score",
          yAxis: "performance_rating",
          showCorrelation: true,
          includeTraining: true
        },
        order: 4
      },
      {
        id: "improvement_areas",
        title: "Areas for Improvement",
        type: "insights",
        config: {
          focusOn: "low_scoring",
          includeRootCause: true,
          showImpactAnalysis: true,
          priorityMatrix: true
        },
        order: 5
      },
      {
        id: "action_plan",
        title: "Recommended Action Plan",
        type: "recommendations",
        config: {
          timeframe: "operational",
          includeOwnership: true,
          showTimeline: true,
          trackableMetrics: true
        },
        order: 6
      },
      {
        id: "detailed_data",
        title: "Detailed Response Data",
        type: "raw_data",
        config: {
          includeRawScores: true,
          anonymizePersonalData: true,
          exportToExcel: true
        },
        order: 7
      }
    ],
    styling: {
      branding: true,
      colorScheme: "departmental",
      logoUrl: "/assets/company-logo.png"
    }
  },

  dataConfig: {
    surveyTypes: ["client", "staff"],
    dateRange: {
      type: "relative",
      period: "monthly",
      customDays: 30
    },
    filters: {
      responseThreshold: 3
    },
    aggregation: {
      groupBy: ["branch", "service_type", "staff_role"],
      metrics: ["satisfaction", "nps", "response_rate", "completion_rate", "trends"],
      calculations: ["average", "distribution", "trends"]
    }
  },

  analyticsConfig: {
    enableAIInsights: true,
    insightTypes: ["trends", "anomalies", "recommendations"],
    sentimentAnalysis: true,
    benchmarking: {
      enabled: true,
      compareWith: ["peer_branches", "historical", "organization"]
    },
    alertThresholds: {
      satisfaction: { min: 5.5, max: 10.0 },
      nps: { min: 20 },
      responseRate: { min: 50 },
      alertSeverity: "medium"
    }
  },

  isActive: true,
  version: 1
};

// Quarterly Comprehensive Report Template
const quarterlyReportTemplate: Omit<InsertReportTemplate, "createdBy"> = {
  name: "Quarterly Satisfaction Review",
  code: "QUARTERLY_REVIEW",
  description: "Comprehensive quarterly analysis with trends, benchmarks, and strategic insights",
  reportType: "quarterly",
  category: "trends",
  targetAudience: "executives",
  
  template: {
    format: "powerpoint",
    layout: "presentation",
    sections: [
      {
        id: "quarter_executive_summary",
        title: "Quarterly Executive Summary",
        type: "summary",
        config: {
          includeYearOverYear: true,
          quarterComparison: true,
          keyAchievements: true,
          challengesOvercome: true
        },
        order: 1
      },
      {
        id: "quarterly_metrics",
        title: "Quarterly Performance Metrics",
        type: "chart",
        config: {
          chartType: "dashboard",
          metrics: ["satisfaction_trend", "nps_progression", "response_rates", "completion_rates"],
          showQuarterlyGoals: true,
          includeForecasting: true
        },
        order: 2
      },
      {
        id: "stakeholder_journey",
        title: "Stakeholder Journey Analysis",
        type: "chart",
        config: {
          chartType: "journey_map",
          trackTouchpoints: true,
          showSatisfactionByStage: true,
          identifyFriction: true
        },
        order: 3
      },
      {
        id: "geographic_analysis",
        title: "Regional & Branch Performance",
        type: "chart",
        config: {
          chartType: "geographic_heatmap",
          showByRegion: true,
          includeBranchRankings: true,
          identifyBestPractices: true
        },
        order: 4
      },
      {
        id: "service_line_analysis",
        title: "Service Line Performance",
        type: "chart",
        config: {
          chartType: "service_matrix",
          showROI: true,
          includeCapacityMetrics: true,
          identifyGrowthOpportunities: true
        },
        order: 5
      },
      {
        id: "competitive_benchmarking",
        title: "Industry Benchmarking",
        type: "chart",
        config: {
          chartType: "benchmark_comparison",
          includeIndustryStandards: true,
          showMarketPosition: true,
          identifyCompetitiveAdvantages: true
        },
        order: 6
      },
      {
        id: "quarterly_insights",
        title: "Key Insights & Learnings",
        type: "insights",
        config: {
          includeDataScience: true,
          showCorrelations: true,
          identifyPatterns: true,
          predictiveInsights: true
        },
        order: 7
      },
      {
        id: "strategic_initiatives",
        title: "Strategic Initiatives & Roadmap",
        type: "recommendations",
        config: {
          timeframe: "strategic",
          includeInvestmentRequired: true,
          showExpectedROI: true,
          quarterlyMilestones: true
        },
        order: 8
      }
    ],
    styling: {
      branding: true,
      colorScheme: "quarterly",
      logoUrl: "/assets/company-logo.png",
      customCSS: "quarterly-presentation.css"
    }
  },

  dataConfig: {
    surveyTypes: ["client", "family", "staff", "stakeholder"],
    dateRange: {
      type: "fixed",
      period: "quarterly"
    },
    filters: {
      responseThreshold: 10
    },
    aggregation: {
      groupBy: ["franchise", "district", "branch", "respondent_type", "survey_type"],
      metrics: ["satisfaction", "nps", "response_rate", "completion_rate", "trends"],
      calculations: ["average", "median", "distribution", "percentiles", "trends"]
    }
  },

  analyticsConfig: {
    enableAIInsights: true,
    insightTypes: ["trends", "anomalies", "predictions", "recommendations"],
    sentimentAnalysis: true,
    benchmarking: {
      enabled: true,
      compareWith: ["industry", "organization", "historical", "peer_branches"]
    },
    alertThresholds: {
      satisfaction: { min: 7.0, max: 10.0 },
      nps: { min: 50 },
      responseRate: { min: 70 },
      alertSeverity: "high"
    }
  },

  isActive: true,
  version: 1
};

// Critical Alert Report Template
const alertReportTemplate: Omit<InsertReportTemplate, "createdBy"> = {
  name: "Critical Satisfaction Alert",
  code: "CRITICAL_ALERT",
  description: "Immediate alert for critical satisfaction issues requiring urgent attention",
  reportType: "alert",
  category: "action",
  targetAudience: "executives",
  
  template: {
    format: "html",
    layout: "dashboard",
    sections: [
      {
        id: "alert_summary",
        title: "Critical Alert Summary",
        type: "summary",
        config: {
          highlightCritical: true,
          showSeverityLevel: true,
          includeAffectedArea: true,
          showTimeframe: true
        },
        order: 1
      },
      {
        id: "impact_assessment",
        title: "Impact Assessment",
        type: "chart",
        config: {
          chartType: "impact_matrix",
          showAffectedStakeholders: true,
          quantifyImpact: true,
          showTrends: true
        },
        order: 2
      },
      {
        id: "root_cause",
        title: "Root Cause Analysis",
        type: "insights",
        config: {
          includeDataDrilldown: true,
          showCorrelatingFactors: true,
          identifyTriggers: true
        },
        order: 3
      },
      {
        id: "immediate_actions",
        title: "Immediate Action Required",
        type: "recommendations",
        config: {
          timeframe: "immediate",
          showOwnership: true,
          includeEscalationPath: true,
          trackableActions: true
        },
        order: 4
      },
      {
        id: "monitoring_plan",
        title: "Monitoring & Follow-up Plan",
        type: "recommendations",
        config: {
          includeCheckpoints: true,
          showMetricsToTrack: true,
          escalationTriggers: true
        },
        order: 5
      }
    ],
    styling: {
      branding: true,
      colorScheme: "alert",
      logoUrl: "/assets/company-logo.png",
      customCSS: "alert-report.css"
    }
  },

  dataConfig: {
    surveyTypes: ["client", "family", "staff", "stakeholder"],
    dateRange: {
      type: "relative",
      customDays: 7 // Last week's data
    },
    filters: {
      responseThreshold: 1 // Any response counts for alerts
    },
    aggregation: {
      groupBy: ["branch", "respondent_type", "survey_type"],
      metrics: ["satisfaction", "nps", "trends"],
      calculations: ["average", "trends"]
    }
  },

  analyticsConfig: {
    enableAIInsights: true,
    insightTypes: ["anomalies", "recommendations"],
    sentimentAnalysis: true,
    benchmarking: {
      enabled: false
    },
    alertThresholds: {
      satisfaction: { min: 0, max: 4.0 }, // Very low threshold for alerts
      nps: { min: -100, max: 0 }, // Negative NPS triggers alert
      responseRate: { min: 0 },
      alertSeverity: "critical"
    }
  },

  isActive: true,
  version: 1
};

// Custom Report Templates for specific Indian Healthcare Market needs
const indianHealthcareTemplate: Omit<InsertReportTemplate, "createdBy"> = {
  name: "Indian Healthcare Compliance Report",
  code: "INDIA_COMPLIANCE",
  description: "Specialized report addressing Indian healthcare regulations and cultural considerations",
  reportType: "custom",
  category: "comparative",
  targetAudience: "managers",
  
  template: {
    format: "excel",
    layout: "detailed",
    sections: [
      {
        id: "regulatory_compliance",
        title: "Healthcare Regulatory Compliance",
        type: "table",
        config: {
          includeAadhaarCompliance: true,
          showDPDPCompliance: true,
          trackConsentManagement: true
        },
        order: 1
      },
      {
        id: "cultural_sensitivity",
        title: "Cultural Sensitivity Metrics",
        type: "chart",
        config: {
          languagePreferences: true,
          religiousAccommodations: true,
          familyInvolvement: true,
          culturalCompetency: true
        },
        order: 2
      },
      {
        id: "regional_analysis",
        title: "Regional Performance Analysis",
        type: "chart",
        config: {
          stateWiseBreakdown: true,
          ruralUrbanComparison: true,
          economicFactors: true
        },
        order: 3
      },
      {
        id: "quality_indicators",
        title: "Healthcare Quality Indicators",
        type: "table",
        config: {
          clinicalOutcomes: true,
          patientSafety: true,
          infectionControl: true,
          medicationCompliance: true
        },
        order: 4
      }
    ],
    styling: {
      branding: true,
      colorScheme: "compliance",
      logoUrl: "/assets/company-logo.png"
    }
  },

  dataConfig: {
    surveyTypes: ["client", "family", "staff"],
    dateRange: {
      type: "relative",
      period: "monthly",
      customDays: 30
    },
    filters: {
      responseThreshold: 2,
      clientTypes: ["elderly", "chronic_care", "post_acute"]
    },
    aggregation: {
      groupBy: ["branch", "district", "client_type"],
      metrics: ["satisfaction", "compliance_score", "quality_metrics"],
      calculations: ["average", "distribution"]
    }
  },

  analyticsConfig: {
    enableAIInsights: true,
    insightTypes: ["trends", "recommendations"],
    sentimentAnalysis: true,
    benchmarking: {
      enabled: true,
      compareWith: ["industry", "historical"]
    },
    alertThresholds: {
      satisfaction: { min: 6.5, max: 10.0 },
      alertSeverity: "medium"
    }
  },

  isActive: true,
  version: 1
};

// Initialize all predefined report templates
export async function initializeReportTemplates(): Promise<void> {
  const systemUserId = 'system'; // In production, this should be a real system user ID
  
  const templates = [
    executiveReportTemplate,
    departmentalReportTemplate,
    quarterlyReportTemplate,
    alertReportTemplate,
    indianHealthcareTemplate
  ];

  console.log('Initializing predefined report templates...');

  for (const template of templates) {
    try {
      // Check if template already exists
      const existing = await storage.getReportTemplateByCode(template.code);
      
      if (!existing) {
        // Create new template
        const created = await storage.createReportTemplate({
          ...template,
          createdBy: systemUserId
        });
        console.log(`✓ Created report template: ${created.name} (${created.code})`);
      } else {
        // Update existing template if version is newer
        if (template.version > existing.version) {
          await storage.updateReportTemplate(existing.id, {
            ...template,
            updatedBy: systemUserId
          });
          console.log(`↗ Updated report template: ${template.name} (${template.code}) to version ${template.version}`);
        } else {
          console.log(`⚬ Template already exists: ${template.name} (${template.code})`);
        }
      }
    } catch (error) {
      console.error(`✗ Failed to create/update template ${template.code}:`, error);
    }
  }

  console.log('Report template initialization completed.');
}

// Utility function to get template recommendations based on user role and context
export function getRecommendedTemplates(userRole: string, context?: {
  isUrgent?: boolean;
  timeframe?: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  audience?: 'internal' | 'board' | 'regulatory';
}): string[] {
  const recommendations: string[] = [];

  // Executive-level recommendations
  if (['super-admin', 'org-admin', 'ceo', 'cmo'].includes(userRole)) {
    recommendations.push('EXEC_SUMMARY', 'QUARTERLY_REVIEW');
    
    if (context?.isUrgent) {
      recommendations.unshift('CRITICAL_ALERT');
    }
  }

  // Management-level recommendations
  if (['franchise-owner', 'district-manager', 'branch-manager'].includes(userRole)) {
    recommendations.push('DEPT_ANALYSIS');
    
    if (context?.timeframe === 'quarterly') {
      recommendations.push('QUARTERLY_REVIEW');
    }
  }

  // Compliance and quality teams
  if (['quality-manager', 'compliance-officer'].includes(userRole)) {
    recommendations.push('INDIA_COMPLIANCE');
  }

  // Default fallback
  if (recommendations.length === 0) {
    recommendations.push('DEPT_ANALYSIS');
  }

  return recommendations;
}

// Export template definitions for reference
export const TEMPLATE_DEFINITIONS = {
  executiveReportTemplate,
  departmentalReportTemplate,
  quarterlyReportTemplate,
  alertReportTemplate,
  indianHealthcareTemplate
};