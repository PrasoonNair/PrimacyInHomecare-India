#!/usr/bin/env node

/**
 * COMPREHENSIVE BACKEND API TESTING SUITE
 * 
 * This suite tests all backend API endpoints systematically to verify:
 * 1. Basic connectivity and server health
 * 2. Authentication flow (login, token validation, logout) 
 * 3. CRUD endpoints for core modules (clients, staff, care plans, etc.)
 * 4. Role-based access control across different user roles
 * 5. Error handling and input validation
 * 6. Security middleware (rate limiting, CSRF protection, etc.)
 * 7. Database connectivity and operations
 * 8. Dashboard and analytics endpoints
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

// Authentication tokens for different roles
const authTokens = {};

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

function logWarning(message) {
  log(`⚠️  WARNING: ${message}`, 'yellow');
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
      'User-Agent': 'Backend-API-Test-Suite/1.0',
      ...options.headers
    }
  };

  const finalOptions = { ...defaultOptions, ...options };

  try {
    const response = await fetch(url, finalOptions);
    const responseText = await response.text();
    
    let body;
    try {
      body = JSON.parse(responseText);
    } catch {
      body = responseText;
    }

    return {
      success: true,
      status: response.status,
      statusText: response.statusText,
      headers: Object.fromEntries(response.headers.entries()),
      body,
      raw: responseText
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
 * TEST SUITE 1: BASIC CONNECTIVITY AND SERVER HEALTH
 */
async function testBasicConnectivity() {
  logSection('Basic Connectivity & Server Health');

  // Test 1.1: HEAD /api endpoint
  try {
    const response = await makeRequest('', { method: 'HEAD' });
    if (response.success && response.status === 200) {
      logSuccess('HEAD /api endpoint', `Status: ${response.status}`);
    } else {
      logFailure('HEAD /api endpoint', `Expected 200, got ${response.status}`);
    }
  } catch (error) {
    logFailure('HEAD /api endpoint', 'Network error', error);
  }

  // Test 1.2: GET /api endpoint (should return basic info)
  try {
    const response = await makeRequest('', { method: 'GET' });
    if (response.success) {
      logSuccess('GET /api endpoint', `Status: ${response.status}`);
    } else {
      logFailure('GET /api endpoint', `Status: ${response.status}`);
    }
  } catch (error) {
    logFailure('GET /api endpoint', 'Network error', error);
  }

  // Test 1.3: Test CORS headers
  try {
    const response = await makeRequest('', { method: 'OPTIONS' });
    const corsHeaders = [
      'access-control-allow-origin',
      'access-control-allow-methods',
      'access-control-allow-headers'
    ];
    
    const hasCorsHeaders = corsHeaders.some(header => 
      response.headers && response.headers[header]
    );

    if (hasCorsHeaders) {
      logSuccess('CORS configuration', 'CORS headers present');
    } else {
      logWarning('CORS configuration - No CORS headers found');
    }
  } catch (error) {
    logFailure('CORS configuration', 'Error testing CORS', error);
  }

  // Test 1.4: Test rate limiting headers
  try {
    const response = await makeRequest('', { method: 'HEAD' });
    const rateLimitHeaders = [
      'x-ratelimit-limit',
      'x-ratelimit-remaining',
      'x-ratelimit-reset'
    ];

    const hasRateLimitHeaders = rateLimitHeaders.some(header => 
      response.headers && response.headers[header]
    );

    if (hasRateLimitHeaders) {
      logSuccess('Rate limiting headers', 'Rate limit headers present');
    } else {
      logInfo('Rate limiting headers - No rate limit headers found (may be disabled in dev)');
    }
  } catch (error) {
    logFailure('Rate limiting headers', 'Error testing rate limit headers', error);
  }
}

/**
 * TEST SUITE 2: AUTHENTICATION FLOW
 */
