#!/usr/bin/env node

/**
 * COMPREHENSIVE CARE PLAN MANAGEMENT TESTING SUITE
 * 
 * This script validates the complete care plan management system for deployment readiness
 * covering creation, validation, approval workflows, API integration, and data integrity.
 */

const fs = require('fs');
const path = require('path');

// Test configuration
const BASE_URL = 'http://localhost:5000';
const TEST_RESULTS = [];
const PERFORMANCE_METRICS = [];

// Test data for care plan creation
const CARE_PLAN_TEST_DATA = {
  valid: {
    clientId: 'client-123',
    planType: 'initial',
    status: 'draft',
    priority: 'medium',
    title: 'Comprehensive Home Care Plan',
    description: 'Detailed care plan for comprehensive home support services',
    startDate: new Date().toISOString().split('T')[0],
    nextReviewDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    duration: 12,
    totalHours: 40,
    familyApproval: true,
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
    family_approved: true
  },
  invalid: {
    // Missing required fields
    missing_goals: {
      clientId: 'client-123',
      interventions: ['Test intervention'],
      start_date: new Date().toISOString().split('T')[0],
      family_approved: true
    },
    missing_interventions: {
      clientId: 'client-123',
      goals: ['Test goal'],
      start_date: new Date().toISOString().split('T')[0],
      family_approved: true
    },
    missing_start_date: {
      clientId: 'client-123',
      goals: ['Test goal'],
      interventions: ['Test intervention'],
      family_approved: true
    },
    missing_family_approval: {
      clientId: 'client-123',
      goals: ['Test goal'],
      interventions: ['Test intervention'],
      start_date: new Date().toISOString().split('T')[0]
    }
  },
  edge_cases: {
    empty_arrays: {
      clientId: 'client-123',
      goals: [],
      interventions: [],
      start_date: new Date().toISOString().split('T')[0],
      family_approved: true
    },
    invalid_date_format: {
      clientId: 'client-123',
      goals: ['Test goal'],
      interventions: ['Test intervention'],
      start_date: 'invalid-date',
      family_approved: true
    },
    invalid_boolean: {
      clientId: 'client-123',
      goals: ['Test goal'],
      interventions: ['Test intervention'],
      start_date: new Date().toISOString().split('T')[0],
      family_approved: 'yes' // Should be boolean
    }
  }
};

// Authentication token for testing
let AUTH_TOKEN = null;

/**
 * Utility Functions
 */
