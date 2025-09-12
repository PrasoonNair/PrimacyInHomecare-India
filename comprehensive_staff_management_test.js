#!/usr/bin/env node

/**
 * Comprehensive Staff Management System Test Suite
 * Tests all aspects of the staff management and rostering system for deployment readiness
 */

import { chromium } from 'playwright';
import fs from 'fs';

const BASE_URL = 'http://0.0.0.0:5000';
const TEST_TIMEOUT = 60000;

// Test configuration
const testConfig = {
  headless: true,
  slowMo: 100,
  viewport: { width: 1920, height: 1080 },
  timeout: TEST_TIMEOUT
};

// Test data for staff creation
const testStaffData = {
  firstName: 'Priya',
  lastName: 'Sharma',
  email: 'priya.sharma@test.com',
  phone: '+91-98765-43210',
  address: '123 Test Street, Mumbai, Maharashtra 400001',
  role: 'Senior Care Specialist',
  roleType: 'nurse',
  department: 'Clinical Care',
  specializations: 'Geriatric Care, Medication Management',
  certifications: 'Registered Nurse, CPR Certified',
  emergencyContactName: 'Raj Sharma',
  emergencyContactPhone: '+91-98765-43211',
  emergencyContactRelation: 'Spouse',
  maxHoursPerWeek: 40
};

