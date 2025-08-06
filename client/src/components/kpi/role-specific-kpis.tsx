// Role-specific KPI definitions and data
export interface KPIMetric {
  id: string;
  title: string;
  value: number;
  target: number;
  unit: string;
  period: string;
  trend: {
    direction: 'up' | 'down' | 'stable';
    percentage: number;
    period: string;
  };
  status: 'excellent' | 'good' | 'warning' | 'critical';
  category: 'operational' | 'financial' | 'quality' | 'efficiency';
  description: string;
}

// General Manager KPIs
export const getGeneralManagerKPIs = (): KPIMetric[] => [
  {
    id: 'gm_revenue_growth',
    title: 'Revenue Growth',
    value: 12.8,
    target: 15.0,
    unit: '%',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 3.2, period: 'last month' },
    status: 'good',
    category: 'financial',
    description: 'Year-over-year revenue growth across all districts'
  },
  {
    id: 'gm_district_performance',
    title: 'District Performance Index',
    value: 87.5,
    target: 90.0,
    unit: '/100',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 2.1, period: 'last month' },
    status: 'good',
    category: 'operational',
    description: 'Composite score of all district performance metrics'
  },
  {
    id: 'gm_referral_sla',
    title: 'Referral SLA Compliance',
    value: 98.5,
    target: 95.0,
    unit: '%',
    period: 'Weekly',
    trend: { direction: 'up', percentage: 1.8, period: 'last week' },
    status: 'excellent',
    category: 'efficiency',
    description: '24-hour referral assignment compliance rate'
  },
  {
    id: 'gm_staff_utilization',
    title: 'Cross-District Staff Utilization',
    value: 82.3,
    target: 85.0,
    unit: '%',
    period: 'Weekly',
    trend: { direction: 'down', percentage: 2.5, period: 'last week' },
    status: 'warning',
    category: 'operational',
    description: 'Average staff utilization across all districts'
  },
  {
    id: 'gm_client_satisfaction',
    title: 'Overall Client Satisfaction',
    value: 4.6,
    target: 4.5,
    unit: '/5',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 4.3, period: 'last month' },
    status: 'excellent',
    category: 'quality',
    description: 'Average client satisfaction rating system-wide'
  },
  {
    id: 'gm_cost_per_client',
    title: 'Cost Per Client',
    value: 8450,
    target: 9000,
    unit: '₹',
    period: 'Monthly',
    trend: { direction: 'down', percentage: 6.1, period: 'last month' },
    status: 'excellent',
    category: 'financial',
    description: 'Average monthly cost per active client'
  },
  {
    id: 'gm_system_uptime',
    title: 'System Uptime',
    value: 99.7,
    target: 99.5,
    unit: '%',
    period: 'Monthly',
    trend: { direction: 'stable', percentage: 0.1, period: 'last month' },
    status: 'excellent',
    category: 'operational',
    description: 'Healthcare management system availability'
  },
  {
    id: 'gm_regulatory_compliance',
    title: 'Regulatory Compliance',
    value: 96.2,
    target: 98.0,
    unit: '%',
    period: 'Quarterly',
    trend: { direction: 'up', percentage: 1.5, period: 'last quarter' },
    status: 'warning',
    category: 'quality',
    description: 'Healthcare regulation compliance score'
  }
];

// Administrator KPIs
export const getAdministratorKPIs = (district?: string): KPIMetric[] => [
  {
    id: 'admin_referral_processing',
    title: 'Referral Processing Time',
    value: 18,
    target: 24,
    unit: 'hrs',
    period: 'Weekly',
    trend: { direction: 'down', percentage: 12.5, period: 'last week' },
    status: 'excellent',
    category: 'efficiency',
    description: 'Average time from referral receipt to assignment'
  },
  {
    id: 'admin_care_team_utilization',
    title: 'Care Team Utilization',
    value: 89.2,
    target: 85.0,
    unit: '%',
    period: 'Weekly',
    trend: { direction: 'up', percentage: 3.7, period: 'last week' },
    status: 'excellent',
    category: 'operational',
    description: `Care team capacity utilization in ${district || 'your district'}`
  },
  {
    id: 'admin_assessment_quality',
    title: 'Assessment Quality Score',
    value: 92.8,
    target: 90.0,
    unit: '/100',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 2.3, period: 'last month' },
    status: 'excellent',
    category: 'quality',
    description: 'Quality assessment of completed care assessments'
  },
  {
    id: 'admin_client_onboarding',
    title: 'Client Onboarding Time',
    value: 3.2,
    target: 3.0,
    unit: 'days',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 6.7, period: 'last month' },
    status: 'warning',
    category: 'efficiency',
    description: 'Average time from referral to first care visit'
  },
  {
    id: 'admin_invoice_accuracy',
    title: 'Invoice Accuracy',
    value: 97.5,
    target: 98.0,
    unit: '%',
    period: 'Monthly',
    trend: { direction: 'down', percentage: 0.8, period: 'last month' },
    status: 'good',
    category: 'financial',
    description: 'Percentage of invoices processed without errors'
  },
  {
    id: 'admin_staff_retention',
    title: 'Staff Retention Rate',
    value: 94.1,
    target: 92.0,
    unit: '%',
    period: 'Quarterly',
    trend: { direction: 'up', percentage: 1.9, period: 'last quarter' },
    status: 'excellent',
    category: 'operational',
    description: 'Quarterly staff retention rate in district'
  },
  {
    id: 'admin_emergency_response',
    title: 'Emergency Response Time',
    value: 45,
    target: 60,
    unit: 'min',
    period: 'Weekly',
    trend: { direction: 'down', percentage: 15.3, period: 'last week' },
    status: 'excellent',
    category: 'efficiency',
    description: 'Average response time for emergency care requests'
  },
  {
    id: 'admin_care_plan_adherence',
    title: 'Care Plan Adherence',
    value: 86.7,
    target: 90.0,
    unit: '%',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 4.2, period: 'last month' },
    status: 'warning',
    category: 'quality',
    description: 'Client adherence to prescribed care plans'
  }
];

