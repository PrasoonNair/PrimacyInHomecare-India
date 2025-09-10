export type UserRole = 'SUPER_ADMIN' | 'FRANCHISE_ADMIN' | 'BRANCH_MANAGER' | 'DISTRICT_MANAGER' | 'CARE_COORDINATOR' | 'CAREGIVER' | 'FAMILY_MEMBER' | 'FINANCE';

export interface Suggestion {
  id: string;
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: 'efficiency' | 'compliance' | 'growth' | 'cost' | 'quality' | 'risk';
  impact: string;
  actionItems: string[];
  estimatedSavings?: string;
  implementationTime?: string;
  icon?: string;
}

interface RoleMetrics {
  efficiency: number;
  compliance: number;
  utilization: number;
  satisfaction: number;
  costPerformance: number;
}

class SuggestionsService {
  private analyzeMetrics(role: UserRole): RoleMetrics {
    // Simulate metrics analysis based on role
    const baseMetrics = {
      efficiency: 76,
      compliance: 88,
      utilization: 78,
      satisfaction: 82,
      costPerformance: 74
    };
    
    return baseMetrics;
  }

  public getSuggestionsForRole(role: UserRole): Suggestion[] {
    const metrics = this.analyzeMetrics(role);
    const suggestions: Suggestion[] = [];

    // Super Admin Suggestions
    if (role === 'SUPER_ADMIN') {
      suggestions.push(
        {
          id: 'sa-1',
          title: 'Implement Enterprise Resource Planning (ERP) Integration',
          description: 'Integrate with SAP or Oracle for seamless financial and operational data flow',
          priority: 'high',
          category: 'efficiency',
          impact: 'Reduce manual data entry by 80%, save 15 hours weekly',
          actionItems: [
            'Evaluate ERP integration options',
            'Map data flow requirements',
            'Plan phased implementation',
            'Train finance team on new workflows'
          ],
          estimatedSavings: '₹2.5L monthly',
          implementationTime: '6-8 weeks',
          icon: 'database'
        },
        {
          id: 'sa-2',
          title: 'Deploy Predictive Analytics for Demand Forecasting',
          description: 'Use ML models to predict client demand patterns across regions',
          priority: 'high',
          category: 'growth',
          impact: 'Improve resource planning accuracy by 45%',
          actionItems: [
            'Collect 6 months historical data',
            'Deploy predictive models',
            'Create demand dashboard',
            'Adjust staffing proactively'
          ],
          estimatedSavings: '₹1.8L monthly',
          implementationTime: '4 weeks',
          icon: 'trending-up'
        },
        {
          id: 'sa-3',
          title: 'Establish Centralized Command Center',
          description: 'Create 24/7 monitoring hub for all operations across India',
          priority: 'critical',
          category: 'quality',
          impact: 'Reduce incident response time by 70%',
          actionItems: [
            'Set up monitoring infrastructure',
            'Deploy real-time dashboards',
            'Establish SOP for incidents',
            'Train command center staff'
          ],
          estimatedSavings: '₹3.2L monthly',
          implementationTime: '8 weeks',
          icon: 'monitor'
        }
      );
    }

    // Franchise Admin Suggestions
    if (role === 'FRANCHISE_ADMIN') {
      suggestions.push(
        {
          id: 'fa-1',
          title: 'Optimize Territory Coverage with Heat Mapping',
          description: 'Use geographic analytics to identify underserved areas in your franchise',
          priority: 'high',
          category: 'growth',
          impact: 'Increase client base by 25% in 3 months',
          actionItems: [
            'Map current client distribution',
            'Identify coverage gaps',
            'Plan expansion strategy',
            'Allocate resources to new areas'
          ],
          estimatedSavings: '₹85K monthly',
          implementationTime: '2 weeks',
          icon: 'map-pin'
        },
        {
          id: 'fa-2',
          title: 'Implement Automated Staff Scheduling',
          description: 'Deploy AI scheduling to optimize staff allocation across branches',
          priority: 'critical',
          category: 'efficiency',
          impact: 'Save 3 hours daily on scheduling, reduce overtime by 40%',
          actionItems: [
            'Configure scheduling rules',
            'Import staff availability',
            'Set up auto-assignment',
            'Monitor and adjust'
          ],
          estimatedSavings: '₹65K monthly',
          implementationTime: '1 week',
          icon: 'calendar'
        },
        {
          id: 'fa-3',
          title: 'Launch Customer Loyalty Program',
          description: 'Implement rewards system to improve retention and referrals',
          priority: 'medium',
          category: 'growth',
          impact: 'Increase retention by 30%, generate 20+ referrals monthly',
          actionItems: [
            'Design loyalty tiers',
            'Set up rewards catalog',
            'Create referral incentives',
            'Launch marketing campaign'
          ],
          estimatedSavings: '₹45K monthly (from retention)',
          implementationTime: '3 weeks',
          icon: 'gift'
        }
      );
    }

    // Branch Manager Suggestions
    if (role === 'BRANCH_MANAGER') {
      suggestions.push(
        {
          id: 'bm-1',
          title: 'Reduce Staff Turnover with Engagement Program',
          description: 'Implement recognition and development initiatives',
          priority: 'high',
          category: 'quality',
          impact: 'Reduce turnover from 28% to 15%, save on recruitment',
          actionItems: [
            'Launch monthly recognition awards',
            'Create skill development paths',
            'Implement flexible scheduling',
            'Regular one-on-one meetings'
          ],
          estimatedSavings: '₹35K monthly',
          implementationTime: '2 weeks',
          icon: 'award'
        },
        {
          id: 'bm-2',
          title: 'Optimize Client Visit Routes',
          description: 'Reorganize daily routes to minimize travel time',
          priority: 'high',
          category: 'efficiency',
          impact: 'Save 90 minutes daily per caregiver',
          actionItems: [
            'Map all client locations',
            'Create zone-based assignments',
            'Implement route optimization',
            'Track travel metrics'
          ],
          estimatedSavings: '₹25K monthly',
          implementationTime: '1 week',
          icon: 'navigation'
        },
        {
          id: 'bm-3',
          title: 'Digital Documentation Adoption',
          description: 'Transition remaining paper forms to digital',
          priority: 'critical',
          category: 'compliance',
          impact: 'Ensure 100% compliance, save 2 hours daily',
          actionItems: [
            'Identify remaining paper forms',
            'Train staff on digital tools',
            'Phase out paper gradually',
            'Monitor adoption rates'
          ],
          estimatedSavings: '₹15K monthly',
          implementationTime: '2 weeks',
          icon: 'file-digital'
        }
      );
    }

    // District Manager Suggestions
    if (role === 'DISTRICT_MANAGER') {
      suggestions.push(
        {
          id: 'dm-1',
          title: 'Cross-Branch Resource Sharing',
          description: 'Implement system for sharing staff between nearby branches',
          priority: 'high',
          category: 'efficiency',
          impact: 'Reduce agency staff costs by 60%',
          actionItems: [
            'Map staff skills across branches',
            'Create sharing protocols',
            'Set up coordination system',
            'Track sharing metrics'
          ],
          estimatedSavings: '₹55K monthly',
          implementationTime: '2 weeks',
          icon: 'users'
        },
        {
          id: 'dm-2',
          title: 'Standardize Best Practices',
          description: 'Document and deploy top performing branch practices district-wide',
          priority: 'medium',
          category: 'quality',
          impact: 'Improve overall performance by 20%',
          actionItems: [
            'Identify top performers',
            'Document their practices',
            'Create training materials',
            'Roll out district-wide'
          ],
          estimatedSavings: '₹40K monthly',
          implementationTime: '3 weeks',
          icon: 'book-open'
        }
      );
    }

    // Care Coordinator Suggestions
    if (role === 'CARE_COORDINATOR') {
      suggestions.push(
        {
          id: 'cc-1',
          title: 'Implement Care Plan Templates',
          description: 'Use standardized templates for common conditions',
          priority: 'high',
          category: 'efficiency',
          impact: 'Reduce plan creation time by 70%',
          actionItems: [
            'Create condition-specific templates',
            'Build template library',
            'Train on customization',
            'Track time savings'
          ],
          estimatedSavings: '2 hours daily',
          implementationTime: '1 week',
          icon: 'clipboard'
        },
        {
          id: 'cc-2',
          title: 'Family Communication Portal',
          description: 'Enable families to track care progress online',
          priority: 'medium',
          category: 'quality',
          impact: 'Reduce call volume by 40%, improve satisfaction',
          actionItems: [
            'Set up family accounts',
            'Enable progress sharing',
            'Create update schedules',
            'Gather feedback'
          ],
          estimatedSavings: '3 hours daily',
          implementationTime: '2 weeks',
          icon: 'share'
        }
      );
    }

    // Caregiver Suggestions
    if (role === 'CAREGIVER') {
      suggestions.push(
        {
          id: 'cg-1',
          title: 'Mobile App Training Completion',
          description: 'Complete advanced features training for better efficiency',
          priority: 'high',
          category: 'efficiency',
          impact: 'Save 30 minutes daily on documentation',
          actionItems: [
            'Complete voice-to-text module',
            'Learn photo documentation',
            'Master quick templates',
            'Practice offline mode'
          ],
          implementationTime: '2 days',
          icon: 'smartphone'
        },
        {
          id: 'cg-2',
          title: 'Skill Certification Opportunity',
          description: 'Get certified in specialized care areas',
          priority: 'medium',
          category: 'growth',
          impact: 'Increase earning potential by ₹5K monthly',
          actionItems: [
            'Choose specialization area',
            'Complete online modules',
            'Pass certification exam',
            'Update profile'
          ],
          implementationTime: '2 weeks',
          icon: 'certificate'
        }
      );
    }

    // Finance Team Suggestions
    if (role === 'FINANCE') {
      suggestions.push(
        {
          id: 'fn-1',
          title: 'Automate Invoice Reconciliation',
          description: 'Implement OCR and AI for automatic invoice matching',
          priority: 'critical',
          category: 'efficiency',
          impact: 'Reduce processing time by 75%',
          actionItems: [
            'Deploy OCR system',
            'Set up matching rules',
            'Configure exceptions handling',
            'Monitor accuracy'
          ],
          estimatedSavings: '₹45K monthly',
          implementationTime: '3 weeks',
          icon: 'receipt'
        },
        {
          id: 'fn-2',
          title: 'Real-time Financial Dashboard',
          description: 'Create live P&L and cash flow monitoring',
          priority: 'high',
          category: 'efficiency',
          impact: 'Enable instant financial decisions',
          actionItems: [
            'Connect data sources',
            'Build dashboard views',
            'Set up alerts',
            'Train finance team'
          ],
          estimatedSavings: '₹30K monthly',
          implementationTime: '2 weeks',
          icon: 'chart-bar'
        }
      );
    }

    // Add common suggestions based on metrics
    if (metrics.efficiency < 80) {
      suggestions.push({
        id: 'common-eff',
        title: 'Process Automation Opportunity',
        description: 'Multiple manual processes identified for automation',
        priority: 'high',
        category: 'efficiency',
        impact: `Improve efficiency from ${metrics.efficiency}% to 90%+`,
        actionItems: [
          'Identify repetitive tasks',
          'Prioritize by impact',
          'Implement automation',
          'Measure improvements'
        ],
        estimatedSavings: '₹20K monthly',
        implementationTime: '4 weeks',
        icon: 'cpu'
      });
    }

    if (metrics.compliance < 95) {
      suggestions.push({
        id: 'common-comp',
        title: 'Compliance Gap Alert',
        description: 'Address compliance issues before audit',
        priority: 'critical',
        category: 'compliance',
        impact: 'Achieve 100% compliance, avoid penalties',
        actionItems: [
          'Review compliance checklist',
          'Address documentation gaps',
          'Update expired certifications',
          'Schedule compliance training'
        ],
        implementationTime: '1 week',
        icon: 'shield'
      });
    }

    return suggestions;
  }

  public getPrioritySuggestions(role: UserRole, limit: number = 3): Suggestion[] {
    const allSuggestions = this.getSuggestionsForRole(role);
    
    // Sort by priority and return top N
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
    return allSuggestions
      .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
      .slice(0, limit);
  }

  public getQuickWins(role: UserRole): Suggestion[] {
    const allSuggestions = this.getSuggestionsForRole(role);
    
    // Filter for quick implementation (2 weeks or less)
    return allSuggestions.filter(s => {
      const time = s.implementationTime || '';
      return time.includes('1 week') || time.includes('2 weeks') || time.includes('days');
    });
  }

  public getCategorySuggestions(role: UserRole, category: Suggestion['category']): Suggestion[] {
    const allSuggestions = this.getSuggestionsForRole(role);
    return allSuggestions.filter(s => s.category === category);
  }
}

export const suggestionsService = new SuggestionsService();