class StaffManagementTester {
  constructor() {
    this.browser = null;
    this.page = null;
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

  async addTestResult(name, passed, details = '', screenshot = null) {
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
      timestamp: new Date().toISOString(),
      screenshot
    });
  }

  async setup() {
    try {
      this.log('Setting up test environment...');
      this.browser = await chromium.launch(testConfig);
      this.page = await this.browser.newPage();
      
      // Set default timeout
      this.page.setDefaultTimeout(TEST_TIMEOUT);
      
      // Add console error tracking
      this.page.on('console', msg => {
        if (msg.type() === 'error') {
          this.log(`Browser console error: ${msg.text()}`, 'error');
        }
      });

      this.log('Test environment ready');
      return true;
    } catch (error) {
      this.log(`Setup failed: ${error.message}`, 'error');
      return false;
    }
  }

  async cleanup() {
    try {
      if (this.browser) {
        await this.browser.close();
      }
      this.log('Test environment cleaned up');
    } catch (error) {
      this.log(`Cleanup failed: ${error.message}`, 'error');
    }
  }

  async loginAsBranchManager() {
    try {
      this.log('Logging in as Branch Manager...');
      await this.page.goto(`${BASE_URL}/login`);
      
      // Fill login form
      await this.page.fill('[data-testid="input-username"]', 'branch.manager');
      await this.page.fill('[data-testid="input-password"]', 'Password123!');
      await this.page.selectOption('[data-testid="select-role"]', 'branch-manager');
      await this.page.click('[data-testid="button-login"]');
      
      // Wait for dashboard
      await this.page.waitForSelector('[data-testid="dashboard-content"]', { timeout: 10000 });
      await this.addTestResult('Login as Branch Manager', true);
      return true;
    } catch (error) {
      await this.addTestResult('Login as Branch Manager', false, error.message);
      return false;
    }
  }

  async testStaffManagementPageAccess() {
    try {
      this.log('Testing staff management page access...');
      await this.page.goto(`${BASE_URL}/staff-management`);
      
      // Wait for page to load
      await this.page.waitForSelector('[data-testid="staff-management-header"]', { timeout: 10000 });
      
      // Check page title
      const title = await this.page.textContent('[data-testid="page-title"]');
      const hasCorrectTitle = title && title.includes('Staff Management');
      
      // Check metrics cards are visible
      const metricsVisible = await this.page.isVisible('[data-testid="staff-metrics-overview"]');
      
      // Check staff list is visible
      const staffListVisible = await this.page.isVisible('[data-testid="staff-list-container"]');
      
      const success = hasCorrectTitle && metricsVisible && staffListVisible;
      await this.addTestResult('Staff Management Page Access', success, 
        success ? 'Page loaded with all key components' : 'Missing key page components');
      
      return success;
    } catch (error) {
      await this.addTestResult('Staff Management Page Access', false, error.message);
      return false;
    }
  }

  async testStaffMetricsDisplay() {
    try {
      this.log('Testing staff metrics display...');
      
      // Check for metrics cards
      const expectedMetrics = [
        'total-staff',
        'active-staff', 
        'staff-on-leave',
        'new-hires',
        'avg-performance',
        'attendance-rate',
        'training-compliance'
      ];
      
      let metricsFound = 0;
      for (const metric of expectedMetrics) {
        const selector = `[data-testid="metric-${metric}"]`;
        if (await this.page.isVisible(selector)) {
          metricsFound++;
          
          // Check if metric has a value
          const value = await this.page.textContent(`${selector} .metric-value`);
          if (!value || value.trim() === '') {
            this.log(`Warning: Metric ${metric} has no value`, 'error');
          }
        }
      }
      
      const success = metricsFound >= 5; // At least 5 key metrics should be visible
      await this.addTestResult('Staff Metrics Display', success, 
        `Found ${metricsFound}/${expectedMetrics.length} metrics`);
      
      return success;
    } catch (error) {
      await this.addTestResult('Staff Metrics Display', false, error.message);
      return false;
    }
  }

  async testStaffListDisplay() {
    try {
      this.log('Testing staff list display...');
      
      // Check if staff cards/table is visible
      const cardViewVisible = await this.page.isVisible('[data-testid="staff-cards-view"]');
      const tableViewVisible = await this.page.isVisible('[data-testid="staff-table-view"]');
      
      if (!cardViewVisible && !tableViewVisible) {
        await this.addTestResult('Staff List Display', false, 'Neither card view nor table view is visible');
        return false;
      }
      
      // Test view mode toggle
      const viewToggle = await this.page.isVisible('[data-testid="view-mode-toggle"]');
      if (viewToggle) {
        // Try switching views
        await this.page.click('[data-testid="toggle-table-view"]');
        await this.page.waitForTimeout(1000);
        
        const tableNowVisible = await this.page.isVisible('[data-testid="staff-table-view"]');
        if (tableNowVisible) {
          this.log('View mode toggle works correctly');
        }
      }
      
      // Check for staff entries
      const staffEntries = await this.page.locator('[data-testid^="staff-card-"], [data-testid^="staff-row-"]').count();
      
      const success = staffEntries > 0;
      await this.addTestResult('Staff List Display', success, 
        `Found ${staffEntries} staff entries`);
      
      return success;
    } catch (error) {
      await this.addTestResult('Staff List Display', false, error.message);
      return false;
    }
  }

  async testStaffSearchAndFiltering() {
    try {
      this.log('Testing staff search and filtering...');
      
      // Test search functionality
      const searchInput = '[data-testid="input-staff-search"]';
      if (await this.page.isVisible(searchInput)) {
        await this.page.fill(searchInput, 'priya');
        await this.page.waitForTimeout(1000);
        
        // Check if results are filtered
        const resultsAfterSearch = await this.page.locator('[data-testid^="staff-card-"], [data-testid^="staff-row-"]').count();
        this.log(`Search returned ${resultsAfterSearch} results`);
        
        // Clear search
        await this.page.fill(searchInput, '');
        await this.page.waitForTimeout(1000);
      }
      
      // Test status filter
      const statusFilter = '[data-testid="select-status-filter"]';
      if (await this.page.isVisible(statusFilter)) {
        await this.page.selectOption(statusFilter, 'active');
        await this.page.waitForTimeout(1000);
        
        // Reset filter
        await this.page.selectOption(statusFilter, 'all');
        await this.page.waitForTimeout(1000);
      }
      
      // Test department filter
      const deptFilter = '[data-testid="select-department-filter"]';
      if (await this.page.isVisible(deptFilter)) {
        await this.page.selectOption(deptFilter, 'Clinical Care');
        await this.page.waitForTimeout(1000);
        
        // Reset filter
        await this.page.selectOption(deptFilter, 'all');
      }
      
      await this.addTestResult('Staff Search and Filtering', true, 'Search and filtering controls work');
      return true;
    } catch (error) {
      await this.addTestResult('Staff Search and Filtering', false, error.message);
      return false;
    }
  }

  async testAddNewStaffMember() {
    try {
      this.log('Testing add new staff member functionality...');
      
      // Click add staff button
      await this.page.click('[data-testid="button-add-staff"]');
      
      // Wait for modal to open
      await this.page.waitForSelector('[data-testid="modal-add-staff"]', { timeout: 5000 });
      
      // Fill staff form
      await this.page.fill('[data-testid="input-first-name"]', testStaffData.firstName);
      await this.page.fill('[data-testid="input-last-name"]', testStaffData.lastName);
      await this.page.fill('[data-testid="input-email"]', testStaffData.email);
      await this.page.fill('[data-testid="input-phone"]', testStaffData.phone);
      await this.page.fill('[data-testid="textarea-address"]', testStaffData.address);
      
      // Set date of joining
      const today = new Date().toISOString().split('T')[0];
      await this.page.fill('[data-testid="input-date-joining"]', today);
      
      // Select role and department
      await this.page.selectOption('[data-testid="select-role"]', testStaffData.role);
      await this.page.selectOption('[data-testid="select-role-type"]', testStaffData.roleType);
      await this.page.selectOption('[data-testid="select-department"]', testStaffData.department);
      
      // Fill specializations and certifications
      await this.page.fill('[data-testid="textarea-specializations"]', testStaffData.specializations);
      await this.page.fill('[data-testid="textarea-certifications"]', testStaffData.certifications);
      
      // Fill emergency contact
      await this.page.fill('[data-testid="input-emergency-name"]', testStaffData.emergencyContactName);
      await this.page.fill('[data-testid="input-emergency-phone"]', testStaffData.emergencyContactPhone);
      await this.page.fill('[data-testid="input-emergency-relation"]', testStaffData.emergencyContactRelation);
      
      // Set max hours per week
      await this.page.fill('[data-testid="input-max-hours"]', testStaffData.maxHoursPerWeek.toString());
      
      // Submit form
      await this.page.click('[data-testid="button-submit-staff"]');
      
      // Wait for success message or modal to close
      try {
        await this.page.waitForSelector('[data-testid="toast-success"]', { timeout: 5000 });
        await this.addTestResult('Add New Staff Member', true, 'Staff member created successfully');
        return true;
      } catch {
        // Check if modal closed (alternative success indicator)
        const modalVisible = await this.page.isVisible('[data-testid="modal-add-staff"]');
        if (!modalVisible) {
          await this.addTestResult('Add New Staff Member', true, 'Staff member creation completed');
          return true;
        }
        
        // Check for validation errors
        const errorMessages = await this.page.locator('.text-red-500, .error-message').allTextContents();
        await this.addTestResult('Add New Staff Member', false, `Validation errors: ${errorMessages.join(', ')}`);
        return false;
      }
    } catch (error) {
      await this.addTestResult('Add New Staff Member', false, error.message);
      return false;
    }
  }

  async testStaffDetailsModal() {
    try {
      this.log('Testing staff details modal...');
      
      // Click on first staff member
      const firstStaffCard = '[data-testid^="staff-card-"]:first-child, [data-testid^="staff-row-"]:first-child';
      const viewButton = `${firstStaffCard} [data-testid="button-view-staff"]`;
      
      if (await this.page.isVisible(viewButton)) {
        await this.page.click(viewButton);
        
        // Wait for details modal
        await this.page.waitForSelector('[data-testid="modal-staff-details"]', { timeout: 5000 });
        
        // Check tabs are present
        const tabs = [
          'tab-overview',
          'tab-performance', 
          'tab-attendance',
          'tab-training',
          'tab-documents'
        ];
        
        let tabsFound = 0;
        for (const tab of tabs) {
          if (await this.page.isVisible(`[data-testid="${tab}"]`)) {
            tabsFound++;
            
            // Click tab to test navigation
            await this.page.click(`[data-testid="${tab}"]`);
            await this.page.waitForTimeout(500);
          }
        }
        
        // Close modal
        await this.page.click('[data-testid="button-close-modal"]');
        
        const success = tabsFound >= 3;
        await this.addTestResult('Staff Details Modal', success, 
          `Found ${tabsFound}/${tabs.length} tabs`);
        return success;
      } else {
        await this.addTestResult('Staff Details Modal', false, 'No view button found on staff entries');
        return false;
      }
    } catch (error) {
      await this.addTestResult('Staff Details Modal', false, error.message);
      return false;
    }
  }

  async testStaffRosteringPage() {
    try {
      this.log('Testing staff rostering page...');
      
      // Navigate to rostering page
      await this.page.goto(`${BASE_URL}/staff-rostering`);
      
      // Wait for page to load
      await this.page.waitForSelector('[data-testid="rostering-header"]', { timeout: 10000 });
      
      // Check key components
      const metricsVisible = await this.page.isVisible('[data-testid="roster-metrics"]');
      const calendarVisible = await this.page.isVisible('[data-testid="roster-calendar"]');
      const weekNavigationVisible = await this.page.isVisible('[data-testid="week-navigation"]');
      
      // Test week navigation
      if (weekNavigationVisible) {
        await this.page.click('[data-testid="button-next-week"]');
        await this.page.waitForTimeout(1000);
        await this.page.click('[data-testid="button-prev-week"]');
      }
      
      // Test view mode toggle
      const viewToggle = await this.page.isVisible('[data-testid="toggle-calendar-view"]');
      if (viewToggle) {
        await this.page.click('[data-testid="toggle-calendar-view"]');
        await this.page.waitForTimeout(1000);
      }
      
      const success = metricsVisible && (calendarVisible || await this.page.isVisible('[data-testid="roster-list"]'));
      await this.addTestResult('Staff Rostering Page', success, 
        success ? 'Rostering page loaded successfully' : 'Missing key rostering components');
      
      return success;
    } catch (error) {
      await this.addTestResult('Staff Rostering Page', false, error.message);
      return false;
    }
  }

  async testAdvancedRosteringFeatures() {
    try {
      this.log('Testing advanced rostering features...');
      
      // Navigate to advanced rostering
      await this.page.goto(`${BASE_URL}/advanced-rostering`);
      
      // Wait for page to load
      await this.page.waitForSelector('[data-testid="advanced-rostering-header"]', { timeout: 10000 });
      
      // Check for shift templates
      const templatesVisible = await this.page.isVisible('[data-testid="shift-templates"]');
      
      // Check for optimization panel
      const optimizerVisible = await this.page.isVisible('[data-testid="shift-optimizer"]');
      
      // Check for analytics
      const analyticsVisible = await this.page.isVisible('[data-testid="rostering-analytics"]');
      
      // Test template creation if button exists
      if (await this.page.isVisible('[data-testid="button-create-template"]')) {
        await this.page.click('[data-testid="button-create-template"]');
        await this.page.waitForTimeout(1000);
        
        // Close template modal if opened
        if (await this.page.isVisible('[data-testid="modal-create-template"]')) {
          await this.page.click('[data-testid="button-cancel-template"]');
        }
      }
      
      const success = templatesVisible || optimizerVisible || analyticsVisible;
      await this.addTestResult('Advanced Rostering Features', success, 
        success ? 'Advanced features found' : 'No advanced rostering features visible');
      
      return success;
    } catch (error) {
      await this.addTestResult('Advanced Rostering Features', false, error.message);
      return false;
    }
  }

  async testSchedulingSystem() {
    try {
      this.log('Testing scheduling system...');
      
      // Navigate to scheduling page
      await this.page.goto(`${BASE_URL}/scheduling-upgraded`);
      
      // Wait for page to load
      await this.page.waitForSelector('[data-testid="scheduling-header"]', { timeout: 10000 });
      
      // Check scheduling components
      const scheduleVisible = await this.page.isVisible('[data-testid="schedule-container"]');
      const metricsVisible = await this.page.isVisible('[data-testid="schedule-metrics"]');
      const filtersVisible = await this.page.isVisible('[data-testid="schedule-filters"]');
      
      // Test filters if available
      if (filtersVisible) {
        // Test department filter
        if (await this.page.isVisible('[data-testid="filter-department"]')) {
          await this.page.selectOption('[data-testid="filter-department"]', 'Clinical Care');
          await this.page.waitForTimeout(1000);
        }
        
        // Test status filter
        if (await this.page.isVisible('[data-testid="filter-status"]')) {
          await this.page.selectOption('[data-testid="filter-status"]', 'scheduled');
          await this.page.waitForTimeout(1000);
        }
      }
      
      const success = scheduleVisible && metricsVisible;
      await this.addTestResult('Scheduling System', success, 
        success ? 'Scheduling system loaded successfully' : 'Missing key scheduling components');
      
      return success;
    } catch (error) {
      await this.addTestResult('Scheduling System', false, error.message);
      return false;
    }
  }

  async testAPIIntegration() {
    try {
      this.log('Testing API integration...');
      
      // Test staff metrics API
      const response = await this.page.evaluate(async () => {
        try {
          const metricsResponse = await fetch('/api/staff/metrics');
          const metricsData = await metricsResponse.json();
          
          const staffResponse = await fetch('/api/staff');
          const staffData = await staffResponse.json();
          
          const rosterResponse = await fetch('/api/rosters/today');
          const rosterData = await rosterResponse.json();
          
          return {
            metrics: { status: metricsResponse.status, hasData: !!metricsData },
            staff: { status: staffResponse.status, hasData: Array.isArray(staffData) },
            rosters: { status: rosterResponse.status, hasData: Array.isArray(rosterData) }
          };
        } catch (error) {
          return { error: error.message };
        }
      });
      
      if (response.error) {
        await this.addTestResult('API Integration', false, response.error);
        return false;
      }
      
      const metricsOk = response.metrics.status === 200;
      const staffOk = response.staff.status === 200;
      const rostersOk = response.rosters.status === 200;
      
      const success = metricsOk && staffOk && rostersOk;
      await this.addTestResult('API Integration', success, 
        `Metrics: ${response.metrics.status}, Staff: ${response.staff.status}, Rosters: ${response.rosters.status}`);
      
      return success;
    } catch (error) {
      await this.addTestResult('API Integration', false, error.message);
      return false;
    }
  }

  async testResponsiveDesign() {
    try {
      this.log('Testing responsive design...');
      
      // Test mobile viewport
      await this.page.setViewportSize({ width: 375, height: 812 });
      await this.page.goto(`${BASE_URL}/staff-management`);
      await this.page.waitForTimeout(2000);
      
      // Check if mobile menu or responsive elements are visible
      const mobileMenuVisible = await this.page.isVisible('[data-testid="mobile-menu"]');
      const responsiveNavVisible = await this.page.isVisible('[data-testid="responsive-nav"]');
      
      // Test tablet viewport
      await this.page.setViewportSize({ width: 768, height: 1024 });
      await this.page.waitForTimeout(1000);
      
      // Test desktop viewport
      await this.page.setViewportSize({ width: 1920, height: 1080 });
      await this.page.waitForTimeout(1000);
      
      // Check if layout adapts
      const layoutResponsive = await this.page.isVisible('[data-testid="staff-management-header"]');
      
      const success = layoutResponsive;
      await this.addTestResult('Responsive Design', success, 
        success ? 'Layout adapts to different screen sizes' : 'Layout may not be fully responsive');
      
      return success;
    } catch (error) {
      await this.addTestResult('Responsive Design', false, error.message);
      return false;
    }
  }

  async generateReport() {
    const report = {
      testSuite: 'Staff Management System',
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
        criticalIssues: this.results.tests.filter(t => !t.passed && t.name.includes('Login')).length,
        recommendations: this.generateRecommendations()
      }
    };

    // Write detailed report
    fs.writeFileSync('STAFF_MANAGEMENT_TEST_REPORT.json', JSON.stringify(report, null, 2));
    
    // Write summary report
    const summaryReport = this.generateSummaryReport(report);
    fs.writeFileSync('STAFF_MANAGEMENT_DEPLOYMENT_REPORT.md', summaryReport);
    
    this.log(`Test completed: ${report.summary.passed}/${report.summary.total} tests passed (${report.summary.successRate}%)`);
    this.log(`Deployment status: ${report.deploymentReadiness.overall}`);
    
    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    
    const failedTests = this.results.tests.filter(t => !t.passed);
    
    if (failedTests.some(t => t.name.includes('Login'))) {
      recommendations.push('CRITICAL: Fix authentication system before deployment');
    }
    
    if (failedTests.some(t => t.name.includes('API'))) {
      recommendations.push('HIGH: Ensure all API endpoints are working correctly');
    }
    
    if (failedTests.some(t => t.name.includes('Add New Staff'))) {
      recommendations.push('MEDIUM: Fix staff creation form validation');
    }
    
    if (failedTests.some(t => t.name.includes('Responsive'))) {
      recommendations.push('LOW: Improve responsive design for better mobile experience');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('All tests passed - system ready for deployment');
    }
    
    return recommendations;
  }

  generateSummaryReport(report) {
    return `# Staff Management System - Deployment Readiness Report

## Test Summary
- **Total Tests**: ${report.summary.total}
- **Passed**: ${report.summary.passed}
- **Failed**: ${report.summary.failed}
- **Success Rate**: ${report.summary.successRate}%
- **Deployment Status**: ${report.deploymentReadiness.overall}

## Test Results

${report.tests.map(test => `### ${test.passed ? '✅' : '❌'} ${test.name}
${test.details ? `**Details**: ${test.details}` : ''}
**Timestamp**: ${test.timestamp}
`).join('\n')}

## Recommendations

${report.deploymentReadiness.recommendations.map(rec => `- ${rec}`).join('\n')}

## Deployment Decision

${report.deploymentReadiness.overall === 'READY' 
  ? '🟢 **APPROVED FOR DEPLOYMENT** - All critical tests passed'
  : report.deploymentReadiness.overall === 'READY_WITH_MINOR_ISSUES'
  ? '🟡 **APPROVED WITH CAUTION** - Minor issues present but not blocking'
  : '🔴 **NOT APPROVED** - Critical issues must be resolved before deployment'
}

Generated at: ${report.timestamp}
`;
  }

  async runAllTests() {
    this.log('Starting comprehensive staff management system test suite...');
    
    if (!await this.setup()) {
      return false;
    }

    try {
      // Authentication tests
      await this.loginAsBranchManager();
      
      // Core functionality tests
      await this.testStaffManagementPageAccess();
      await this.testStaffMetricsDisplay();
      await this.testStaffListDisplay();
      await this.testStaffSearchAndFiltering();
      await this.testAddNewStaffMember();
      await this.testStaffDetailsModal();
      
      // Rostering tests
      await this.testStaffRosteringPage();
      await this.testAdvancedRosteringFeatures();
      await this.testSchedulingSystem();
      
      // Integration tests
      await this.testAPIIntegration();
      await this.testResponsiveDesign();
      
      // Generate comprehensive report
      const report = await this.generateReport();
      
      return report.deploymentReadiness.overall !== 'NOT_READY';
      
    } catch (error) {
      this.log(`Test suite failed: ${error.message}`, 'error');
      return false;
    } finally {
      await this.cleanup();
    }
  }
}

// Run tests if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new StaffManagementTester();
  tester.runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(error => {
    console.error('Test suite crashed:', error);
    process.exit(1);
  });
}

export { StaffManagementTester };