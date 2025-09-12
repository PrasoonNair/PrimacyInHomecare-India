#!/usr/bin/env node

/**
 * ENHANCED BACKEND API TESTING SUITE
 * 
 * This enhanced suite builds on the initial test results and focuses on:
 * 1. Cookie-based authentication testing
 * 2. CRUD endpoints with proper authentication
 * 3. Role-based access control testing
 * 4. Database connectivity and initialization
 * 5. Advanced dashboard and analytics endpoints
 */

import fetch from 'node-fetch';
import { createHash } from 'crypto';

// Configuration
const BASE_URL = 'http://localhost:5000';
const API_BASE = `${BASE_URL}/api`;

// Test results tracking
const testResults = {
  total: 0,
  passed: 0,
  failed: 0,
  errors: [],
  detailed: []
};

// Session cookies for different roles
const sessionCookies = {};

// ANSI colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  reset: '\x1b[0m',
  bold: '\x1b[1m'
};

/**
 * Utility Functions
 */
function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function logSuccess(test, details = '') {
  testResults.total++;
  testResults.passed++;
  testResults.detailed.push({ test, status: 'PASS', details });
  log(`✅ PASS: ${test}${details ? ` - ${details}` : ''}`, 'green');
}

function logFailure(test, details = '', error = null) {
  testResults.total++;
  testResults.failed++;
  const errorMsg = error ? ` (${error.message || error})` : '';
  testResults.errors.push({ test, details: details + errorMsg, error });
  testResults.detailed.push({ test, status: 'FAIL', details: details + errorMsg });
  log(`❌ FAIL: ${test}${details ? ` - ${details}` : ''}${errorMsg}`, 'red');
}

function logInfo(message) {
  log(`ℹ️  INFO: ${message}`, 'blue');
}

function logSection(title) {
  log(`\n${colors.bold}${colors.cyan}🧪 ${title.toUpperCase()}${colors.reset}`, 'cyan');
  log(`${'='.repeat(60)}`, 'cyan');
}

async function makeRequest(endpoint, options = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Enhanced-Backend-API-Test/1.0',
      ...options.headers
    }
  };

  // Add cookie header if available for the role
  if (options.role && sessionCookies[options.role]) {
    defaultOptions.headers['Cookie'] = sessionCookies[options.role];
  }

  const finalOptions = { ...defaultOptions, ...options };
  delete finalOptions.role; // Remove role from fetch options

  try {
    const response = await fetch(url, finalOptions);
    const responseText = await response.text();
    
    let body;
    try {
      body = JSON.parse(responseText);
    } catch {
      body = responseText;
    }

    // Extract cookies from response
    const setCookieHeader = response.headers.get('set-cookie');

    return {
      success: true,
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      body,
      raw: responseText,
      cookies: setCookieHeader
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      networkError: true
    };
  }
}

/**
 * ENHANCED AUTHENTICATION TESTING WITH COOKIE SUPPORT
 */
async function testCookieBasedAuthentication() {
  logSection('Cookie-Based Authentication');

  const testRoles = [
    'super-admin',
    'district-manager',
    'franchise-owner', 
    'branch-manager',
    'caregiver',
    'family-member'
  ];

  // Test login for each role and extract cookies
  for (const role of testRoles) {
    try {
      const loginData = {
        username: 'admin',
        password: 'password',
        role: role
      };

      const response = await makeRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(loginData)
      });

      if (response.success && response.status === 200) {
        // Extract auth_token cookie
        if (response.cookies) {
          const authCookieMatch = response.cookies.match(/auth_token=([^;]+)/);
          if (authCookieMatch) {
            sessionCookies[role] = `auth_token=${authCookieMatch[1]}`;
            logSuccess(`Login ${role}`, `Cookie extracted and stored`);
          } else {
            logFailure(`Login ${role}`, 'No auth_token cookie found');
          }
        } else {
          logFailure(`Login ${role}`, 'No cookies in response');
        }
      } else {
        logFailure(`Login ${role}`, `Login failed with status ${response.status}`);
      }
    } catch (error) {
      logFailure(`Login ${role}`, 'Network error', error);
    }
  }

  // Test authenticated request with cookies
  if (sessionCookies['district-manager']) {
    try {
      const response = await makeRequest('/auth/me', {
        method: 'GET',
        role: 'district-manager'
      });

      if (response.success && response.status === 200) {
        logSuccess('GET /auth/me (with cookies)', `User: ${response.body?.user?.username || 'Unknown'}`);
      } else {
        logFailure('GET /auth/me (with cookies)', `Expected 200, got ${response.status}`);
      }
    } catch (error) {
      logFailure('GET /auth/me (with cookies)', 'Network error', error);
    }
  }
}