// Implementor KPIs
export const getImplementorKPIs = (): KPIMetric[] => [
  {
    id: 'impl_assessment_completion',
    title: 'Assessment Completion Rate',
    value: 96.3,
    target: 95.0,
    unit: '%',
    period: 'Weekly',
    trend: { direction: 'up', percentage: 2.1, period: 'last week' },
    status: 'excellent',
    category: 'efficiency',
    description: 'Percentage of assessments completed on time'
  },
  {
    id: 'impl_client_satisfaction',
    title: 'Client Satisfaction Score',
    value: 4.7,
    target: 4.5,
    unit: '/5',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 4.4, period: 'last month' },
    status: 'excellent',
    category: 'quality',
    description: 'Average client satisfaction with assessment process'
  },
  {
    id: 'impl_care_package_acceptance',
    title: 'Care Package Acceptance',
    value: 89.3,
    target: 85.0,
    unit: '%',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 3.8, period: 'last month' },
    status: 'excellent',
    category: 'quality',
    description: 'Percentage of recommended care packages accepted by clients'
  },
  {
    id: 'impl_avg_assessment_time',
    title: 'Average Assessment Time',
    value: 2.3,
    target: 2.5,
    unit: 'hrs',
    period: 'Weekly',
    trend: { direction: 'down', percentage: 8.0, period: 'last week' },
    status: 'excellent',
    category: 'efficiency',
    description: 'Average time spent per comprehensive assessment'
  },
  {
    id: 'impl_documentation_quality',
    title: 'Documentation Quality',
    value: 93.8,
    target: 90.0,
    unit: '/100',
    period: 'Monthly',
    trend: { direction: 'up', percentage: 1.6, period: 'last month' },
    status: 'excellent',
    category: 'quality',
    description: 'Quality score for assessment documentation'
  },
  {
    id: 'impl_follow_up_compliance',
    title: 'Follow-up Compliance',
    value: 87.5,
    target: 90.0,
    unit: '%',
    period: 'Monthly',
    trend: { direction: 'down', percentage: 2.8, period: 'last month' },
    status: 'warning',
    category: 'operational',
    description: 'Timely completion of required follow-up assessments'
  },
  {
    id: 'impl_care_plan_effectiveness',
    title: 'Care Plan Effectiveness',
    value: 91.2,
    target: 88.0,
    unit: '%',
    period: 'Quarterly',
    trend: { direction: 'up', percentage: 5.1, period: 'last quarter' },
    status: 'excellent',
    category: 'quality',
    description: 'Percentage of care plans achieving target outcomes'
  },
  {
    id: 'impl_client_health_improvement',
    title: 'Client Health Improvement',
    value: 78.6,
    target: 75.0,
    unit: '%',
    period: 'Quarterly',
    trend: { direction: 'up', percentage: 6.3, period: 'last quarter' },
    status: 'excellent',
    category: 'quality',
    description: 'Percentage of clients showing measurable health improvements'
  }
];

// KPI calculation utilities
export const calculateKPIStatus = (value: number, target: number, isHigherBetter: boolean = true): KPIMetric['status'] => {
  const percentage = (value / target) * 100;
  
  if (isHigherBetter) {
    if (percentage >= 105) return 'excellent';
    if (percentage >= 95) return 'good';
    if (percentage >= 85) return 'warning';
    return 'critical';
  } else {
    if (percentage <= 95) return 'excellent';
    if (percentage <= 105) return 'good';
    if (percentage <= 115) return 'warning';
    return 'critical';
  }
};

export const getKPITrendDirection = (currentValue: number, previousValue: number): 'up' | 'down' | 'stable' => {
  const difference = currentValue - previousValue;
  const threshold = Math.abs(currentValue * 0.01); // 1% threshold
  
  if (Math.abs(difference) <= threshold) return 'stable';
  return difference > 0 ? 'up' : 'down';
};

export const formatKPIValue = (value: number, unit: string): string => {
  if (unit === '₹') {
    if (value >= 100000) {
      return `₹${(value / 100000).toFixed(1)}L`;
    } else if (value >= 1000) {
      return `₹${(value / 1000).toFixed(1)}K`;
    }
    return `₹${value.toFixed(0)}`;
  }
  
  if (unit === '%') {
    return `${value.toFixed(1)}%`;
  }
  
  if (unit === '/5' || unit === '/100') {
    return value.toFixed(1);
  }
  
  return value.toFixed(1);
};