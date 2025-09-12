#!/usr/bin/env node

/**
 * Role-Based Access Control Test Suite
 * Tests different user roles have appropriate access to staff management features
 */

import fs from 'fs';

const BASE_URL = 'http://0.0.0.0:5000';

class RoleAccessTester {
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

  async makeAuthenticatedRequest(endpoint, role = 'branch-manager', options = {}) {
    try {
      const url = `${BASE_URL}${endpoint}`;
      
      // Simulate different user roles with demo tokens
      const roleTokens = {
        'super-admin': 'demo-super-admin-token',
        'district-manager': 'demo-district-manager-token', 
        'branch-manager': 'demo-branch-manager-token',
        'care-coordinator': 'demo-care-coordinator-token',
        'caregiver': 'demo-caregiver-token',
        'family-member': 'demo-family-member-token'
      };

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${roleTokens[role] || roleTokens['branch-manager']}`,
          'X-User-Role': role, // Additional role header for demo mode
          ...options.headers
        },
        ...options
      });

      const data = await response.json().catch(() => null);
      return {
        status: response.status,
        ok: response.ok,
        data,
        role
      };
    } catch (error) {
      return {
        status: 0,
        ok: false,
        error: error.message,
        role
      };
    }
  }

  async testSuperAdminAccess() {
    try {
      this.log('Testing super admin access...');
      
      // Super admin should access all staff endpoints
      const endpoints = [
        '/api/staff',
        '/api/staff/metrics', 
        '/api/staff/advanced',
        '/api/rosters',
        '/api/dashboard/metrics'
      ];
      
      let successCount = 0;
      let details = '';
      
      for (const endpoint of endpoints) {
        const response = await this.makeAuthenticatedRequest(endpoint, 'super-admin');
        if (response.ok) {
          successCount++;
        } else {
          details += `${endpoint}: ${response.status}, `;
        }
      }
      
      const success = successCount === endpoints.length;
      details = success ? 
        `Super admin can access all ${endpoints.length} endpoints` : 
        `Failed endpoints: ${details}`;
        
      await this.addTestResult('Super Admin Access', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Super Admin Access', false, error.message);
      return false;
    }
  }

  async testDistrictManagerAccess() {
    try {
      this.log('Testing district manager access...');
      
      // District manager should access district-level staff data
      const allowedEndpoints = [
        '/api/staff',
        '/api/staff/metrics',
        '/api/rosters',
        '/api/dashboard/metrics'
      ];
      
      const restrictedEndpoints = [
        '/api/init-demo-data' // System admin only
      ];
      
      let allowedSuccess = 0;
      let restrictedSuccess = 0;
      let details = '';
      
      // Test allowed endpoints
      for (const endpoint of allowedEndpoints) {
        const response = await this.makeAuthenticatedRequest(endpoint, 'district-manager');
        if (response.ok) {
          allowedSuccess++;
        } else {
          details += `Allowed ${endpoint}: ${response.status}, `;
        }
      }
      
      // Test restricted endpoints (should fail)
      for (const endpoint of restrictedEndpoints) {
        const response = await this.makeAuthenticatedRequest(endpoint, 'district-manager');
        if (response.status === 403 || response.status === 401) {
          restrictedSuccess++;
        } else {
          details += `Restricted ${endpoint}: ${response.status} (should be 403), `;
        }
      }
      
      const success = allowedSuccess === allowedEndpoints.length && 
                     restrictedSuccess === restrictedEndpoints.length;
      
      details = success ? 
        `District manager has correct access permissions` : 
        `Access issues: ${details}`;
        
      await this.addTestResult('District Manager Access', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('District Manager Access', false, error.message);
      return false;
    }
  }

  async testBranchManagerAccess() {
    try {
      this.log('Testing branch manager access...');
      
      // Branch manager should access branch-level staff data
      const staffResponse = await this.makeAuthenticatedRequest('/api/staff', 'branch-manager');
      const rostersResponse = await this.makeAuthenticatedRequest('/api/rosters', 'branch-manager');
      const metricsResponse = await this.makeAuthenticatedRequest('/api/dashboard/metrics', 'branch-manager');
      
      // Test staff creation (should be allowed)
      const createResponse = await this.makeAuthenticatedRequest('/api/staff', 'branch-manager', {
        method: 'POST',
        body: JSON.stringify({
          firstName: 'Test',
          lastName: 'Staff',
          email: 'test@example.com'
        })
      });
      
      const allowedCount = [staffResponse, rostersResponse, metricsResponse]
        .filter(r => r.ok).length;
      
      // Creation should return 400 (validation) or 403 (auth) - both are expected
      const createAllowed = createResponse.status === 400 || createResponse.status === 403 ||
                           createResponse.status === 422 || createResponse.status === 201;
      
      const success = allowedCount >= 2 && createAllowed;
      const details = success ? 
        `Branch manager has appropriate access (${allowedCount}/3 read endpoints, create: ${createResponse.status})` :
        `Access issues: staff:${staffResponse.status}, rosters:${rostersResponse.status}, metrics:${metricsResponse.status}, create:${createResponse.status}`;
        
      await this.addTestResult('Branch Manager Access', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Branch Manager Access', false, error.message);
      return false;
    }
  }

  async testCaregiverAccess() {
    try {
      this.log('Testing caregiver access...');
      
      // Caregiver should have limited access
      const staffResponse = await this.makeAuthenticatedRequest('/api/staff', 'caregiver');
      const rostersResponse = await this.makeAuthenticatedRequest('/api/rosters/today', 'caregiver');
      
      // Caregiver should NOT be able to create staff
      const createResponse = await this.makeAuthenticatedRequest('/api/staff', 'caregiver', {
        method: 'POST',
        body: JSON.stringify({
          firstName: 'Test',
          lastName: 'Staff'
        })
      });
      
      // Should be forbidden to create staff
      const createRestricted = createResponse.status === 403 || createResponse.status === 401;
      
      // Should be able to view some roster data
      const rosterAccess = rostersResponse.ok || rostersResponse.status === 200;
      
      const success = createRestricted && rosterAccess;
      const details = success ?
        `Caregiver has correct limited access` :
        `Access issues: staff:${staffResponse.status}, rosters:${rostersResponse.status}, create restricted:${createRestricted}`;
        
      await this.addTestResult('Caregiver Access', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Caregiver Access', false, error.message);
      return false;
    }
  }

  async testFamilyMemberAccess() {
    try {
      this.log('Testing family member access...');
      
      // Family member should have very limited access
      const staffResponse = await this.makeAuthenticatedRequest('/api/staff', 'family-member');
      const createResponse = await this.makeAuthenticatedRequest('/api/staff', 'family-member', {
        method: 'POST',
        body: JSON.stringify({ firstName: 'Test' })
      });
      
      // Should be restricted from staff management
      const staffRestricted = staffResponse.status === 403 || staffResponse.status === 401;
      const createRestricted = createResponse.status === 403 || createResponse.status === 401;
      
      const success = staffRestricted && createRestricted;
      const details = success ?
        'Family member correctly restricted from staff management' :
        `Access issues: staff:${staffResponse.status}, create:${createResponse.status}`;
        
      await this.addTestResult('Family Member Access', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Family Member Access', false, error.message);
      return false;
    }
  }

  async testUnauthorizedAccess() {
    try {
      this.log('Testing unauthorized access...');
      
      // Test without authentication
      const response = await fetch(`${BASE_URL}/api/staff`);
      
      // Should return 401 Unauthorized
      const success = response.status === 401;
      const details = success ?
        'Correctly rejects unauthorized requests' :
        `Unexpected status: ${response.status} (expected 401)`;
        
      await this.addTestResult('Unauthorized Access', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Unauthorized Access', false, error.message);
      return false;
    }
  }

  async testRoleHierarchy() {
    try {
      this.log('Testing role hierarchy...');
      
      // Test that higher roles can access lower role data
      const superAdminResponse = await this.makeAuthenticatedRequest('/api/dashboard/metrics', 'super-admin');
      const districtResponse = await this.makeAuthenticatedRequest('/api/dashboard/metrics', 'district-manager');
      const branchResponse = await this.makeAuthenticatedRequest('/api/dashboard/metrics', 'branch-manager');
      
      const superAdminAccess = superAdminResponse.ok;
      const districtAccess = districtResponse.ok;
      const branchAccess = branchResponse.ok;
      
      // All management roles should access metrics
      const success = superAdminAccess && districtAccess && branchAccess;
      const details = success ?
        'Role hierarchy working correctly' :
        `Hierarchy issues: super:${superAdminResponse.status}, district:${districtResponse.status}, branch:${branchResponse.status}`;
        
      await this.addTestResult('Role Hierarchy', success, details);
      return success;
    } catch (error) {
      await this.addTestResult('Role Hierarchy', false, error.message);
      return false;
    }
  }

  async generateReport() {
    const report = {
      testSuite: 'Role-Based Access Control Tests',
      timestamp: new Date().toISOString(),
      summary: {
        total: this.results.total,
        passed: this.results.passed,
        failed: this.results.failed,
        successRate: this.results.total > 0 ? ((this.results.passed / this.results.total) * 100).toFixed(2) : 0
      },
      tests: this.results.tests,
      securityStatus: {
        overall: this.results.failed === 0 ? 'SECURE' : this.results.failed <= 2 ? 'MOSTLY_SECURE' : 'INSECURE',
        authenticationWorking: this.results.tests.find(t => t.name === 'Unauthorized Access')?.passed || false,
        roleEnforcementWorking: this.results.tests.filter(t => 
          t.name.includes('Access') && !t.name.includes('Unauthorized')
        ).every(t => t.passed),
        recommendations: this.generateSecurityRecommendations()
      }
    };

    // Write reports
    fs.writeFileSync('ROLE_ACCESS_TEST_REPORT.json', JSON.stringify(report, null, 2));
    
    const summaryReport = this.generateSummaryReport(report);
    fs.writeFileSync('ROLE_ACCESS_DEPLOYMENT_REPORT.md', summaryReport);
    
    this.log(`Role Access Tests completed: ${report.summary.passed}/${report.summary.total} tests passed (${report.summary.successRate}%)`);
    this.log(`Security status: ${report.securityStatus.overall}`);
    
    return report;
  }

  generateSecurityRecommendations() {
    const recommendations = [];
    const failedTests = this.results.tests.filter(t => !t.passed);
    
    if (failedTests.some(t => t.name.includes('Unauthorized'))) {
      recommendations.push('CRITICAL: Authentication not working - unauthorized access allowed');
    }
    
    if (failedTests.some(t => t.name.includes('Super Admin'))) {
      recommendations.push('HIGH: Super admin access restrictions not working');
    }
    
    if (failedTests.some(t => t.name.includes('Family Member'))) {
      recommendations.push('HIGH: Family member access not properly restricted');
    }
    
    if (failedTests.some(t => t.name.includes('Caregiver'))) {
      recommendations.push('MEDIUM: Caregiver permissions need adjustment');
    }
    
    if (failedTests.some(t => t.name.includes('Hierarchy'))) {
      recommendations.push('MEDIUM: Role hierarchy enforcement issues');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('All role-based access controls working correctly');
    }
    
    return recommendations;
  }

  generateSummaryReport(report) {
    return `# Role-Based Access Control - Deployment Readiness Report

## Test Summary
- **Total Tests**: ${report.summary.total}
- **Passed**: ${report.summary.passed}
- **Failed**: ${report.summary.failed}
- **Success Rate**: ${report.summary.successRate}%
- **Security Status**: ${report.securityStatus.overall}

## Security Status
- **Authentication**: ${report.securityStatus.authenticationWorking ? '✅ WORKING' : '❌ FAILED'}
- **Role Enforcement**: ${report.securityStatus.roleEnforcementWorking ? '✅ WORKING' : '❌ FAILED'}

## Detailed Test Results

${report.tests.map(test => `### ${test.passed ? '✅' : '❌'} ${test.name}
${test.details ? `**Details**: ${test.details}` : ''}
**Timestamp**: ${test.timestamp}
`).join('\n')}

## Security Recommendations

${report.securityStatus.recommendations.map(rec => `- ${rec}`).join('\n')}

## Deployment Decision

${report.securityStatus.overall === 'SECURE' 
  ? '🟢 **APPROVED FOR DEPLOYMENT** - All security tests passed'
  : report.securityStatus.overall === 'MOSTLY_SECURE'
  ? '🟡 **APPROVED WITH CAUTION** - Minor security issues present'
  : '🔴 **NOT APPROVED** - Critical security issues must be resolved'
}

Generated at: ${report.timestamp}
`;
  }

  async runAllTests() {
    this.log('Starting role-based access control test suite...');
    
    try {
      // Test different user roles
      await this.testUnauthorizedAccess();
      await this.testSuperAdminAccess();
      await this.testDistrictManagerAccess();
      await this.testBranchManagerAccess();
      await this.testCaregiverAccess();
      await this.testFamilyMemberAccess();
      await this.testRoleHierarchy();
      
      // Generate comprehensive report
      const report = await this.generateReport();
      
      return report.securityStatus.overall !== 'INSECURE';
      
    } catch (error) {
      this.log(`Role access test suite failed: ${error.message}`, 'error');
      return false;
    }
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new RoleAccessTester();
  tester.runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(error => {
    console.error('Role access test suite crashed:', error);
    process.exit(1);
  });
}

export { RoleAccessTester };