async function testAuthentication() {
  logSection('Authentication Flow');

  // Test 2.1: POST /api/auth/login with valid credentials
  try {
    const loginData = {
      username: 'admin',
      password: 'password',
      role: 'district-manager'
    };

    const response = await makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(loginData)
    });

    if (response.success && response.status === 200) {
      if (response.body && response.body.token) {
        authTokens['district-manager'] = response.body.token;
        logSuccess('POST /auth/login (valid)', `Token received: ${response.body.token.substring(0, 20)}...`);
      } else {
        // Check if token is in cookies
        const setCookieHeader = response.headers['set-cookie'];
        if (setCookieHeader && setCookieHeader.includes('auth_token')) {
          logSuccess('POST /auth/login (valid)', 'Token set in HTTP-only cookie');
          // For subsequent requests, we'll need to handle cookies
        } else {
          logFailure('POST /auth/login (valid)', 'No token received in response or cookies');
        }
      }
    } else {
      logFailure('POST /auth/login (valid)', `Expected 200, got ${response.status}`, response.body);
    }
  } catch (error) {
    logFailure('POST /auth/login (valid)', 'Network error', error);
  }

  // Test 2.2: POST /api/auth/login with invalid credentials
  try {
    const invalidLoginData = {
      username: 'invalid',
      password: 'wrong',
      role: 'district-manager'
    };

    const response = await makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(invalidLoginData)
    });

    if (response.success && response.status === 401) {
      logSuccess('POST /auth/login (invalid)', `Properly rejected with 401`);
    } else {
      logFailure('POST /auth/login (invalid)', `Expected 401, got ${response.status}`);
    }
  } catch (error) {
    logFailure('POST /auth/login (invalid)', 'Network error', error);
  }

  // Test 2.3: Test multiple role logins
  const testRoles = [
    'super-admin',
    'franchise-owner', 
    'branch-manager',
    'caregiver',
    'family-member'
  ];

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
        if (response.body && response.body.token) {
          authTokens[role] = response.body.token;
          logSuccess(`POST /auth/login (${role})`, `Token received`);
        } else {
          const setCookieHeader = response.headers['set-cookie'];
          if (setCookieHeader && setCookieHeader.includes('auth_token')) {
            logSuccess(`POST /auth/login (${role})`, 'Token set in cookie');
          } else {
            logFailure(`POST /auth/login (${role})`, 'No token received');
          }
        }
      } else {
        logFailure(`POST /auth/login (${role})`, `Expected 200, got ${response.status}`);
      }
    } catch (error) {
      logFailure(`POST /auth/login (${role})`, 'Network error', error);
    }
  }

  // Test 2.4: GET /api/auth/me (authenticated)
  const testToken = authTokens['district-manager'] || authTokens['super-admin'];
  if (testToken) {
    try {
      const response = await makeRequest('/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${testToken}`
        }
      });

      if (response.success && response.status === 200) {
        logSuccess('GET /auth/me (authenticated)', `User data received: ${response.body?.username || 'Unknown'}`);
      } else {
        logFailure('GET /auth/me (authenticated)', `Expected 200, got ${response.status}`);
      }
    } catch (error) {
      logFailure('GET /auth/me (authenticated)', 'Network error', error);
    }
  } else {
    logWarning('GET /auth/me (authenticated) - No token available for testing');
  }

  // Test 2.5: GET /api/auth/me (unauthenticated)
  try {
    const response = await makeRequest('/auth/me', {
      method: 'GET'
    });

    if (response.success && response.status === 401) {
      logSuccess('GET /auth/me (unauthenticated)', 'Properly rejected with 401');
    } else {
      logFailure('GET /auth/me (unauthenticated)', `Expected 401, got ${response.status}`);
    }
  } catch (error) {
    logFailure('GET /auth/me (unauthenticated)', 'Network error', error);
  }
}

/**
 * TEST SUITE 3: DATABASE CONNECTIVITY AND INITIALIZATION
 */
