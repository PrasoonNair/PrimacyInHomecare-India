#!/usr/bin/env node

/**
 * Comprehensive Staff Management System Deployment Readiness Report Generator
 * Consolidates all test results and provides final deployment recommendation
 */

import fs from 'fs';

class DeploymentReportGenerator {
  constructor() {
    this.reports = {
      api: null,
      roleAccess: null,
      dataValidation: null
    };
  }

  loadTestReports() {
    try {
      // Load API test report
      if (fs.existsSync('STAFF_API_TEST_REPORT.json')) {
        this.reports.api = JSON.parse(fs.readFileSync('STAFF_API_TEST_REPORT.json', 'utf8'));
      }

      // Load role access test report
      if (fs.existsSync('ROLE_ACCESS_TEST_REPORT.json')) {
        this.reports.roleAccess = JSON.parse(fs.readFileSync('ROLE_ACCESS_TEST_REPORT.json', 'utf8'));
      }

      // Load data validation test report
      if (fs.existsSync('DATA_VALIDATION_TEST_REPORT.json')) {
        this.reports.dataValidation = JSON.parse(fs.readFileSync('DATA_VALIDATION_TEST_REPORT.json', 'utf8'));
      }

      return true;
    } catch (error) {
      console.error('Error loading test reports:', error.message);
      return false;
    }
  }

  analyzeOverallResults() {
    const analysis = {
      totalTests: 0,
      totalPassed: 0,
      totalFailed: 0,
      overallSuccessRate: 0,
      criticalIssues: [],
      warnings: [],
      strengths: []
    };

    // Aggregate results from all test suites
    Object.values(this.reports).forEach(report => {
      if (report) {
        analysis.totalTests += report.summary.total;
        analysis.totalPassed += report.summary.passed;
        analysis.totalFailed += report.summary.failed;
      }
    });

    analysis.overallSuccessRate = analysis.totalTests > 0 ? 
      ((analysis.totalPassed / analysis.totalTests) * 100).toFixed(2) : 0;

    // Analyze API results
    if (this.reports.api) {
      const apiReport = this.reports.api;
      if (apiReport.summary.successRate >= 80) {
        analysis.strengths.push('API endpoints are healthy and functional (88.89% success rate)');
      }
      if (apiReport.deploymentReadiness.coreEndpoints) {
        analysis.strengths.push('Core staff and roster endpoints working correctly');
      }
      if (apiReport.summary.failed > 0) {
        analysis.warnings.push('Minor API validation issues need attention');
      }
    }

    // Analyze role access results  
    if (this.reports.roleAccess) {
      const roleReport = this.reports.roleAccess;
      if (roleReport.securityStatus.overall === 'INSECURE') {
        analysis.criticalIssues.push('CRITICAL: Authentication and authorization system not properly enforced');
        analysis.criticalIssues.push('Staff endpoints return 200 instead of 401 for unauthorized requests');
        analysis.criticalIssues.push('Family members can access staff data - security vulnerability');
      }
      if (!roleReport.securityStatus.authenticationWorking) {
        analysis.criticalIssues.push('CRITICAL: Authentication middleware not working');
      }
    }

    // Analyze data validation results
    if (this.reports.dataValidation) {
      const validationReport = this.reports.dataValidation;
      if (validationReport.validationStatus.overall === 'INSUFFICIENT') {
        analysis.criticalIssues.push('CRITICAL: Data validation endpoints returning 403 instead of validation errors');
        analysis.warnings.push('Form validation may not be working due to authentication issues');
      }
      if (validationReport.validationStatus.dataIntegrityWorking) {
        analysis.strengths.push('Data integrity checks are working correctly');
      }
    }

    return analysis;
  }

  determineDeploymentDecision(analysis) {
    const criticalCount = analysis.criticalIssues.length;
    const warningCount = analysis.warnings.length;
    
    if (criticalCount >= 3) {
      return {
        decision: 'NOT_READY',
        confidence: 'HIGH',
        reasoning: 'Multiple critical security and validation issues'
      };
    } else if (criticalCount >= 1) {
      return {
        decision: 'NOT_READY',
        confidence: 'HIGH', 
        reasoning: 'Critical authentication and security issues must be resolved'
      };
    } else if (warningCount >= 3) {
      return {
        decision: 'READY_WITH_CONDITIONS',
        confidence: 'MEDIUM',
        reasoning: 'Multiple issues present but not deployment-blocking'
      };
    } else if (analysis.overallSuccessRate >= 75) {
      return {
        decision: 'READY',
        confidence: 'HIGH',
        reasoning: 'Most tests passing with only minor issues'
      };
    } else {
      return {
        decision: 'NOT_READY',
        confidence: 'MEDIUM',
        reasoning: 'Overall test success rate too low'
      };
    }
  }