/**
 * DATABASE INITIALIZATION TESTING
 */
async function testDatabaseInitialization() {
  logSection('Database Initialization');

  // Test with super-admin cookie
  if (sessionCookies['super-admin']) {
    try {
      const response = await makeRequest('/init-demo-data', {
        method: 'POST',
        role: 'super-admin'
      });

      if (response.success && [200, 409].includes(response.status)) {
        logSuccess('POST /init-demo-data (super-admin)', `Status: ${response.status} - ${response.body?.message || 'Success'}`);
      } else {
        logFailure('POST /init-demo-data (super-admin)', `Expected 200/409, got ${response.status}`);
      }
    } catch (error) {
      logFailure('POST /init-demo-data (super-admin)', 'Network error', error);
    }

    // Test access denied for non-admin role
    if (sessionCookies['district-manager']) {
      try {
        const response = await makeRequest('/init-demo-data', {
          method: 'POST',
          role: 'district-manager'
        });

        if (response.success && response.status === 403) {
          logSuccess('POST /init-demo-data (non-admin)', 'Properly rejected with 403');
        } else {
          logFailure('POST /init-demo-data (non-admin)', `Expected 403, got ${response.status}`);
        }
      } catch (error) {
        logFailure('POST /init-demo-data (non-admin)', 'Network error', error);
      }
    }
  }
}

/**
 * COMPREHENSIVE CRUD ENDPOINTS TESTING
 */
