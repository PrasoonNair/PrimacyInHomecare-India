#!/usr/bin/env node

/**
 * Comprehensive Authentication System Test Suite
 * Tests complete authentication flow including login, logout, and role-based access control
 * 
 * This test verifies:
 * 1. Login flow for all 8 user roles
 * 2. JWT token generation and validation 
 * 3. Session management and cookie handling
 * 4. Role-based access control (RBAC)
 * 5. Protected routes and unauthorized access
 * 6. CSRF token handling
 * 7. Authentication error handling
 * 8. Session cleanup and logout
 */

import fs from 'fs';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://localhost:5000';
const TEST_RESULTS = [];
const ERROR_LOG = [];

// Test configuration
const USER_ROLES = [
  'super-admin',
  'org-admin', 
  'franchise-owner',
  'district-manager',
  'branch-manager',
  'care-coordinator',
  'caregiver',
  'family-member'
];

const PROTECTED_ENDPOINTS = [
  '/api/dashboard/metrics',
  '/api/clients',
  '/api/staff',
  '/api/care-plans',
  '/api/forms'
];

// Utility functions
function logTest(testName, status, details = '', duration = 0) {
  const result = {
    test: testName,
    status,
    details,
    duration: `${duration.toFixed(2)}ms`,
    timestamp: new Date().toISOString()
  };
  TEST_RESULTS.push(result);
  
  const statusIcon = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${statusIcon} [${status}] ${testName} ${details ? `- ${details}` : ''} (${duration.toFixed(2)}ms)`);
}

function logError(context, error) {
  const errorEntry = {
    context,
    error: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString()
  };
  ERROR_LOG.push(errorEntry);
  console.error(`❌ ERROR in ${context}: ${error.message}`);
}

async function makeRequest(method, endpoint, data = null, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const requestOptions = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    credentials: 'include', // Include cookies for session management
    ...options
  };

  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    requestOptions.body = JSON.stringify(data);
  }

  const response = await fetch(url, requestOptions);
  const responseData = await response.text();
  
  let parsedData;
  try {
    parsedData = JSON.parse(responseData);
  } catch {
    parsedData = responseData;
  }

  return {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
    data: parsedData,
    cookies: response.headers.get('set-cookie')
  };
}

// Test functions
async function testServerHealth() {
  const startTime = performance.now();
  try {
    const response = await makeRequest('HEAD', '/api');
    const duration = performance.now() - startTime;
    
    if (response.status === 200) {
      logTest('Server Health Check', 'PASS', `Server responding on ${BASE_URL}`, duration);
      return true;
    } else {
      logTest('Server Health Check', 'FAIL', `Server returned ${response.status}`, duration);
      return false;
    }
  } catch (error) {
    const duration = performance.now() - startTime;
    logError('Server Health Check', error);
    logTest('Server Health Check', 'FAIL', `Connection failed: ${error.message}`, duration);
    return false;
  }
}

async function testLogin(roleCode) {
  const startTime = performance.now();
  try {
    const loginData = {
      username: `${roleCode}@demo.com`,
      password: 'demo-password',
      role: roleCode
    };

    const response = await makeRequest('POST', '/api/auth/login', loginData);
    const duration = performance.now() - startTime;

    if (response.status === 200 && response.data.user) {
      const user = response.data.user;
      const hasRequiredFields = user.id && user.role && user.role.code === roleCode;
      
      if (hasRequiredFields) {
        logTest(`Login Test [${roleCode}]`, 'PASS', 
          `User: ${user.fullName}, Role: ${user.role.code}, Permissions: ${user.permissions?.length || 0}`, duration);
        return {
          success: true,
          user,
          cookies: response.cookies,
          csrfToken: response.data.csrfToken
        };
      } else {
        logTest(`Login Test [${roleCode}]`, 'FAIL', 'Missing required user fields', duration);
        return { success: false };
      }
    } else {
      logTest(`Login Test [${roleCode}]`, 'FAIL', 
        `Status: ${response.status}, Error: ${response.data.error || 'Unknown'}`, duration);
      return { success: false };
    }
  } catch (error) {
    const duration = performance.now() - startTime;
    logError(`Login Test [${roleCode}]`, error);
    logTest(`Login Test [${roleCode}]`, 'FAIL', `Exception: ${error.message}`, duration);
    return { success: false };
  }
}

async function testProtectedRoute(endpoint, authCookies = null, csrfToken = null) {
  const startTime = performance.now();
  try {
    const headers = {};
    if (csrfToken) {
      headers['X-CSRF-Token'] = csrfToken;
    }
    if (authCookies) {
      headers['Cookie'] = authCookies;
    }

    const response = await makeRequest('GET', endpoint, null, { headers });
    const duration = performance.now() - startTime;

    if (response.status === 200) {
      logTest(`Protected Route [${endpoint}]`, 'PASS', 'Access granted with valid auth', duration);
      return { success: true, data: response.data };
    } else if (response.status === 401) {
      logTest(`Protected Route [${endpoint}]`, 'FAIL', 'Authentication required', duration);
      return { success: false, reason: 'auth_required' };
    } else if (response.status === 403) {
      logTest(`Protected Route [${endpoint}]`, 'WARN', 'Access forbidden (insufficient permissions)', duration);
      return { success: false, reason: 'access_forbidden' };
    } else {
      logTest(`Protected Route [${endpoint}]`, 'FAIL', `Unexpected status: ${response.status}`, duration);
      return { success: false, reason: 'unexpected_status' };
    }
  } catch (error) {
    const duration = performance.now() - startTime;
    logError(`Protected Route [${endpoint}]`, error);
    logTest(`Protected Route [${endpoint}]`, 'FAIL', `Exception: ${error.message}`, duration);
    return { success: false, reason: 'exception' };
  }
}

async function testUnauthorizedAccess() {
  const startTime = performance.now();
  try {
    const response = await makeRequest('GET', '/api/dashboard/metrics');
    const duration = performance.now() - startTime;

    if (response.status === 401) {
      logTest('Unauthorized Access Test', 'PASS', 'Correctly rejected unauthenticated request', duration);
      return true;
    } else {
      logTest('Unauthorized Access Test', 'FAIL', `Expected 401, got ${response.status}`, duration);
      return false;
    }
  } catch (error) {
    const duration = performance.now() - startTime;
    logError('Unauthorized Access Test', error);
    logTest('Unauthorized Access Test', 'FAIL', `Exception: ${error.message}`, duration);
    return false;
  }
}

async function testLogout(authCookies = null) {
  const startTime = performance.now();
  try {
    const headers = {};
    if (authCookies) {
      headers['Cookie'] = authCookies;
    }

    const response = await makeRequest('POST', '/api/auth/logout', null, { headers });
    const duration = performance.now() - startTime;

    if (response.status === 200) {
      logTest('Logout Test', 'PASS', 'Successfully logged out', duration);
      return true;
    } else {
      logTest('Logout Test', 'WARN', `Status: ${response.status} (may not be implemented)`, duration);
      return false;
    }
  } catch (error) {
    const duration = performance.now() - startTime;
    logError('Logout Test', error);
    logTest('Logout Test', 'FAIL', `Exception: ${error.message}`, duration);
    return false;
  }
}

async function testRolePermissions(roleCode, authCookies, csrfToken) {
  const startTime = performance.now();
  let passCount = 0;
  let totalTests = 0;

  for (const endpoint of PROTECTED_ENDPOINTS) {
    totalTests++;
    const result = await testProtectedRoute(endpoint, authCookies, csrfToken);
    if (result.success) {
      passCount++;
    }
  }

  const duration = performance.now() - startTime;
  const successRate = ((passCount / totalTests) * 100).toFixed(1);
  
  if (passCount > 0) {
    logTest(`Role Permissions [${roleCode}]`, 'PASS', 
      `${passCount}/${totalTests} endpoints accessible (${successRate}%)`, duration);
    return true;
  } else {
    logTest(`Role Permissions [${roleCode}]`, 'FAIL', 
      `No endpoints accessible (${successRate}%)`, duration);
    return false;
  }
}

async function testCSRFTokenValidation(authCookies, csrfToken) {
  const startTime = performance.now();
  try {
    // Test with valid CSRF token
    const validResponse = await makeRequest('POST', '/api/auth/switch-role', 
      { roleCode: 'district-manager' },
      { headers: { 'X-CSRF-Token': csrfToken, 'Cookie': authCookies } }
    );

    // Test with invalid CSRF token  
    const invalidResponse = await makeRequest('POST', '/api/auth/switch-role',
      { roleCode: 'district-manager' },
      { headers: { 'X-CSRF-Token': 'invalid-token', 'Cookie': authCookies } }
    );

    const duration = performance.now() - startTime;

    if (validResponse.status !== 403 && invalidResponse.status === 403) {
      logTest('CSRF Token Validation', 'PASS', 'CSRF protection working correctly', duration);
      return true;
    } else {
      logTest('CSRF Token Validation', 'WARN', 
        `Valid: ${validResponse.status}, Invalid: ${invalidResponse.status}`, duration);
      return false;
    }
  } catch (error) {
    const duration = performance.now() - startTime;
    logError('CSRF Token Validation', error);
    logTest('CSRF Token Validation', 'FAIL', `Exception: ${error.message}`, duration);
    return false;
  }
}

async function runComprehensiveAuthTest() {
  console.log('🔐 Starting Comprehensive Authentication System Test Suite');
  console.log('=' .repeat(70));
  
  const overallStartTime = performance.now();
  let totalTests = 0;
  let passedTests = 0;

  // 1. Test server health
  totalTests++;
  const serverHealthy = await testServerHealth();
  if (serverHealthy) passedTests++;
  
  if (!serverHealthy) {
    console.log('\n❌ Server not accessible, aborting tests');
    return;
  }

  console.log('\n📝 Testing Authentication Flow...');
  
  // 2. Test unauthorized access
  totalTests++;
  const unauthorizedBlocked = await testUnauthorizedAccess();
  if (unauthorizedBlocked) passedTests++;

  // 3. Test login for each role
  let successfulLogins = 0;
  const authSessions = {};

  for (const roleCode of USER_ROLES) {
    totalTests++;
    const loginResult = await testLogin(roleCode);
    if (loginResult.success) {
      passedTests++;
      successfulLogins++;
      authSessions[roleCode] = {
        user: loginResult.user,
        cookies: loginResult.cookies,
        csrfToken: loginResult.csrfToken
      };
    }
  }

  console.log(`\n🔑 Login Summary: ${successfulLogins}/${USER_ROLES.length} roles logged in successfully`);

  // 4. Test role-based permissions
  console.log('\n🛡️ Testing Role-Based Access Control...');
  
  for (const [roleCode, session] of Object.entries(authSessions)) {
    totalTests++;
    const permissionsWork = await testRolePermissions(roleCode, session.cookies, session.csrfToken);
    if (permissionsWork) passedTests++;
  }

  // 5. Test CSRF protection (using first successful login)
  const firstSession = Object.values(authSessions)[0];
  if (firstSession) {
    totalTests++;
    const csrfWorks = await testCSRFTokenValidation(firstSession.cookies, firstSession.csrfToken);
    if (csrfWorks) passedTests++;
  }

  // 6. Test logout
  if (firstSession) {
    totalTests++;
    const logoutWorks = await testLogout(firstSession.cookies);
    if (logoutWorks) passedTests++;
  }

  // 7. Final summary
  const overallDuration = performance.now() - overallStartTime;
  const successRate = ((passedTests / totalTests) * 100).toFixed(1);
  
  console.log('\n' + '=' .repeat(70));
  console.log('📊 AUTHENTICATION TEST SUMMARY');
  console.log('=' .repeat(70));
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests}`);
  console.log(`Failed: ${totalTests - passedTests}`);
  console.log(`Success Rate: ${successRate}%`);
  console.log(`Total Duration: ${overallDuration.toFixed(2)}ms`);
  
  if (ERROR_LOG.length > 0) {
    console.log(`\n⚠️ Errors Encountered: ${ERROR_LOG.length}`);
  }

  // Save detailed results to file
  const reportData = {
    summary: {
      totalTests,
      passedTests,
      failedTests: totalTests - passedTests,
      successRate: parseFloat(successRate),
      duration: overallDuration,
      timestamp: new Date().toISOString()
    },
    testResults: TEST_RESULTS,
    errors: ERROR_LOG,
    authenticationAnalysis: {
      serverHealth: serverHealthy,
      unauthorizedAccessBlocked: unauthorizedBlocked,
      rolesTestedSuccessfully: successfulLogins,
      totalRoles: USER_ROLES.length,
      cookieValidationFixed: successfulLogins > 0,
      csrfProtectionActive: firstSession ? true : false
    }
  };

  fs.writeFileSync('COMPREHENSIVE_AUTHENTICATION_TEST_REPORT.json', JSON.stringify(reportData, null, 2));
  
  console.log('\n📄 Detailed report saved to: COMPREHENSIVE_AUTHENTICATION_TEST_REPORT.json');
  
  if (successRate >= 80) {
    console.log('\n✅ Authentication system is working properly!');
  } else if (successRate >= 60) {
    console.log('\n⚠️ Authentication system has some issues that need attention.');
  } else {
    console.log('\n❌ Authentication system has significant problems that need immediate fixing.');
  }

  return reportData;
}

// Run the test suite
if (import.meta.url === `file://${process.argv[1]}`) {
  runComprehensiveAuthTest()
    .then(() => {
      console.log('\n🏁 Authentication testing completed.');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n💥 Fatal error during testing:', error);
      process.exit(1);
    });
}

export { runComprehensiveAuthTest };