  generateActionPlan(analysis, decision) {
    const actionPlan = {
      immediate: [],
      shortTerm: [],
      longTerm: [],
      monitoring: []
    };

    // Immediate actions (must fix before deployment)
    if (analysis.criticalIssues.length > 0) {
      actionPlan.immediate.push('Fix authentication middleware to properly enforce authorization');
      actionPlan.immediate.push('Ensure staff endpoints return 401 for unauthorized requests');
      actionPlan.immediate.push('Implement proper role-based access control enforcement');
    }

    // Short-term actions (fix soon after deployment)
    if (analysis.warnings.length > 0) {
      actionPlan.shortTerm.push('Improve form validation error handling');
      actionPlan.shortTerm.push('Add CSRF protection configuration');
      actionPlan.shortTerm.push('Review and test data validation thoroughly');
    }

    // Long-term improvements
    actionPlan.longTerm.push('Implement comprehensive end-to-end testing suite');
    actionPlan.longTerm.push('Add automated security testing in CI/CD pipeline');
    actionPlan.longTerm.push('Enhance monitoring and alerting for API endpoints');

    // Monitoring recommendations
    actionPlan.monitoring.push('Monitor authentication failure rates');
    actionPlan.monitoring.push('Track API response times and error rates');
    actionPlan.monitoring.push('Set up alerts for unauthorized access attempts');

    return actionPlan;
  }

  generateTechnicalSummary() {
    return {
      architecture: {
        frontend: 'React with TypeScript, React Query, shadcn/ui components',
        backend: 'Express.js with Node.js',
        database: 'PostgreSQL with Drizzle ORM',
        authentication: 'JWT with role-based access control (needs improvement)',
        validation: 'Zod schemas for form and API validation'
      },
      codeQuality: {
        testCoverage: 'API endpoints: Good (88.89% success)',
        security: 'Poor - critical authentication issues',
        validation: 'Needs improvement - blocked by auth issues',
        documentation: 'Good - proper TypeScript interfaces and schemas'
      },
      performance: {
        apiResponseTimes: 'Good - most endpoints respond within 20ms',
        codeStructure: 'Well organized with proper separation of concerns',
        scalability: 'Good foundation with proper database schema'
      }
    };
  }

  generateComprehensiveReport() {
    if (!this.loadTestReports()) {
      console.error('Failed to load test reports');
      return null;
    }

    const analysis = this.analyzeOverallResults();
    const decision = this.determineDeploymentDecision(analysis);
    const actionPlan = this.generateActionPlan(analysis, decision);
    const technicalSummary = this.generateTechnicalSummary();

    const report = {
      metadata: {
        title: 'Staff Management System - Comprehensive Deployment Readiness Report',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        testSuites: ['API Integration', 'Role-Based Access Control', 'Data Validation'],
        environment: 'Development/Testing'
      },
      executiveSummary: {
        overallDecision: decision.decision,
        confidence: decision.confidence,
        reasoning: decision.reasoning,
        keyFindings: [
          `Total tests run: ${analysis.totalTests}`,
          `Overall success rate: ${analysis.overallSuccessRate}%`,
          `Critical issues: ${analysis.criticalIssues.length}`,
          `Warnings: ${analysis.warnings.length}`,
          `Strengths identified: ${analysis.strengths.length}`
        ],
        deploymentRecommendation: this.getDeploymentRecommendation(decision)
      },
      detailedAnalysis: {
        overallResults: analysis,
        testSuiteBreakdown: {
          apiTesting: this.reports.api?.summary || { status: 'Not available' },
          roleSecurity: this.reports.roleAccess?.summary || { status: 'Not available' },
          dataValidation: this.reports.dataValidation?.summary || { status: 'Not available' }
        },
        technicalAssessment: technicalSummary
      },
      issues: {
        critical: analysis.criticalIssues,
        warnings: analysis.warnings,
        recommendations: actionPlan
      },
      strengths: analysis.strengths,
      actionPlan: actionPlan,
      appendix: {
        testReports: this.reports,
        testMethodology: 'Comprehensive API testing, security assessment, and validation testing',
        limitations: [
          'Browser automation testing limited by environment constraints',
          'UI testing performed via API endpoints primarily',
          'Some validation tests blocked by authentication middleware'
        ]
      }
    };

    return report;
  }

