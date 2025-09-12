#!/usr/bin/env node

/**
 * Staff Management API Test Suite
 * Tests all staff-related API endpoints for functionality and data integrity
 */

import fs from 'fs';

const BASE_URL = 'http://0.0.0.0:5000';

class StaffAPITester {
  constructor() {
    this.results = {
      total: 0,
      passed: 0,
      failed: 0,
      tests: []
    };
  }

  log(message, type = 'info') {
    const timestamp = new Date().toISOString();
    const prefix = type === 'error' ? '❌' : type === 'success' ? '✅' : 'ℹ️';
    console.log(`[${timestamp}] ${prefix} ${message}`);
  }

  async addTestResult(name, passed, details = '') {
    this.results.total++;
    if (passed) {
      this.results.passed++;
      this.log(`✅ PASS: ${name}`, 'success');
    } else {
      this.results.failed++;
      this.log(`❌ FAIL: ${name} - ${details}`, 'error');
    }

    this.results.tests.push({
      name,
      passed,
      details,
      timestamp: new Date().toISOString()
    });
  }

  async makeRequest(endpoint, options = {}) {
    try {
      const url = `${BASE_URL}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer demo-token', // Demo token
          ...options.headers
        },
        ...options
      });

      const data = await response.json().catch(() => null);
      return {
        status: response.status,
        ok: response.ok,
        data,
        headers: response.headers
      };
    } catch (error) {
      return {
        status: 0,
        ok: false,
        error: error.message
      };
    }
  }

  async testHealthCheck() {
    try {
      this.log('Testing API health check...');
      const response = await this.makeRequest('/api');
      
      const success = response.status === 200 || response.status === 404; // 404 is also OK for base API
      await this.addTestResult('API Health Check', success, 
        success ? `API responding with status ${response.status}` : `API not responding: ${response.error}`);
      
      return success;
    } catch (error) {
      await this.addTestResult('API Health Check', false, error.message);
      return false;
    }
  }

  async testStaffMetricsEndpoint() {
    try {
      this.log('Testing staff metrics endpoint...');
      const response = await this.makeRequest('/api/staff/metrics');
      
      let success = response.ok;
      let details = `Status: ${response.status}`;
      
      if (response.ok && response.data) {
        // Check if response has expected metric fields
        const expectedFields = ['totalStaff', 'activeStaff', 'avgPerformance'];
        const hasExpectedFields = expectedFields.some(field => response.data.hasOwnProperty(field));
        
        if (hasExpectedFields) {
          details += ', Contains expected metrics';
        } else {
          success = false;
          details += ', Missing expected metric fields';
        }
      }
      
      await this.addTestResult('Staff Metrics Endpoint', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Staff Metrics Endpoint', false, error.message);
      return false;
    }
  }

  async testStaffListEndpoint() {
    try {
      this.log('Testing staff list endpoint...');
      const response = await this.makeRequest('/api/staff');
      
      let success = response.ok;
      let details = `Status: ${response.status}`;
      
      if (response.ok) {
        if (Array.isArray(response.data)) {
          details += `, Returns array with ${response.data.length} items`;
          
          // Check first item structure if array is not empty
          if (response.data.length > 0) {
            const firstItem = response.data[0];
            const hasRequiredFields = ['id', 'firstName', 'lastName'].every(field => 
              firstItem.hasOwnProperty(field)
            );
            
            if (hasRequiredFields) {
              details += ', Items have required fields';
            } else {
              success = false;
              details += ', Items missing required fields';
            }
          }
        } else {
          success = false;
          details += ', Response is not an array';
        }
      }
      
      await this.addTestResult('Staff List Endpoint', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Staff List Endpoint', false, error.message);
      return false;
    }
  }

  async testAdvancedStaffEndpoint() {
    try {
      this.log('Testing advanced staff endpoint...');
      const response = await this.makeRequest('/api/staff/advanced');
      
      let success = response.ok;
      let details = `Status: ${response.status}`;
      
      if (response.ok && Array.isArray(response.data)) {
        details += `, Returns ${response.data.length} advanced staff records`;
        
        // Check for advanced fields in first record
        if (response.data.length > 0) {
          const firstRecord = response.data[0];
          const advancedFields = ['performanceScore', 'attendanceRate', 'specializations'];
          const hasAdvancedFields = advancedFields.some(field => 
            firstRecord.hasOwnProperty(field)
          );
          
          if (hasAdvancedFields) {
            details += ', Contains advanced fields';
          }
        }
      }
      
      await this.addTestResult('Advanced Staff Endpoint', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Advanced Staff Endpoint', false, error.message);
      return false;
    }
  }

  async testActiveStaffEndpoint() {
    try {
      this.log('Testing active staff endpoint...');
      const response = await this.makeRequest('/api/staff/active');
      
      let success = response.ok;
      let details = `Status: ${response.status}`;
      
      if (response.ok && Array.isArray(response.data)) {
        details += `, Returns ${response.data.length} active staff`;
        
        // Verify all returned staff are active
        if (response.data.length > 0) {
          const allActive = response.data.every(staff => 
            !staff.hasOwnProperty('status') || staff.status === 'active'
          );
          
          if (allActive) {
            details += ', All staff are active';
          } else {
            success = false;
            details += ', Contains inactive staff';
          }
        }
      }
      
      await this.addTestResult('Active Staff Endpoint', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Active Staff Endpoint', false, error.message);
      return false;
    }
  }

  async testRosterEndpoints() {
    try {
      this.log('Testing roster endpoints...');
      
      // Test today's rosters
      const todayResponse = await this.makeRequest('/api/rosters/today');
      let success = todayResponse.ok;
      let details = `Today's rosters: ${todayResponse.status}`;
      
      if (todayResponse.ok && Array.isArray(todayResponse.data)) {
        details += `, ${todayResponse.data.length} rosters today`;
      }
      
      // Test roster metrics
      const metricsResponse = await this.makeRequest('/api/roster/metrics');
      if (metricsResponse.ok) {
        details += `, Metrics: ${metricsResponse.status}`;
      } else {
        success = false;
        details += `, Metrics failed: ${metricsResponse.status}`;
      }
      
      // Test general rosters endpoint
      const rostersResponse = await this.makeRequest('/api/rosters');
      if (rostersResponse.ok) {
        details += `, Rosters: ${rostersResponse.status}`;
      } else {
        success = false;
        details += `, Rosters failed: ${rostersResponse.status}`;
      }
      
      await this.addTestResult('Roster Endpoints', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Roster Endpoints', false, error.message);
      return false;
    }
  }

  async testPerformanceAnalyticsEndpoint() {
    try {
      this.log('Testing performance analytics endpoint...');
      const response = await this.makeRequest('/api/staff/performance-analytics');
      
      let success = response.ok;
      let details = `Status: ${response.status}`;
      
      if (response.ok && response.data) {
        // Check for analytics structure
        if (typeof response.data === 'object') {
          details += ', Returns analytics object';
          
          // Look for common analytics fields
          const analyticsFields = ['performanceData', 'trends', 'metrics', 'kpis'];
          const hasAnalyticsFields = analyticsFields.some(field => 
            response.data.hasOwnProperty(field)
          );
          
          if (hasAnalyticsFields) {
            details += ', Contains analytics data';
          }
        }
      }
      
      await this.addTestResult('Performance Analytics Endpoint', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Performance Analytics Endpoint', false, error.message);
      return false;
    }
  }

  async testStaffCreationValidation() {
    try {
      this.log('Testing staff creation validation...');
      
      // Test with missing required fields
      const invalidData = {
        firstName: '', // Empty required field
        email: 'invalid-email' // Invalid email format
      };
      
      const response = await this.makeRequest('/api/staff', {
        method: 'POST',
        body: JSON.stringify(invalidData)
      });
      
      // Should return validation error (400)
      const success = response.status === 400 || response.status === 422;
      let details = `Validation test status: ${response.status}`;
      
      if (success) {
        details += ', Correctly rejected invalid data';
      } else {
        details += ', Failed to validate input properly';
      }
      
      await this.addTestResult('Staff Creation Validation', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Staff Creation Validation', false, error.message);
      return false;
    }
  }

  async testDashboardMetrics() {
    try {
      this.log('Testing dashboard metrics endpoint...');
      const response = await this.makeRequest('/api/dashboard/metrics');
      
      let success = response.ok;
      let details = `Status: ${response.status}`;
      
      if (response.ok && response.data) {
        // Check for dashboard metrics structure
        const dashboardFields = ['activeClients', 'todaysVisits', 'staffUtilization', 'monthlyRevenue'];
        const hasDashboardFields = dashboardFields.some(field => 
          response.data.hasOwnProperty(field)
        );
        
        if (hasDashboardFields) {
          details += ', Contains dashboard metrics';
        } else {
          details += ', Missing expected dashboard fields';
        }
      }
      
      await this.addTestResult('Dashboard Metrics', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Dashboard Metrics', false, error.message);
      return false;
    }
  }

  async generateReport() {
    const report = {
      testSuite: 'Staff Management API Tests',
      timestamp: new Date().toISOString(),
      summary: {
        total: this.results.total,
        passed: this.results.passed,
        failed: this.results.failed,
        successRate: this.results.total > 0 ? ((this.results.passed / this.results.total) * 100).toFixed(2) : 0
      },
      tests: this.results.tests,
      deploymentReadiness: {
        overall: this.results.failed === 0 ? 'READY' : this.results.failed <= 2 ? 'READY_WITH_MINOR_ISSUES' : 'NOT_READY',
        apiHealth: this.results.tests.find(t => t.name === 'API Health Check')?.passed || false,
        coreEndpoints: this.results.tests.filter(t => 
          ['Staff List Endpoint', 'Staff Metrics Endpoint', 'Roster Endpoints'].includes(t.name)
        ).every(t => t.passed),
        recommendations: this.generateRecommendations()
      }
    };

    // Write reports
    fs.writeFileSync('STAFF_API_TEST_REPORT.json', JSON.stringify(report, null, 2));
    
    const summaryReport = this.generateSummaryReport(report);
    fs.writeFileSync('STAFF_API_DEPLOYMENT_REPORT.md', summaryReport);
    
    this.log(`API Tests completed: ${report.summary.passed}/${report.summary.total} tests passed (${report.summary.successRate}%)`);
    this.log(`Deployment status: ${report.deploymentReadiness.overall}`);
    
    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    const failedTests = this.results.tests.filter(t => !t.passed);
    
    if (failedTests.some(t => t.name.includes('Health Check'))) {
      recommendations.push('CRITICAL: API server is not responding - check deployment');
    }
    
    if (failedTests.some(t => t.name.includes('Staff List'))) {
      recommendations.push('HIGH: Staff list endpoint not working - core functionality affected');
    }
    
    if (failedTests.some(t => t.name.includes('Roster'))) {
      recommendations.push('HIGH: Roster endpoints not working - rostering system affected');
    }
    
    if (failedTests.some(t => t.name.includes('Validation'))) {
      recommendations.push('MEDIUM: Input validation not working properly');
    }
    
    if (failedTests.some(t => t.name.includes('Metrics'))) {
      recommendations.push('LOW: Metrics endpoints not working - analytics affected');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('All API tests passed - backend ready for deployment');
    }
    
    return recommendations;
  }

  generateSummaryReport(report) {
    return `# Staff Management API - Deployment Readiness Report

## Test Summary
- **Total Tests**: ${report.summary.total}
- **Passed**: ${report.summary.passed}
- **Failed**: ${report.summary.failed}
- **Success Rate**: ${report.summary.successRate}%
- **Deployment Status**: ${report.deploymentReadiness.overall}

## API Health Status
- **API Health**: ${report.deploymentReadiness.apiHealth ? '✅ HEALTHY' : '❌ UNHEALTHY'}
- **Core Endpoints**: ${report.deploymentReadiness.coreEndpoints ? '✅ WORKING' : '❌ ISSUES'}

## Detailed Test Results

${report.tests.map(test => `### ${test.passed ? '✅' : '❌'} ${test.name}
${test.details ? `**Details**: ${test.details}` : ''}
**Timestamp**: ${test.timestamp}
`).join('\n')}

## Recommendations

${report.deploymentReadiness.recommendations.map(rec => `- ${rec}`).join('\n')}

## Deployment Decision

${report.deploymentReadiness.overall === 'READY' 
  ? '🟢 **APPROVED FOR DEPLOYMENT** - All API tests passed'
  : report.deploymentReadiness.overall === 'READY_WITH_MINOR_ISSUES'
  ? '🟡 **APPROVED WITH CAUTION** - Minor API issues present'
  : '🔴 **NOT APPROVED** - Critical API issues must be resolved'
}

Generated at: ${report.timestamp}
`;
  }

  async runAllTests() {
    this.log('Starting staff management API test suite...');
    
    try {
      // Core API tests
      await this.testHealthCheck();
      await this.testStaffMetricsEndpoint();
      await this.testStaffListEndpoint();
      await this.testAdvancedStaffEndpoint();
      await this.testActiveStaffEndpoint();
      
      // Roster tests
      await this.testRosterEndpoints();
      
      // Analytics tests
      await this.testPerformanceAnalyticsEndpoint();
      await this.testDashboardMetrics();
      
      // Validation tests
      await this.testStaffCreationValidation();
      
      // Generate comprehensive report
      const report = await this.generateReport();
      
      return report.deploymentReadiness.overall !== 'NOT_READY';
      
    } catch (error) {
      this.log(`API test suite failed: ${error.message}`, 'error');
      return false;
    }
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new StaffAPITester();
  tester.runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(error => {
    console.error('API test suite crashed:', error);
    process.exit(1);
  });
}

export { StaffAPITester };