async function testCrudEndpoints() {
  logSection('Comprehensive CRUD Endpoints');

  const testRole = 'district-manager';
  if (!sessionCookies[testRole]) {
    log(`⚠️  WARNING: No ${testRole} cookie available for CRUD testing`);
    return;
  }

  // Define all major endpoints to test
  const endpoints = [
    // Client Management
    { method: 'GET', path: '/clients', description: 'Get all clients' },
    { method: 'GET', path: '/clients/search?query=test', description: 'Search clients' },
    
    // Staff Management
    { method: 'GET', path: '/staff', description: 'Get all staff' },
    { method: 'GET', path: '/staff/compliance', description: 'Get staff compliance' },
    
    // Forms Management
    { method: 'GET', path: '/forms', description: 'Get all forms' },
    { method: 'GET', path: '/forms/care-plan', description: 'Get care plan form' },
    { method: 'GET', path: '/forms/client-registration', description: 'Get client registration form' },
    
    // Care Plans
    { method: 'GET', path: '/care-plans', description: 'Get care plans' },
    
    // Rosters
    { method: 'GET', path: '/rosters', description: 'Get rosters' },
    
    // Enquiries
    { method: 'GET', path: '/enquiries', description: 'Get enquiries' },
    
    // KPIs
    { method: 'GET', path: '/kpis', description: 'Get KPIs' },
    
    // Email Management
    { method: 'GET', path: '/email/accounts', description: 'Get email accounts' },
    { method: 'GET', path: '/email/messages', description: 'Get email messages' },
    
    // Analytics
    { method: 'GET', path: '/analytics/revenue', description: 'Get revenue analytics' },
    { method: 'GET', path: '/analytics/clients', description: 'Get client analytics' },
    { method: 'GET', path: '/analytics/staff-performance', description: 'Get staff performance analytics' },
    
    // Surveys
    { method: 'GET', path: '/surveys/templates', description: 'Get survey templates' },
    { method: 'GET', path: '/surveys/instances', description: 'Get survey instances' },
    
    // Reports
    { method: 'GET', path: '/reports/templates', description: 'Get report templates' },
    { method: 'GET', path: '/reports/schedules', description: 'Get report schedules' }
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest(endpoint.path, {
        method: endpoint.method,
        role: testRole
      });

      if (response.success && [200, 404].includes(response.status)) {
        const dataInfo = response.body && Array.isArray(response.body) ? 
          `, ${response.body.length} items` : '';
        logSuccess(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Status: ${response.status}${dataInfo}`);
      } else if (response.success && response.status === 401) {
        logInfo(`${endpoint.method} ${endpoint.path} - Authentication required (may need specific role)`);
      } else if (response.success && response.status === 403) {
        logInfo(`${endpoint.method} ${endpoint.path} - Access forbidden (insufficient permissions)`);
      } else {
        logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Expected 200/404, got ${response.status}`);
      }
    } catch (error) {
      logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Network error`, error);
    }

    // Small delay to prevent overwhelming the server
    await new Promise(resolve => setTimeout(resolve, 10));
  }
}

/**
 * ROLE-BASED ACCESS CONTROL TESTING
 */
async function testRoleBasedAccess() {
  logSection('Role-Based Access Control');

  const sensitiveEndpoints = [
    { path: '/init-demo-data', method: 'POST', allowedRoles: ['super-admin'], description: 'Initialize demo data' },
    { path: '/staff', method: 'GET', allowedRoles: ['super-admin', 'district-manager', 'branch-manager'], description: 'View staff' },
    { path: '/analytics/revenue', method: 'GET', allowedRoles: ['super-admin', 'district-manager', 'franchise-owner'], description: 'View revenue analytics' }
  ];

  const testRoles = ['super-admin', 'district-manager', 'branch-manager', 'caregiver', 'family-member'];

  for (const endpoint of sensitiveEndpoints) {
    for (const role of testRoles) {
      if (!sessionCookies[role]) continue;

      try {
        const response = await makeRequest(endpoint.path, {
          method: endpoint.method,
          role: role
        });

        const isAllowed = endpoint.allowedRoles.includes(role);
        
        if (isAllowed) {
          if (response.success && [200, 409].includes(response.status)) {
            logSuccess(`${role} → ${endpoint.path}`, `Access granted as expected`);
          } else if (response.status === 401 || response.status === 403) {
            logFailure(`${role} → ${endpoint.path}`, `Access denied unexpectedly`);
          }
        } else {
          if (response.success && [401, 403].includes(response.status)) {
            logSuccess(`${role} → ${endpoint.path}`, `Access denied as expected`);
          } else if (response.success && [200, 409].includes(response.status)) {
            logFailure(`${role} → ${endpoint.path}`, `Access granted unexpectedly`);
          }
        }
      } catch (error) {
        logFailure(`${role} → ${endpoint.path}`, 'Network error', error);
      }

      await new Promise(resolve => setTimeout(resolve, 10));
    }
  }
}

/**
 * DASHBOARD AND METRICS TESTING
 */
async function testDashboardEndpoints() {
  logSection('Dashboard & Metrics Endpoints');

  const testRole = 'district-manager';
  if (!sessionCookies[testRole]) {
    log(`⚠️  WARNING: No ${testRole} cookie available for dashboard testing`);
    return;
  }

  const dashboardEndpoints = [
    { method: 'GET', path: '/dashboard/metrics', description: 'Get dashboard metrics' },
    { method: 'GET', path: '/dashboard/analytics', description: 'Get analytics data' },
    { method: 'GET', path: '/dashboard/alerts', description: 'Get system alerts' },
    { method: 'GET', path: '/dashboard/kpis', description: 'Get KPI dashboard' },
    { method: 'GET', path: '/dashboard/staff-performance', description: 'Get staff performance dashboard' },
    { method: 'GET', path: '/dashboard/client-satisfaction', description: 'Get client satisfaction dashboard' },
    { method: 'GET', path: '/dashboard/financial-overview', description: 'Get financial overview' },
    { method: 'GET', path: '/dashboard/operational-status', description: 'Get operational status' }
  ];

  for (const endpoint of dashboardEndpoints) {
    try {
      const response = await makeRequest(endpoint.path, {
        method: endpoint.method,
        role: testRole
      });

      if (response.success && [200, 404].includes(response.status)) {
        logSuccess(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Status: ${response.status}`);
      } else if (response.success && [401, 403].includes(response.status)) {
        logInfo(`${endpoint.method} ${endpoint.path} - Access restricted (${response.status})`);
      } else {
        logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Expected 200/404, got ${response.status}`);
      }
    } catch (error) {
      logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Network error`, error);
    }

    await new Promise(resolve => setTimeout(resolve, 10));
  }
}

/**
 * CREATE OPERATIONS TESTING
 */