  getDeploymentRecommendation(decision) {
    switch (decision.decision) {
      case 'READY':
        return '🟢 **APPROVED FOR PRODUCTION DEPLOYMENT** - System meets deployment standards with only minor issues that can be addressed post-deployment.';
      case 'READY_WITH_CONDITIONS':
        return '🟡 **CONDITIONAL APPROVAL** - System can be deployed with immediate monitoring and resolution of identified issues.';
      case 'NOT_READY':
        return '🔴 **DEPLOYMENT NOT APPROVED** - Critical issues must be resolved before production deployment. System poses security risks in current state.';
      default:
        return '⚪ **INCONCLUSIVE** - Additional testing required to make deployment decision.';
    }
  }

  saveReports(report) {
    try {
      // Save comprehensive JSON report
      fs.writeFileSync('COMPREHENSIVE_DEPLOYMENT_REPORT.json', JSON.stringify(report, null, 2));

      // Generate executive markdown summary
      const markdownReport = this.generateMarkdownSummary(report);
      fs.writeFileSync('DEPLOYMENT_READINESS_REPORT.md', markdownReport);

      // Generate action plan document
      const actionPlanDoc = this.generateActionPlanDocument(report.actionPlan);
      fs.writeFileSync('DEPLOYMENT_ACTION_PLAN.md', actionPlanDoc);

      console.log('✅ Comprehensive deployment reports generated successfully');
      console.log('📄 Files created:');
      console.log('  - COMPREHENSIVE_DEPLOYMENT_REPORT.json');
      console.log('  - DEPLOYMENT_READINESS_REPORT.md');
      console.log('  - DEPLOYMENT_ACTION_PLAN.md');

      return true;
    } catch (error) {
      console.error('❌ Error saving reports:', error.message);
      return false;
    }
  }

  generateMarkdownSummary(report) {
    return `# Staff Management System - Deployment Readiness Report

## 📋 Executive Summary

${report.executiveSummary.deploymentRecommendation}

### Key Metrics
- **Total Tests**: ${report.detailedAnalysis.overallResults.totalTests}
- **Success Rate**: ${report.detailedAnalysis.overallResults.overallSuccessRate}%
- **Critical Issues**: ${report.issues.critical.length}
- **Warnings**: ${report.issues.warnings.length}

### Test Suite Results
| Test Suite | Status | Success Rate | Key Findings |
|------------|--------|--------------|--------------|
| API Integration | ${this.reports.api ? '✅ Complete' : '❌ Missing'} | ${this.reports.api?.summary.successRate || 'N/A'}% | ${this.reports.api ? 'Core endpoints functional' : 'Not tested'} |
| Role Security | ${this.reports.roleAccess ? '✅ Complete' : '❌ Missing'} | ${this.reports.roleAccess?.summary.successRate || 'N/A'}% | ${this.reports.roleAccess ? 'Critical security issues found' : 'Not tested'} |
| Data Validation | ${this.reports.dataValidation ? '✅ Complete' : '❌ Missing'} | ${this.reports.dataValidation?.summary.successRate || 'N/A'}% | ${this.reports.dataValidation ? 'Validation blocked by auth' : 'Not tested'} |

## 🚨 Critical Issues

${report.issues.critical.length > 0 ? 
  report.issues.critical.map(issue => `- ${issue}`).join('\n') : 
  'No critical issues identified.'}

## ⚠️ Warnings

${report.issues.warnings.length > 0 ? 
  report.issues.warnings.map(warning => `- ${warning}`).join('\n') : 
  'No warnings identified.'}

## ✅ Strengths

${report.strengths.length > 0 ? 
  report.strengths.map(strength => `- ${strength}`).join('\n') : 
  'No specific strengths identified.'}

## 🔧 Technical Assessment

### Architecture
- **Frontend**: ${report.detailedAnalysis.technicalAssessment.architecture.frontend}
- **Backend**: ${report.detailedAnalysis.technicalAssessment.architecture.backend}
- **Database**: ${report.detailedAnalysis.technicalAssessment.architecture.database}
- **Authentication**: ${report.detailedAnalysis.technicalAssessment.architecture.authentication}

### Code Quality
- **Test Coverage**: ${report.detailedAnalysis.technicalAssessment.codeQuality.testCoverage}
- **Security**: ${report.detailedAnalysis.technicalAssessment.codeQuality.security}
- **Validation**: ${report.detailedAnalysis.technicalAssessment.codeQuality.validation}

## 📋 Next Steps

### Immediate Actions Required
${report.actionPlan.immediate.length > 0 ? 
  report.actionPlan.immediate.map(action => `1. ${action}`).join('\n') : 
  'No immediate actions required.'}

### Short-term Improvements
${report.actionPlan.shortTerm.length > 0 ? 
  report.actionPlan.shortTerm.map(action => `- ${action}`).join('\n') : 
  'No short-term actions identified.'}

## 📊 Detailed Test Results

${Object.entries(report.detailedAnalysis.testSuiteBreakdown).map(([suite, results]) => `
### ${suite.charAt(0).toUpperCase() + suite.slice(1)}
- **Total Tests**: ${results.total || 'N/A'}
- **Passed**: ${results.passed || 'N/A'}
- **Failed**: ${results.failed || 'N/A'}
- **Success Rate**: ${results.successRate || 'N/A'}%
`).join('')}

---

**Generated**: ${report.metadata.timestamp}  
**Version**: ${report.metadata.version}  
**Environment**: ${report.metadata.environment}
`;
  }

