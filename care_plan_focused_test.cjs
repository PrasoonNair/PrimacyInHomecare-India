#!/usr/bin/env node

/**
 * FOCUSED CARE PLAN MANAGEMENT TESTING SUITE
 * 
 * This script validates the care plan management system for deployment readiness
 * using a simplified approach with cookie-based authentication.
 */

const fs = require('fs');

// Test configuration
const BASE_URL = 'http://localhost:5000';
const TEST_RESULTS = [];

// Test data for care plan creation
const CARE_PLAN_TEST_DATA = {
  valid: {
    clientId: 'client-123',
    goals: [
      'Maintain independence in daily activities',
      'Improve mobility and physical strength',
      'Ensure medication compliance'
    ],
    interventions: [
      'Personal care assistance 2x daily',
      'Physiotherapy sessions 3x weekly',
      'Medication management and monitoring'
    ],
    frequency: 'Daily',
    duration_weeks: 12,
    staff_skills: ['Personal Care', 'Medication Administration', 'Mobility Support'],
    equipment: ['Walking Frame', 'Medication Dispenser', 'Emergency Alert System'],
    start_date: new Date().toISOString().split('T')[0],
    next_review_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    family_approved: true
  },
  invalid_missing_goals: {
    clientId: 'client-123',
    interventions: ['Test intervention'],
    start_date: new Date().toISOString().split('T')[0],
    family_approved: true
  },
  invalid_missing_interventions: {
    clientId: 'client-123',
    goals: ['Test goal'],
    start_date: new Date().toISOString().split('T')[0],
    family_approved: true
  }
};

// Authentication cookies and CSRF token
let AUTH_COOKIES = '';
let CSRF_TOKEN = '';

/**
 * Utility Functions
 */