function logTest(category, test, status, details = {}, performance = null) {
  const timestamp = new Date().toISOString();
  const result = {
    timestamp,
    category,
    test,
    status,
    details,
    performance
  };
  
  TEST_RESULTS.push(result);
  
  if (performance) {
    PERFORMANCE_METRICS.push({
      timestamp,
      test: `${category} - ${test}`,
      ...performance
    });
  }
  
  const statusSymbol = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${statusSymbol} [${category}] ${test}: ${status}`);
  
  if (details.error) {
    console.log(`   Error: ${details.error}`);
  }
  if (details.message) {
    console.log(`   Info: ${details.message}`);
  }
}

async function makeRequest(method, endpoint, data = null, expectedStatus = null) {
  const startTime = Date.now();
  
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(AUTH_TOKEN && { 'Authorization': `Bearer ${AUTH_TOKEN}` }),
      ...(AUTH_TOKEN && { 'Cookie': `auth_token=${AUTH_TOKEN}` })
    }
  };
  
  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    options.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const responseTime = Date.now() - startTime;
    
    let responseData;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      responseData = await response.text();
    }
    
    const performance = {
      responseTime,
      status: response.status,
      endpoint,
      method
    };
    
    if (expectedStatus && response.status !== expectedStatus) {
      throw new Error(`Expected status ${expectedStatus}, got ${response.status}: ${JSON.stringify(responseData)}`);
    }
    
    return {
      success: response.ok,
      status: response.status,
      data: responseData,
      performance
    };
  } catch (error) {
    const responseTime = Date.now() - startTime;
    return {
      success: false,
      status: 0,
      error: error.message,
      performance: {
        responseTime,
        status: 0,
        endpoint,
        method,
        error: error.message
      }
    };
  }
}

async function authenticateUser() {
  console.log('\n🔐 Authenticating test user...\n');
  
  const response = await makeRequest('POST', '/api/auth/login', {
    username: 'test@example.com',
    password: 'password123',
    role: 'support-coordinator' // Role that can manage care plans
  });
  
  if (response.success && response.data.token) {
    AUTH_TOKEN = response.data.token;
    logTest('Authentication', 'User Login', 'PASS', {
      message: 'Successfully authenticated with support-coordinator role'
    }, response.performance);
    return true;
  } else {
    logTest('Authentication', 'User Login', 'FAIL', {
      error: response.error || 'Authentication failed',
      response: response.data
    }, response.performance);
    return false;
  }
}

/**
 * CARE PLAN SCHEMA VALIDATION TESTS
 */
async function testCarePlanSchemaValidation() {
  console.log('\n📋 Testing Care Plan Schema Validation...\n');
  
  // Test valid care plan creation
  const validResponse = await makeRequest('POST', '/api/care-plans', CARE_PLAN_TEST_DATA.valid);
  
  if (validResponse.success) {
    logTest('Schema Validation', 'Valid Care Plan Creation', 'PASS', {
      message: 'Valid care plan created successfully',
      carePlanId: validResponse.data.id
    }, validResponse.performance);
  } else {
    logTest('Schema Validation', 'Valid Care Plan Creation', 'FAIL', {
      error: validResponse.error,
      response: validResponse.data
    }, validResponse.performance);
  }
  
  // Test missing required fields
  for (const [testName, testData] of Object.entries(CARE_PLAN_TEST_DATA.invalid)) {
    const response = await makeRequest('POST', '/api/care-plans', testData);
    
    if (!response.success && response.status === 400) {
      logTest('Schema Validation', `Missing Required Field - ${testName}`, 'PASS', {
        message: 'Properly rejected invalid data',
        validationErrors: response.data.details || response.data.error
      }, response.performance);
    } else {
      logTest('Schema Validation', `Missing Required Field - ${testName}`, 'FAIL', {
        error: 'Should have rejected invalid data',
        response: response.data,
        status: response.status
      }, response.performance);
    }
  }
  
  // Test edge cases
  for (const [testName, testData] of Object.entries(CARE_PLAN_TEST_DATA.edge_cases)) {
    const response = await makeRequest('POST', '/api/care-plans', testData);
    
    const expectedToFail = ['empty_arrays', 'invalid_date_format', 'invalid_boolean'];
    const shouldFail = expectedToFail.includes(testName);
    
    if (shouldFail && !response.success) {
      logTest('Schema Validation', `Edge Case - ${testName}`, 'PASS', {
        message: 'Properly handled edge case',
        validationErrors: response.data.details || response.data.error
      }, response.performance);
    } else if (!shouldFail && response.success) {
      logTest('Schema Validation', `Edge Case - ${testName}`, 'PASS', {
        message: 'Edge case handled correctly',
        carePlanId: response.data.id
      }, response.performance);
    } else {
      logTest('Schema Validation', `Edge Case - ${testName}`, 'FAIL', {
        error: shouldFail ? 'Should have rejected invalid data' : 'Should have accepted valid data',
        response: response.data,
        status: response.status
      }, response.performance);
    }
  }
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
      data: createResponse.data
    }, createResponse.performance);
  } else {
    logTest('API Integration', 'Create Care Plan', 'FAIL', {
      error: createResponse.error,
      response: createResponse.data
    }, createResponse.performance);
    return; // Cannot continue without created care plan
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
      }, fetchResponse.performance);
    } else {
      logTest('API Integration', 'Fetch Client Care Plans', 'WARN', {
        message: 'Care plans retrieved but created plan not found',
        carePlansCount: fetchResponse.data.length,
        foundCreatedPlan: false
      }, fetchResponse.performance);
    }
  } else {
    logTest('API Integration', 'Fetch Client Care Plans', 'FAIL', {
      error: fetchResponse.error,
      response: fetchResponse.data
    }, fetchResponse.performance);
  }
  
  // Test 3: Approve Care Plan
  const approveResponse = await makeRequest('PUT', `/api/care-plans/${createdCarePlanId}/approve`, {});
  
  if (approveResponse.success) {
    logTest('API Integration', 'Approve Care Plan', 'PASS', {
      message: 'Care plan approved successfully',
      approvalData: approveResponse.data,
      packageRecommendation: !!approveResponse.data.packageRecommendation
    }, approveResponse.performance);
  } else {
    logTest('API Integration', 'Approve Care Plan', 'FAIL', {
      error: approveResponse.error,
      response: approveResponse.data
    }, approveResponse.performance);
  }
  
  // Test 4: Invalid Client ID handling
  const invalidClientResponse = await makeRequest('GET', '/api/clients/invalid-client-id/care-plans');
  
  if (!invalidClientResponse.success && invalidClientResponse.status === 400) {
    logTest('API Integration', 'Invalid Client ID Handling', 'PASS', {
      message: 'Properly handled invalid client ID',
      error: invalidClientResponse.data.error
    }, invalidClientResponse.performance);
  } else {
    logTest('API Integration', 'Invalid Client ID Handling', 'FAIL', {
      error: 'Should have rejected invalid client ID',
      status: invalidClientResponse.status,
      response: invalidClientResponse.data
    }, invalidClientResponse.performance);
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
  
  // Test 1: Care Plan Status Transitions
  const statusTransitions = [
    { from: 'draft', to: 'pending-approval' },
    { from: 'pending-approval', to: 'approved' },
    { from: 'approved', to: 'active' }
  ];
  
  for (const transition of statusTransitions) {
    const updateResponse = await makeRequest('PUT', `/api/care-plans/${carePlanId}`, {
      status: transition.to
    });
    
    if (updateResponse.success) {
      logTest('Workflow', `Status Transition ${transition.from} → ${transition.to}`, 'PASS', {
        message: 'Status updated successfully',
        newStatus: transition.to
      }, updateResponse.performance);
    } else {
      logTest('Workflow', `Status Transition ${transition.from} → ${transition.to}`, 'FAIL', {
        error: updateResponse.error,
        response: updateResponse.data
      }, updateResponse.performance);
    }
  }
  
  // Test 2: Care Plan Version Control
  const versionResponse = await makeRequest('PUT', `/api/care-plans/${carePlanId}`, {
    version: 2,
    title: 'Updated Care Plan - Version 2',
    description: 'Updated care plan with new interventions'
  });
  
  if (versionResponse.success) {
    logTest('Workflow', 'Care Plan Version Control', 'PASS', {
      message: 'Care plan version updated successfully',
      newVersion: versionResponse.data.version
    }, versionResponse.performance);
  } else {
    logTest('Workflow', 'Care Plan Version Control', 'FAIL', {
      error: versionResponse.error,
      response: versionResponse.data
    }, versionResponse.performance);
  }
}

/**
 * ROLE-BASED ACCESS CONTROL TESTS
 */
async function testRoleBasedAccessControl() {
  console.log('\n🔒 Testing Role-Based Access Control...\n');
  
  const roles = [
    { role: 'support-coordinator', canCreate: true, canApprove: true },
    { role: 'nurse', canCreate: true, canApprove: false },
    { role: 'carer', canCreate: false, canApprove: false },
    { role: 'family-member', canCreate: false, canApprove: false }
  ];
  
  for (const roleTest of roles) {
    // Authenticate as different role
    const authResponse = await makeRequest('POST', '/api/auth/login', {
      username: 'test@example.com',
      password: 'password123',
      role: roleTest.role
    });
    
    if (authResponse.success) {
      AUTH_TOKEN = authResponse.data.token;
      
      // Test care plan creation
      const createResponse = await makeRequest('POST', '/api/care-plans', {
        ...CARE_PLAN_TEST_DATA.valid,
        clientId: `client-${roleTest.role}-test`
      });
      
      const createShouldPass = roleTest.canCreate;
      if (createShouldPass && createResponse.success) {
        logTest('Access Control', `${roleTest.role} - Create Care Plan`, 'PASS', {
          message: 'Successfully created care plan',
          carePlanId: createResponse.data.id
        }, createResponse.performance);
        
        // Test care plan approval if creation succeeded
        const approveResponse = await makeRequest('PUT', `/api/care-plans/${createResponse.data.id}/approve`, {});
        
        const approveShouldPass = roleTest.canApprove;
        if (approveShouldPass && approveResponse.success) {
          logTest('Access Control', `${roleTest.role} - Approve Care Plan`, 'PASS', {
            message: 'Successfully approved care plan'
          }, approveResponse.performance);
        } else if (!approveShouldPass && !approveResponse.success) {
          logTest('Access Control', `${roleTest.role} - Approve Care Plan`, 'PASS', {
            message: 'Properly denied approval access',
            error: approveResponse.data.error
          }, approveResponse.performance);
        } else {
          logTest('Access Control', `${roleTest.role} - Approve Care Plan`, 'FAIL', {
            error: approveShouldPass ? 'Should have allowed approval' : 'Should have denied approval',
            response: approveResponse.data
          }, approveResponse.performance);
        }
      } else if (!createShouldPass && !createResponse.success) {
        logTest('Access Control', `${roleTest.role} - Create Care Plan`, 'PASS', {
          message: 'Properly denied creation access',
          error: createResponse.data.error
        }, createResponse.performance);
      } else {
        logTest('Access Control', `${roleTest.role} - Create Care Plan`, 'FAIL', {
          error: createShouldPass ? 'Should have allowed creation' : 'Should have denied creation',
          response: createResponse.data
        }, createResponse.performance);
      }
    } else {
      logTest('Access Control', `${roleTest.role} - Authentication`, 'FAIL', {
        error: authResponse.error,
        response: authResponse.data
      }, authResponse.performance);
    }
  }
}

/**
 * DATA INTEGRITY TESTS
 */
async function testDataIntegrity() {
  console.log('\n🔍 Testing Data Integrity...\n');
  
  // Re-authenticate as support coordinator for data integrity tests
  const authResponse = await makeRequest('POST', '/api/auth/login', {
    username: 'test@example.com',
    password: 'password123',
    role: 'support-coordinator'
  });
  
  if (authResponse.success) {
    AUTH_TOKEN = authResponse.data.token;
  }
  
  // Test 1: UUID Handling
  const uuidTests = [
    { id: 'invalid-uuid', shouldFail: true },
    { id: '00000000-0000-0000-0000-000000000000', shouldFail: false },
    { id: 'client-123', shouldFail: false } // Some systems allow string IDs
  ];
  
  for (const uuidTest of uuidTests) {
    const response = await makeRequest('GET', `/api/clients/${uuidTest.id}/care-plans`);
    
    if (uuidTest.shouldFail && !response.success) {
      logTest('Data Integrity', `UUID Validation - ${uuidTest.id}`, 'PASS', {
        message: 'Properly rejected invalid UUID',
        error: response.data.error
      }, response.performance);
    } else if (!uuidTest.shouldFail && (response.success || response.status === 404)) {
      logTest('Data Integrity', `UUID Validation - ${uuidTest.id}`, 'PASS', {
        message: 'UUID format accepted',
        status: response.status
      }, response.performance);
    } else {
      logTest('Data Integrity', `UUID Validation - ${uuidTest.id}`, 'FAIL', {
        error: uuidTest.shouldFail ? 'Should have rejected invalid UUID' : 'Should have accepted valid UUID',
        response: response.data
      }, response.performance);
    }
  }
  
  // Test 2: Data Structure Validation
  const structureTests = [
    {
      name: 'Complex Goals Array',
      data: {
        ...CARE_PLAN_TEST_DATA.valid,
        goals: [
          { description: 'Goal 1', priority: 'high', targetDate: '2024-12-31' },
          { description: 'Goal 2', priority: 'medium', targetDate: '2024-11-30' }
        ]
      }
    },
    {
      name: 'Complex Interventions Array',
      data: {
        ...CARE_PLAN_TEST_DATA.valid,
        interventions: [
          { type: 'personal-care', frequency: 'daily', duration: 60 },
          { type: 'medication', frequency: 'twice-daily', duration: 15 }
        ]
      }
    }
  ];
  
  for (const structureTest of structureTests) {
    const response = await makeRequest('POST', '/api/care-plans', structureTest.data);
    
    if (response.success) {
      logTest('Data Integrity', `Data Structure - ${structureTest.name}`, 'PASS', {
        message: 'Complex data structure handled correctly',
        carePlanId: response.data.id
      }, response.performance);
    } else {
      logTest('Data Integrity', `Data Structure - ${structureTest.name}`, 'FAIL', {
        error: response.error,
        response: response.data
      }, response.performance);
    }
  }
}

/**
 * PERFORMANCE TESTS
 */
async function testPerformance() {
  console.log('\n⚡ Testing Performance...\n');
  
  const performanceTests = [
    {
      name: 'Care Plan Creation Performance',
      test: () => makeRequest('POST', '/api/care-plans', CARE_PLAN_TEST_DATA.valid),
      threshold: 1000 // 1 second
    },
    {
      name: 'Care Plan Fetch Performance',
      test: () => makeRequest('GET', '/api/clients/client-123/care-plans'),
      threshold: 500 // 500ms
    },
    {
      name: 'Care Plan Approval Performance',
      test: async () => {
        const createResponse = await makeRequest('POST', '/api/care-plans', CARE_PLAN_TEST_DATA.valid);
        if (createResponse.success) {
          return makeRequest('PUT', `/api/care-plans/${createResponse.data.id}/approve`, {});
        }
        return { success: false, error: 'Failed to create care plan for approval test' };
      },
      threshold: 1500 // 1.5 seconds
    }
  ];
  
  for (const perfTest of performanceTests) {
    const startTime = Date.now();
    const response = await perfTest.test();
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    if (response.success && duration <= perfTest.threshold) {
      logTest('Performance', perfTest.name, 'PASS', {
        message: `Completed in ${duration}ms (threshold: ${perfTest.threshold}ms)`,
        duration,
        threshold: perfTest.threshold
      }, { responseTime: duration, status: response.status });
    } else if (response.success && duration > perfTest.threshold) {
      logTest('Performance', perfTest.name, 'WARN', {
        message: `Completed but exceeded threshold: ${duration}ms > ${perfTest.threshold}ms`,
        duration,
        threshold: perfTest.threshold
      }, { responseTime: duration, status: response.status });
    } else {
      logTest('Performance', perfTest.name, 'FAIL', {
        error: response.error,
        duration,
        threshold: perfTest.threshold
      }, { responseTime: duration, status: response.status || 0 });
    }
  }
}

/**
 * GENERATE COMPREHENSIVE REPORT
 */
function generateReport() {
  console.log('\n📊 Generating Comprehensive Test Report...\n');
  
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
  
  const performanceSummary = {
    averageResponseTime: PERFORMANCE_METRICS.length > 0 
      ? Math.round(PERFORMANCE_METRICS.reduce((sum, m) => sum + m.responseTime, 0) / PERFORMANCE_METRICS.length)
      : 0,
    slowestEndpoint: PERFORMANCE_METRICS.length > 0 
      ? PERFORMANCE_METRICS.reduce((prev, current) => (prev.responseTime > current.responseTime) ? prev : current)
      : null,
    fastestEndpoint: PERFORMANCE_METRICS.length > 0 
      ? PERFORMANCE_METRICS.reduce((prev, current) => (prev.responseTime < current.responseTime) ? prev : current)
      : null
  };
  
  const deploymentReadiness = {
    ready: summary.failed === 0,
    criticalIssues: TEST_RESULTS.filter(r => r.status === 'FAIL' && 
      ['Schema Validation', 'API Integration', 'Data Integrity'].includes(r.category)),
    warnings: TEST_RESULTS.filter(r => r.status === 'WARN'),
    recommendations: []
  };
  
  // Generate recommendations
  if (summary.failed > 0) {
    deploymentReadiness.recommendations.push('Fix all failing tests before deployment');
  }
  if (summary.warnings > 0) {
    deploymentReadiness.recommendations.push('Review and address all warnings');
  }
  if (performanceSummary.averageResponseTime > 1000) {
    deploymentReadiness.recommendations.push('Optimize API performance - average response time exceeds 1 second');
  }
  if (deploymentReadiness.ready) {
    deploymentReadiness.recommendations.push('System appears ready for deployment');
  }
  
  const report = {
    timestamp: new Date().toISOString(),
    testSuite: 'Care Plan Management Comprehensive Test Suite',
    summary,
    categorySummary,
    performanceSummary,
    deploymentReadiness,
    detailedResults: TEST_RESULTS,
    performanceMetrics: PERFORMANCE_METRICS
  };
  
  // Write report to file
  fs.writeFileSync('CARE_PLAN_DEPLOYMENT_READINESS_REPORT.json', JSON.stringify(report, null, 2));
  
  // Write markdown report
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

## Performance Summary

- **Average Response Time:** ${performanceSummary.averageResponseTime}ms
${performanceSummary.slowestEndpoint ? `- **Slowest Endpoint:** ${performanceSummary.slowestEndpoint.test} (${performanceSummary.slowestEndpoint.responseTime}ms)` : ''}
${performanceSummary.fastestEndpoint ? `- **Fastest Endpoint:** ${performanceSummary.fastestEndpoint.test} (${performanceSummary.fastestEndpoint.responseTime}ms)` : ''}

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
${result.performance ? `- **Response Time:** ${result.performance.responseTime}ms` : ''}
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
  console.log(`\nReports saved to:`);
  console.log(`- CARE_PLAN_DEPLOYMENT_READINESS_REPORT.json`);
  console.log(`- CARE_PLAN_DEPLOYMENT_READINESS_REPORT.md`);
  
  return deploymentReadiness.ready;
}

/**
 * MAIN TEST EXECUTION
 */
async function runAllTests() {
  console.log('🚀 CARE PLAN MANAGEMENT SYSTEM - COMPREHENSIVE DEPLOYMENT TESTING');
  console.log('================================================================\n');
  
  try {
    // Initialize and authenticate
    const authenticated = await authenticateUser();
    if (!authenticated) {
      console.log('❌ Authentication failed - cannot continue with tests');
      return false;
    }
    
    // Run all test suites
    await testCarePlanSchemaValidation();
    const carePlanId = await testCarePlanAPIIntegration();
    await testCarePlanWorkflows(carePlanId);
    await testRoleBasedAccessControl();
    await testDataIntegrity();
    await testPerformance();
    
    // Generate comprehensive report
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

module.exports = { runAllTests, TEST_RESULTS, PERFORMANCE_METRICS };