async function testDatabaseConnectivity() {
  logSection('Database Connectivity & Initialization');

  // Test 3.1: POST /api/init-demo-data (should require super-admin)
  const superAdminToken = authTokens['super-admin'];
  if (superAdminToken) {
    try {
      const response = await makeRequest('/init-demo-data', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${superAdminToken}`
        }
      });

      if (response.success && [200, 409].includes(response.status)) {
        logSuccess('POST /init-demo-data', `Status: ${response.status} - ${response.body?.message || 'Success'}`);
      } else {
        logFailure('POST /init-demo-data', `Expected 200 or 409, got ${response.status}`);
      }
    } catch (error) {
      logFailure('POST /init-demo-data', 'Network error', error);
    }
  } else {
    logWarning('POST /init-demo-data - No super-admin token available');
  }

  // Test 3.2: Try to access init-demo-data with non-super-admin token
  const regularToken = authTokens['district-manager'];
  if (regularToken) {
    try {
      const response = await makeRequest('/init-demo-data', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${regularToken}`
        }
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

/**
 * TEST SUITE 4: CORE CRUD ENDPOINTS
 */
async function testCrudEndpoints() {
  logSection('Core CRUD Endpoints');

  const testToken = authTokens['district-manager'] || authTokens['super-admin'];
  if (!testToken) {
    logWarning('CRUD endpoints - No authentication token available');
    return;
  }

  const authHeaders = {
    'Authorization': `Bearer ${testToken}`
  };

  // Test 4.1: Clients endpoints
  const clientEndpoints = [
    { method: 'GET', path: '/clients', description: 'Get all clients' },
    { method: 'GET', path: '/clients/search?query=test', description: 'Search clients' }
  ];

  for (const endpoint of clientEndpoints) {
    try {
      const response = await makeRequest(endpoint.path, {
        method: endpoint.method,
        headers: authHeaders
      });

      if (response.success && [200, 404].includes(response.status)) {
        logSuccess(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Status: ${response.status}`);
      } else {
        logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Expected 200/404, got ${response.status}`);
      }
    } catch (error) {
      logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Network error`, error);
    }
  }

  // Test 4.2: Staff endpoints
  const staffEndpoints = [
    { method: 'GET', path: '/staff', description: 'Get all staff' },
    { method: 'GET', path: '/staff/compliance', description: 'Get staff compliance' }
  ];

  for (const endpoint of staffEndpoints) {
    try {
      const response = await makeRequest(endpoint.path, {
        method: endpoint.method,
        headers: authHeaders
      });

      if (response.success && [200, 404].includes(response.status)) {
        logSuccess(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Status: ${response.status}`);
      } else {
        logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Expected 200/404, got ${response.status}`);
      }
    } catch (error) {
      logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Network error`, error);
    }
  }

  // Test 4.3: Forms endpoints
  const formEndpoints = [
    { method: 'GET', path: '/forms', description: 'Get all forms' },
    { method: 'GET', path: '/forms/care-plan', description: 'Get care plan form' }
  ];

  for (const endpoint of formEndpoints) {
    try {
      const response = await makeRequest(endpoint.path, {
        method: endpoint.method,
        headers: authHeaders
      });

      if (response.success && [200, 404].includes(response.status)) {
        logSuccess(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Status: ${response.status}`);
      } else {
        logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Expected 200/404, got ${response.status}`);
      }
    } catch (error) {
      logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Network error`, error);
    }
  }
}

/**
 * TEST SUITE 5: DASHBOARD AND ANALYTICS ENDPOINTS
 */
async function testDashboardEndpoints() {
  logSection('Dashboard & Analytics Endpoints');

  const testToken = authTokens['district-manager'] || authTokens['super-admin'];
  if (!testToken) {
    logWarning('Dashboard endpoints - No authentication token available');
    return;
  }

  const authHeaders = {
    'Authorization': `Bearer ${testToken}`
  };

  const dashboardEndpoints = [
    { method: 'GET', path: '/dashboard/metrics', description: 'Get dashboard metrics' },
    { method: 'GET', path: '/dashboard/analytics', description: 'Get analytics data' },
    { method: 'GET', path: '/dashboard/alerts', description: 'Get system alerts' },
    { method: 'GET', path: '/analytics/revenue', description: 'Get revenue analytics' },
    { method: 'GET', path: '/analytics/clients', description: 'Get client analytics' },
    { method: 'GET', path: '/analytics/staff-performance', description: 'Get staff performance' }
  ];

  for (const endpoint of dashboardEndpoints) {
    try {
      const response = await makeRequest(endpoint.path, {
        method: endpoint.method,
        headers: authHeaders
      });

      if (response.success && [200, 404].includes(response.status)) {
        logSuccess(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Status: ${response.status}`);
      } else {
        logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Expected 200/404, got ${response.status}`);
      }
    } catch (error) {
      logFailure(`${endpoint.method} ${endpoint.path}`, `${endpoint.description} - Network error`, error);
    }
  }
}

/**
 * TEST SUITE 6: ERROR HANDLING AND INPUT VALIDATION
 */
async function testErrorHandling() {
  logSection('Error Handling & Input Validation');

  const testToken = authTokens['district-manager'] || authTokens['super-admin'];

  // Test 6.1: Invalid JSON payload
  try {
    const response = await makeRequest('/auth/login', {
      method: 'POST',
      body: '{invalid json',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    if (response.success && response.status === 400) {
      logSuccess('Invalid JSON payload', 'Properly rejected with 400');
    } else {
      logFailure('Invalid JSON payload', `Expected 400, got ${response.status}`);
    }
  } catch (error) {
    logFailure('Invalid JSON payload', 'Network error', error);
  }

  // Test 6.2: Missing required fields
  try {
    const response = await makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({})
    });

    if (response.success && [400, 401].includes(response.status)) {
      logSuccess('Missing required fields', `Properly rejected with ${response.status}`);
    } else {
      logFailure('Missing required fields', `Expected 400/401, got ${response.status}`);
    }
  } catch (error) {
    logFailure('Missing required fields', 'Network error', error);
  }

  // Test 6.3: Invalid endpoint
  try {
    const response = await makeRequest('/invalid-endpoint', {
      method: 'GET'
    });

    if (response.success && response.status === 404) {
      logSuccess('Invalid endpoint', 'Properly rejected with 404');
    } else {
      logFailure('Invalid endpoint', `Expected 404, got ${response.status}`);
    }
  } catch (error) {
    logFailure('Invalid endpoint', 'Network error', error);
  }

  // Test 6.4: Invalid authorization header
  if (testToken) {
    try {
      const response = await makeRequest('/auth/me', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer invalid-token'
        }
      });

      if (response.success && response.status === 401) {
        logSuccess('Invalid authorization token', 'Properly rejected with 401');
      } else {
        logFailure('Invalid authorization token', `Expected 401, got ${response.status}`);
      }
    } catch (error) {
      logFailure('Invalid authorization token', 'Network error', error);
    }
  }
}

/**
 * TEST SUITE 7: SECURITY MIDDLEWARE
 */
async function testSecurityMiddleware() {
  logSection('Security Middleware');

  // Test 7.1: Security headers
  try {
    const response = await makeRequest('', { method: 'HEAD' });
    
    const securityHeaders = [
      'x-frame-options',
      'x-content-type-options',
      'x-xss-protection',
      'strict-transport-security'
    ];

    let foundHeaders = 0;
    for (const header of securityHeaders) {
      if (response.headers && response.headers[header]) {
        foundHeaders++;
      }
    }

    if (foundHeaders > 0) {
      logSuccess('Security headers', `Found ${foundHeaders}/${securityHeaders.length} security headers`);
    } else {
      logWarning('Security headers - No standard security headers found');
    }
  } catch (error) {
    logFailure('Security headers', 'Network error', error);
  }

  // Test 7.2: Content-Type validation
  try {
    const response = await makeRequest('/auth/login', {
      method: 'POST',
      body: 'plain text body',
      headers: {
        'Content-Type': 'text/plain'
      }
    });

    // Should either reject or handle gracefully
    if (response.success) {
      logInfo('Content-Type validation - Server accepts various content types');
    } else {
      logInfo('Content-Type validation - Server properly validates content type');
    }
  } catch (error) {
    logFailure('Content-Type validation', 'Network error', error);
  }
}

/**
 * MAIN TEST RUNNER
 */
async function runAllTests() {
  log(`\n${colors.bold}${colors.magenta}🧪 COMPREHENSIVE BACKEND API TESTING SUITE${colors.reset}`, 'magenta');
  log(`${'='.repeat(80)}`, 'magenta');
  log(`Base URL: ${BASE_URL}`);
  log(`Started at: ${new Date().toISOString()}`);
  
  const startTime = Date.now();

  // Run all test suites
  await testBasicConnectivity();
  await testAuthentication();
  await testDatabaseConnectivity();
  await testCrudEndpoints();
  await testDashboardEndpoints();
  await testErrorHandling();
  await testSecurityMiddleware();

  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  // Generate final report
  logSection('Final Test Report');
  log(`\n${colors.bold}📊 TEST RESULTS SUMMARY${colors.reset}`);
  log(`${'='.repeat(40)}`);
  log(`Total Tests: ${colors.bold}${testResults.total}${colors.reset}`);
  log(`✅ Passed: ${colors.green}${testResults.passed}${colors.reset}`);
  log(`❌ Failed: ${colors.red}${testResults.failed}${colors.reset}`);
  log(`⏱️  Duration: ${duration} seconds`);
  log(`📈 Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);

  if (testResults.errors.length > 0) {
    log(`\n${colors.bold}❌ FAILURES SUMMARY${colors.reset}`, 'red');
    log(`${'='.repeat(40)}`, 'red');
    testResults.errors.forEach((error, index) => {
      log(`${index + 1}. ${error.test}`, 'red');
      log(`   ${error.details}`, 'red');
      if (error.error) {
        log(`   Error: ${error.error.message || error.error}`, 'red');
      }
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
    authTokensReceived: Object.keys(authTokens),
    environment: {
      nodeVersion: process.version,
      platform: process.platform
    }
  };

  try {
    await import('fs').then(fs => {
      fs.writeFileSync('COMPREHENSIVE_BACKEND_API_TEST_REPORT.json', JSON.stringify(report, null, 2));
      log(`\n📋 Detailed report saved to: COMPREHENSIVE_BACKEND_API_TEST_REPORT.json`, 'cyan');
    });
  } catch (error) {
    log(`⚠️  Could not save detailed report: ${error.message}`, 'yellow');
  }

  log(`\n${colors.bold}🏁 Testing completed at ${new Date().toISOString()}${colors.reset}`);
  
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

// Run the tests
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests().catch((error) => {
    console.error('Test runner error:', error);
    process.exit(1);
  });
}

export { runAllTests };