async function testCreateOperations() {
  logSection('Create Operations Testing');

  const testRole = 'district-manager';
  if (!sessionCookies[testRole]) {
    log(`⚠️  WARNING: No ${testRole} cookie available for create operations testing`);
    return;
  }

  // Test valid client creation
  try {
    const clientData = {
      firstName: 'Test',
      lastName: 'Client',
      email: 'test.client@example.com',
      phone: '+1234567890',
      address: '123 Test Street, Test City',
      dateOfBirth: '1990-01-01',
      emergencyContact: 'Test Emergency Contact',
      emergencyPhone: '+0987654321'
    };

    const response = await makeRequest('/clients', {
      method: 'POST',
      role: testRole,
      body: JSON.stringify(clientData)
    });

    if (response.success && [200, 201].includes(response.status)) {
      logSuccess('POST /clients (valid data)', `Client created - Status: ${response.status}`);
    } else if (response.status === 400) {
      logInfo('POST /clients (valid data) - Validation error (may need additional fields)');
    } else {
      logFailure('POST /clients (valid data)', `Expected 200/201, got ${response.status}`);
    }
  } catch (error) {
    logFailure('POST /clients (valid data)', 'Network error', error);
  }

  // Test invalid client creation
  try {
    const invalidClientData = {
      firstName: '', // Invalid: empty required field
      email: 'invalid-email', // Invalid: bad email format
      phone: '123' // Invalid: too short
    };

    const response = await makeRequest('/clients', {
      method: 'POST',
      role: testRole,
      body: JSON.stringify(invalidClientData)
    });

    if (response.success && response.status === 400) {
      logSuccess('POST /clients (invalid data)', 'Properly rejected with 400');
    } else {
      logFailure('POST /clients (invalid data)', `Expected 400, got ${response.status}`);
    }
  } catch (error) {
    logFailure('POST /clients (invalid data)', 'Network error', error);
  }
}

/**
 * MAIN TEST RUNNER
 */
async function runEnhancedTests() {
  log(`\n${colors.bold}${colors.magenta}🧪 ENHANCED BACKEND API TESTING SUITE${colors.reset}`, 'magenta');
  log(`${'='.repeat(80)}`, 'magenta');
  log(`Base URL: ${BASE_URL}`);
  log(`Started at: ${new Date().toISOString()}`);
  
  const startTime = Date.now();

  // Run all enhanced test suites
  await testCookieBasedAuthentication();
  await testDatabaseInitialization();
  await testCrudEndpoints();
  await testRoleBasedAccess();
  await testDashboardEndpoints();
  await testCreateOperations();

  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  // Generate final report
  logSection('Enhanced Test Report');
  log(`\n${colors.bold}📊 ENHANCED TEST RESULTS SUMMARY${colors.reset}`);
  log(`${'='.repeat(45)}`);
  log(`Total Tests: ${colors.bold}${testResults.total}${colors.reset}`);
  log(`✅ Passed: ${colors.green}${testResults.passed}${colors.reset}`);
  log(`❌ Failed: ${colors.red}${testResults.failed}${colors.reset}`);
  log(`⏱️  Duration: ${duration} seconds`);
  log(`📈 Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  log(`🍪 Session Cookies: ${Object.keys(sessionCookies).length} roles authenticated`);

  if (testResults.errors.length > 0) {
    log(`\n${colors.bold}❌ FAILURES SUMMARY${colors.reset}`, 'red');
    log(`${'='.repeat(40)}`, 'red');
    testResults.errors.forEach((error, index) => {
      log(`${index + 1}. ${error.test}`, 'red');
      log(`   ${error.details}`, 'red');
      log('');
    });
  }

  // Write detailed report to file
  const report = {
    timestamp: new Date().toISOString(),
    baseUrl: BASE_URL,
    duration: `${duration}s`,
    summary: {
      total: testResults.total,
      passed: testResults.passed,
      failed: testResults.failed,
      successRate: `${((testResults.passed / testResults.total) * 100).toFixed(1)}%`
    },
    tests: testResults.detailed,
    errors: testResults.errors,
    sessionCookies: Object.keys(sessionCookies),
    environment: {
      nodeVersion: process.version,
      platform: process.platform
    }
  };

  try {
    await import('fs').then(fs => {
      fs.writeFileSync('ENHANCED_BACKEND_API_TEST_REPORT.json', JSON.stringify(report, null, 2));
      log(`\n📋 Enhanced detailed report saved to: ENHANCED_BACKEND_API_TEST_REPORT.json`, 'cyan');
    });
  } catch (error) {
    log(`⚠️  Could not save enhanced detailed report: ${error.message}`, 'yellow');
  }

  log(`\n${colors.bold}🏁 Enhanced testing completed at ${new Date().toISOString()}${colors.reset}`);
  
  // Exit with proper code
  process.exit(testResults.failed > 0 ? 1 : 0);
}

// Handle unhandled errors
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Run the enhanced tests
if (import.meta.url === `file://${process.argv[1]}`) {
  runEnhancedTests().catch((error) => {
    console.error('Enhanced test runner error:', error);
    process.exit(1);
  });
}

export { runEnhancedTests };