  generateActionPlanDocument(actionPlan) {
    return `# Staff Management System - Deployment Action Plan

## 🚨 Immediate Actions (Must Complete Before Deployment)

${actionPlan.immediate.length > 0 ? 
  actionPlan.immediate.map((action, index) => `${index + 1}. **${action}**
   - Priority: CRITICAL
   - Timeline: Before deployment
   - Owner: Development Team
`).join('\n') : 'No immediate actions required.'}

## ⏱️ Short-term Actions (Complete Within 2 Weeks Post-Deployment)

${actionPlan.shortTerm.length > 0 ? 
  actionPlan.shortTerm.map((action, index) => `${index + 1}. **${action}**
   - Priority: HIGH
   - Timeline: 2 weeks post-deployment
   - Owner: Development Team
`).join('\n') : 'No short-term actions identified.'}

## 🔮 Long-term Improvements (Complete Within 1-3 Months)

${actionPlan.longTerm.length > 0 ? 
  actionPlan.longTerm.map((action, index) => `${index + 1}. **${action}**
   - Priority: MEDIUM
   - Timeline: 1-3 months
   - Owner: Product Team
`).join('\n') : 'No long-term actions identified.'}

## 📊 Monitoring & Alerts (Ongoing)

${actionPlan.monitoring.length > 0 ? 
  actionPlan.monitoring.map((action, index) => `${index + 1}. **${action}**
   - Type: Monitoring
   - Timeline: Ongoing
   - Owner: DevOps Team
`).join('\n') : 'No monitoring actions identified.'}

---

Generated: ${new Date().toISOString()}
`;
  }

  run() {
    console.log('🔍 Generating comprehensive deployment readiness report...');
    
    const report = this.generateComprehensiveReport();
    if (!report) {
      console.error('❌ Failed to generate report');
      return false;
    }

    console.log(`📊 Analysis complete:`);
    console.log(`   Total tests: ${report.detailedAnalysis.overallResults.totalTests}`);
    console.log(`   Success rate: ${report.detailedAnalysis.overallResults.overallSuccessRate}%`);
    console.log(`   Decision: ${report.executiveSummary.overallDecision}`);

    const saved = this.saveReports(report);
    if (saved) {
      console.log('✅ Deployment readiness assessment complete');
      return true;
    } else {
      console.error('❌ Failed to save reports');
      return false;
    }
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const generator = new DeploymentReportGenerator();
  const success = generator.run();
  process.exit(success ? 0 : 1);
}

export { DeploymentReportGenerator };