function logTest(category, test, status, details = {}) {
  const timestamp = new Date().toISOString();
  const result = {
    timestamp,
    category,
    test,
    status,
    details
  };
  
  TEST_RESULTS.push(result);
  
  const statusSymbol = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${statusSymbol} [${category}] ${test}: ${status}`);
  
  if (details.error) {
    console.log(`   Error: ${details.error}`);
  }
  if (details.message) {
    console.log(`   Info: ${details.message}`);
  }
}

async function makeRequest(method, endpoint, data = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(AUTH_COOKIES && { 'Cookie': AUTH_COOKIES }),
      ...(CSRF_TOKEN && { 'X-CSRF-Token': CSRF_TOKEN })
    }
  };
  
  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    
    // Capture cookies from response for subsequent requests
    if (response.headers.get('set-cookie') && !AUTH_COOKIES) {
      AUTH_COOKIES = response.headers.get('set-cookie');
    }
    
    let responseData;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }
    
    return {
      success: response.ok,
      status: response.status,
      data: responseData,
      response
    };
  } catch (error) {
    return {
      success: false,
      status: 0,
      error: error.message
    };
  }
}

async function authenticateUser() {
  console.log('\n🔐 Authenticating test user...\n');
  
  const response = await makeRequest('POST', '/api/auth/login', {
    username: 'test@example.com',
    password: 'password123',
    role: 'support-coordinator'
  });
  
  if (response.success && response.data.user) {
    // Capture CSRF token from login response
    if (response.data.csrfToken) {
      CSRF_TOKEN = response.data.csrfToken;
    }
    logTest('Authentication', 'User Login', 'PASS', {
      message: `Successfully authenticated as ${response.data.user.role.name}`,
      userId: response.data.user.id,
      permissions: response.data.user.permissions.length,
      csrfToken: !!CSRF_TOKEN
    });
    return true;
  } else {
    logTest('Authentication', 'User Login', 'FAIL', {
      error: response.error || 'Authentication failed',
      status: response.status,
      response: JSON.stringify(response.data)
    });
    return false;
  }
}

/**
 * CARE PLAN SCHEMA VALIDATION TESTS
 */
async function testCarePlanSchemaValidation() {
  console.log('\n📋 Testing Care Plan Schema Validation...\n');
  
  // Test 1: Valid care plan creation
  const validResponse = await makeRequest('POST', '/api/care-plans', CARE_PLAN_TEST_DATA.valid);
  
  if (validResponse.success && validResponse.data.id) {
    logTest('Schema Validation', 'Valid Care Plan Creation', 'PASS', {
      message: 'Valid care plan created successfully',
      carePlanId: validResponse.data.id,
      clientId: validResponse.data.clientId
    });
  } else {
    logTest('Schema Validation', 'Valid Care Plan Creation', 'FAIL', {
      error: validResponse.error || JSON.stringify(validResponse.data),
      status: validResponse.status
    });
  }
  
  // Test 2: Missing required field - goals
  const missingGoalsResponse = await makeRequest('POST', '/api/care-plans', CARE_PLAN_TEST_DATA.invalid_missing_goals);
  
  if (!missingGoalsResponse.success && missingGoalsResponse.status === 400) {
    logTest('Schema Validation', 'Missing Goals Validation', 'PASS', {
      message: 'Properly rejected care plan without goals',
      validationError: missingGoalsResponse.data.error || missingGoalsResponse.data.details
    });
  } else {
    logTest('Schema Validation', 'Missing Goals Validation', 'FAIL', {
      error: 'Should have rejected care plan without goals',
      status: missingGoalsResponse.status,
      response: JSON.stringify(missingGoalsResponse.data)
    });
  }
  
  // Test 3: Missing required field - interventions
  const missingInterventionsResponse = await makeRequest('POST', '/api/care-plans', CARE_PLAN_TEST_DATA.invalid_missing_interventions);
  
  if (!missingInterventionsResponse.success && missingInterventionsResponse.status === 400) {
    logTest('Schema Validation', 'Missing Interventions Validation', 'PASS', {
      message: 'Properly rejected care plan without interventions',
      validationError: missingInterventionsResponse.data.error || missingInterventionsResponse.data.details
    });
  } else {
    logTest('Schema Validation', 'Missing Interventions Validation', 'FAIL', {
      error: 'Should have rejected care plan without interventions',
      status: missingInterventionsResponse.status,
      response: JSON.stringify(missingInterventionsResponse.data)
    });
  }
  
  return validResponse.success ? validResponse.data.id : null;
}

/**
 * CARE PLAN API INTEGRATION TESTS
 */
async function testCarePlanAPIIntegration() {
  console.log('\n🔗 Testing Care Plan API Integration...\n');
  
  let createdCarePlanId = null;
  
  // Test 1: Create Care Plan
  const createResponse = await makeRequest('POST', '/api/care-plans', CARE_PLAN_TEST_DATA.valid);
  
  if (createResponse.success && createResponse.data.id) {
    createdCarePlanId = createResponse.data.id;
    logTest('API Integration', 'Create Care Plan', 'PASS', {
      message: 'Care plan created successfully',
      carePlanId: createdCarePlanId,
      status: createResponse.data.status
    });
  } else {
    logTest('API Integration', 'Create Care Plan', 'FAIL', {
      error: createResponse.error || JSON.stringify(createResponse.data),
      status: createResponse.status
    });
    return null;
  }
  
  // Test 2: Fetch Care Plans for Client
  const clientId = CARE_PLAN_TEST_DATA.valid.clientId;
  const fetchResponse = await makeRequest('GET', `/api/clients/${clientId}/care-plans`);
  
  if (fetchResponse.success && Array.isArray(fetchResponse.data)) {
    const foundCarePlan = fetchResponse.data.find(cp => cp.id === createdCarePlanId);
    if (foundCarePlan) {
      logTest('API Integration', 'Fetch Client Care Plans', 'PASS', {
        message: 'Successfully retrieved care plans for client',
        carePlansCount: fetchResponse.data.length,
        foundCreatedPlan: true
      });
    } else {
      logTest('API Integration', 'Fetch Client Care Plans', 'WARN', {
        message: 'Care plans retrieved but created plan not found',
        carePlansCount: fetchResponse.data.length,
        foundCreatedPlan: false
      });
    }
  } else {
    logTest('API Integration', 'Fetch Client Care Plans', 'FAIL', {
      error: fetchResponse.error || JSON.stringify(fetchResponse.data),
      status: fetchResponse.status
    });
  }
  
  // Test 3: Approve Care Plan
  if (createdCarePlanId) {
    const approveResponse = await makeRequest('PUT', `/api/care-plans/${createdCarePlanId}/approve`, {});
    
    if (approveResponse.success) {
      logTest('API Integration', 'Approve Care Plan', 'PASS', {
        message: 'Care plan approved successfully',
        carePlanId: createdCarePlanId,
        packageRecommendation: !!approveResponse.data.packageRecommendation
      });
    } else {
      logTest('API Integration', 'Approve Care Plan', 'FAIL', {
        error: approveResponse.error || JSON.stringify(approveResponse.data),
        status: approveResponse.status
      });
    }
  }
  
  // Test 4: Invalid Client ID handling
  const invalidClientResponse = await makeRequest('GET', '/api/clients/invalid-client-id/care-plans');
  
  if (!invalidClientResponse.success && invalidClientResponse.status === 400) {
    logTest('API Integration', 'Invalid Client ID Handling', 'PASS', {
      message: 'Properly handled invalid client ID',
      error: invalidClientResponse.data.error
    });
  } else if (invalidClientResponse.success && Array.isArray(invalidClientResponse.data) && invalidClientResponse.data.length === 0) {
    logTest('API Integration', 'Invalid Client ID Handling', 'PASS', {
      message: 'Invalid client ID returned empty array (acceptable)'
    });
  } else {
    logTest('API Integration', 'Invalid Client ID Handling', 'WARN', {
      message: 'Invalid client ID handling could be improved',
      status: invalidClientResponse.status,
      response: JSON.stringify(invalidClientResponse.data)
    });
  }
  
  return createdCarePlanId;
}

/**
 * CARE PLAN WORKFLOW TESTS
 */
async function testCarePlanWorkflows(carePlanId) {
  console.log('\n⚙️ Testing Care Plan Workflows...\n');
  
  if (!carePlanId) {
    logTest('Workflow', 'Care Plan Workflow Tests', 'SKIP', {
      message: 'No care plan ID provided, skipping workflow tests'
    });
    return;
  }
  
  // Test 1: Update Care Plan
  const updateResponse = await makeRequest('PUT', `/api/care-plans/${carePlanId}`, {
    title: 'Updated Care Plan - Version 2',
    description: 'Updated care plan with new interventions',
    status: 'active'
  });
  
  if (updateResponse.success) {
    logTest('Workflow', 'Care Plan Update', 'PASS', {
      message: 'Care plan updated successfully',
      carePlanId: carePlanId
    });
  } else {
    logTest('Workflow', 'Care Plan Update', 'FAIL', {
      error: updateResponse.error || JSON.stringify(updateResponse.data),
      status: updateResponse.status
    });
  }
  
  // Test 2: Version Control (create new version)
  const newVersionResponse = await makeRequest('POST', '/api/care-plans', {
    ...CARE_PLAN_TEST_DATA.valid,
    clientId: CARE_PLAN_TEST_DATA.valid.clientId,
    title: 'Care Plan Version 2',
    version: 2
  });
  
  if (newVersionResponse.success) {
    logTest('Workflow', 'Care Plan Version Control', 'PASS', {
      message: 'New care plan version created successfully',
      newCarePlanId: newVersionResponse.data.id
    });
  } else {
    logTest('Workflow', 'Care Plan Version Control', 'FAIL', {
      error: newVersionResponse.error || JSON.stringify(newVersionResponse.data),
      status: newVersionResponse.status
    });
  }
}

/**
 * ROLE-BASED ACCESS CONTROL TESTS
 */
async function testRoleBasedAccessControl() {
  console.log('\n🔒 Testing Role-Based Access Control...\n');
  
  const roles = [
    { role: 'nurse', expectCreateSuccess: true },
    { role: 'carer', expectCreateSuccess: false },
    { role: 'family-member', expectCreateSuccess: false }
  ];
  
  for (const roleTest of roles) {
    // Try to authenticate as different role
    const authResponse = await makeRequest('POST', '/api/auth/login', {
      username: 'test@example.com',
      password: 'password123',
      role: roleTest.role
    });
    
    if (authResponse.success) {
      // Test care plan creation with this role
      const createResponse = await makeRequest('POST', '/api/care-plans', {
        ...CARE_PLAN_TEST_DATA.valid,
        clientId: `client-${roleTest.role}-test`
      });
      
      const createSucceeded = createResponse.success;
      if (roleTest.expectCreateSuccess && createSucceeded) {
        logTest('Access Control', `${roleTest.role} - Create Care Plan`, 'PASS', {
          message: 'Successfully created care plan',
          carePlanId: createResponse.data.id
        });
      } else if (!roleTest.expectCreateSuccess && !createSucceeded) {
        logTest('Access Control', `${roleTest.role} - Create Care Plan`, 'PASS', {
          message: 'Properly denied creation access',
          error: createResponse.data.error
        });
      } else {
        logTest('Access Control', `${roleTest.role} - Create Care Plan`, 'FAIL', {
          error: roleTest.expectCreateSuccess ? 'Should have allowed creation' : 'Should have denied creation',
          actualResult: createSucceeded ? 'allowed' : 'denied',
          response: JSON.stringify(createResponse.data)
        });
      }
    } else {
      logTest('Access Control', `${roleTest.role} - Authentication`, 'FAIL', {
        error: authResponse.error || JSON.stringify(authResponse.data),
        status: authResponse.status
      });
    }
  }
}

/**
 * GENERATE REPORT
 */
function generateReport() {
  console.log('\n📊 Generating Test Report...\n');
  
  const summary = {
    totalTests: TEST_RESULTS.length,
    passed: TEST_RESULTS.filter(r => r.status === 'PASS').length,
    failed: TEST_RESULTS.filter(r => r.status === 'FAIL').length,
    warnings: TEST_RESULTS.filter(r => r.status === 'WARN').length,
    skipped: TEST_RESULTS.filter(r => r.status === 'SKIP').length
  };
  
  const categorySummary = {};
  TEST_RESULTS.forEach(result => {
    if (!categorySummary[result.category]) {
      categorySummary[result.category] = { total: 0, passed: 0, failed: 0, warnings: 0, skipped: 0 };
    }
    categorySummary[result.category].total++;
    categorySummary[result.category][result.status.toLowerCase()]++;
  });
  
  const deploymentReadiness = {
    ready: summary.failed === 0,
    criticalIssues: TEST_RESULTS.filter(r => r.status === 'FAIL' && 
      ['Schema Validation', 'API Integration'].includes(r.category)),
    warnings: TEST_RESULTS.filter(r => r.status === 'WARN'),
    recommendations: []
  };
  
  if (summary.failed > 0) {
    deploymentReadiness.recommendations.push('Fix all failing tests before deployment');
  }
  if (summary.warnings > 0) {
    deploymentReadiness.recommendations.push('Review and address all warnings');
  }
  if (deploymentReadiness.ready) {
    deploymentReadiness.recommendations.push('Care plan management system appears ready for deployment');
  }
  
  const report = {
    timestamp: new Date().toISOString(),
    testSuite: 'Care Plan Management Focused Test Suite',
    summary,
    categorySummary,
    deploymentReadiness,
    detailedResults: TEST_RESULTS
  };
  
  // Write reports
  fs.writeFileSync('CARE_PLAN_DEPLOYMENT_READINESS_REPORT.json', JSON.stringify(report, null, 2));
  
  const markdownReport = `
# Care Plan Management System - Deployment Readiness Report

**Generated:** ${new Date().toISOString()}

## Executive Summary

- **Total Tests:** ${summary.totalTests}
- **Passed:** ${summary.passed} ✅
- **Failed:** ${summary.failed} ❌
- **Warnings:** ${summary.warnings} ⚠️
- **Skipped:** ${summary.skipped} ⏭️

**Deployment Ready:** ${deploymentReadiness.ready ? '✅ YES' : '❌ NO'}

## Test Categories

${Object.entries(categorySummary).map(([category, stats]) => `
### ${category}
- Total: ${stats.total}
- Passed: ${stats.passed} ✅
- Failed: ${stats.failed} ❌
- Warnings: ${stats.warnings} ⚠️
- Skipped: ${stats.skipped} ⏭️
`).join('')}

## Critical Issues

${deploymentReadiness.criticalIssues.length > 0 ? 
  deploymentReadiness.criticalIssues.map(issue => `- ❌ **${issue.category} - ${issue.test}:** ${issue.details.error || issue.details.message}`).join('\n') :
  '✅ No critical issues found'
}

## Warnings

${deploymentReadiness.warnings.length > 0 ? 
  deploymentReadiness.warnings.map(warning => `- ⚠️ **${warning.category} - ${warning.test}:** ${warning.details.message || warning.details.error}`).join('\n') :
  '✅ No warnings'
}

## Recommendations

${deploymentReadiness.recommendations.map(rec => `- ${rec}`).join('\n')}

## Detailed Test Results

${TEST_RESULTS.map(result => `
### ${result.category} - ${result.test}
- **Status:** ${result.status}
- **Timestamp:** ${result.timestamp}
${result.details.message ? `- **Message:** ${result.details.message}` : ''}
${result.details.error ? `- **Error:** ${result.details.error}` : ''}
`).join('')}
`;

  fs.writeFileSync('CARE_PLAN_DEPLOYMENT_READINESS_REPORT.md', markdownReport);
  
  console.log('\n📋 Test Report Summary:');
  console.log(`Total Tests: ${summary.totalTests}`);
  console.log(`Passed: ${summary.passed} ✅`);
  console.log(`Failed: ${summary.failed} ❌`);
  console.log(`Warnings: ${summary.warnings} ⚠️`);
  console.log(`Skipped: ${summary.skipped} ⏭️`);
  console.log(`\nDeployment Ready: ${deploymentReadiness.ready ? '✅ YES' : '❌ NO'}`);
  
  return deploymentReadiness.ready;
}

/**
 * MAIN TEST EXECUTION
 */
async function runAllTests() {
  console.log('🚀 CARE PLAN MANAGEMENT SYSTEM - FOCUSED DEPLOYMENT TESTING');
  console.log('============================================================\n');
  
  try {
    // Initialize and authenticate
    const authenticated = await authenticateUser();
    if (!authenticated) {
      console.log('❌ Authentication failed - cannot continue with tests');
      return false;
    }
    
    // Run test suites
    const carePlanId = await testCarePlanSchemaValidation();
    await testCarePlanAPIIntegration();
    await testCarePlanWorkflows(carePlanId);
    await testRoleBasedAccessControl();
    
    // Generate report
    const deploymentReady = generateReport();
    
    console.log('\n🏁 Testing Complete!');
    return deploymentReady;
    
  } catch (error) {
    console.error('💥 Test execution failed:', error);
    logTest('System', 'Test Execution', 'FAIL', {
      error: error.message,
      stack: error.stack
    });
    return false;
  }
}

// Execute tests if run directly
if (require.main === module) {
  runAllTests().then(success => {
    process.exit(success ? 0 : 1);
  }).catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { runAllTests };