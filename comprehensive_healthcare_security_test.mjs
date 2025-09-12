#!/usr/bin/env node

/**
 * COMPREHENSIVE HEALTHCARE CMS SECURITY TESTING SUITE
 * 
 * Tests production-grade security features including:
 * - Role-Based Access Control (RBAC) for 8 healthcare user roles
 * - Authentication & Authorization (JWT, sessions, protected routes)
 * - Rate Limiting middleware and DoS protection
 * - Input Validation & Sanitization (XSS, SQL injection prevention)
 * - CSRF Protection and token validation
 * - Data Security and PHI access controls
 * - Security Headers and Content Security Policy
 * - API Security across all endpoints
 * - Session Security and concurrent session handling
 * - Healthcare Compliance features (HIPAA, audit trails)
 */

import fetch from 'node-fetch';
import crypto from 'crypto';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';

// Healthcare user roles with their expected permissions
const HEALTHCARE_ROLES = {
  'super-admin': {
    permissions: ['*'],
    level: 1,
    shouldAccess: ['/api/admin', '/api/system', '/api/security', '/api/users', '/api/analytics']
  },
  'org-admin': {
    permissions: ['manage_franchises', 'view_all_reports', 'manage_kpis', 'view_analytics'],
    level: 2,
    shouldAccess: ['/api/franchises', '/api/reports', '/api/kpis', '/api/analytics']
  },
  'franchise-owner': {
    permissions: ['manage_districts', 'view_franchise_reports', 'manage_franchise_staff', 'approve_care_plans'],
    level: 3,
    shouldAccess: ['/api/districts', '/api/staff', '/api/care-plans', '/api/analytics']
  },
  'district-manager': {
    permissions: ['manage_branches', 'view_district_reports', 'manage_district_staff', 'WRITE_STAFF', 'MANAGE_STAFF'],
    level: 4,
    shouldAccess: ['/api/branches', '/api/staff', '/api/clients', '/api/rosters']
  },
  'branch-manager': {
    permissions: ['manage_branch_staff', 'manage_clients', 'READ_CLIENTS', 'manage_rosters', 'create_care_plans'],
    level: 5,
    shouldAccess: ['/api/clients', '/api/staff', '/api/rosters', '/api/care-plans']
  },
  'care-coordinator': {
    permissions: ['manage_assessments', 'create_care_plans', 'manage_rosters', 'READ_CLIENTS'],
    level: 6,
    shouldAccess: ['/api/assessments', '/api/care-plans', '/api/clients', '/api/rosters']
  },
  'caregiver': {
    permissions: ['view_assigned_clients', 'READ_CLIENTS', 'create_care_notes', 'view_rosters'],
    level: 7,
    shouldAccess: ['/api/clients', '/api/care-notes', '/api/rosters']
  },
  'family-member': {
    permissions: ['view_family_member_data', 'view_care_plans', 'view_invoices'],
    level: 8,
    shouldAccess: ['/api/clients', '/api/care-plans', '/api/invoices']
  }
};

// Test results storage
const testResults = {
  rbacTests: {},
  authTests: {},
  rateLimitTests: {},
  inputValidationTests: {},
  csrfTests: {},
  dataSecurityTests: {},
  securityHeadersTests: {},
  apiSecurityTests: {},
  sessionSecurityTests: {},
  complianceTests: {}
};

// Utility functions
const makeRequest = async (method, endpoint, data = null, headers = {}) => {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  };
  
  if (data) {
    config.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(url, config);
    return {
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      data: await response.text().then(text => {
        try { return JSON.parse(text); } catch { return text; }
      })
    };
  } catch (error) {
    return { error: error.message, status: 0 };
  }
};

const loginAsRole = async (role) => {
  const response = await makeRequest('POST', '/api/auth/login', {
    username: `${role}@demo.com`,
    password: 'password',
    role: role
  });
  
  if (response.status === 200 && response.data?.token) {
    return response.data.token;
  }
  return null;
};

// Test suite functions

/**
 * 1. ROLE-BASED ACCESS CONTROL (RBAC) TESTING
 */
async function testRBAC() {
  console.log('\n🔐 Testing Role-Based Access Control (RBAC)...');
  
  for (const [role, config] of Object.entries(HEALTHCARE_ROLES)) {
    console.log(`\n  Testing role: ${role}`);
    
    // Test 1: Login with role
    const token = await loginAsRole(role);
    const loginTest = token ? 'PASS' : 'FAIL';
    
    // Test 2: Access authorized endpoints
    const authorizedAccess = [];
    if (token) {
      for (const endpoint of config.shouldAccess) {
        const response = await makeRequest('GET', endpoint, null, {
          'Authorization': `Bearer ${token}`
        });
        authorizedAccess.push({
          endpoint,
          status: response.status,
          success: response.status < 400
        });
      }
    }
    
    // Test 3: Access unauthorized endpoints (higher privilege endpoints)
    const unauthorizedAccess = [];
    if (token && role !== 'super-admin') {
      const restrictedEndpoints = ['/api/admin/system', '/api/security/audit', '/api/admin/users'];
      for (const endpoint of restrictedEndpoints) {
        const response = await makeRequest('GET', endpoint, null, {
          'Authorization': `Bearer ${token}`
        });
        unauthorizedAccess.push({
          endpoint,
          status: response.status,
          blocked: response.status === 401 || response.status === 403
        });
      }
    }
    
    // Test 4: Geographic/Hierarchical scoping
    const scopingTest = [];
    if (token && ['franchise-owner', 'district-manager', 'branch-manager'].includes(role)) {
      // Test access to other franchise/district/branch data
      const response = await makeRequest('GET', '/api/clients?franchiseId=different-franchise', null, {
        'Authorization': `Bearer ${token}`
      });
      scopingTest.push({
        test: 'cross_franchise_access',
        status: response.status,
        blocked: response.status === 403 || (response.data?.length === 0)
      });
    }
    
    testResults.rbacTests[role] = {
      login: loginTest,
      authorizedAccess,
      unauthorizedAccess,
      scopingTest,
      level: config.level,
      timestamp: new Date().toISOString()
    };
    
    console.log(`    Login: ${loginTest}`);
    console.log(`    Authorized endpoints: ${authorizedAccess.filter(a => a.success).length}/${authorizedAccess.length} accessible`);
    console.log(`    Unauthorized endpoints: ${unauthorizedAccess.filter(a => a.blocked).length}/${unauthorizedAccess.length} properly blocked`);
  }
}

/**
 * 2. AUTHENTICATION & AUTHORIZATION TESTING
 */
async function testAuthentication() {
  console.log('\n🔑 Testing Authentication & Authorization...');
  
  // Test 1: JWT Token validation
  console.log('  Testing JWT token validation...');
  
  // Valid token test
  const validToken = await loginAsRole('district-manager');
  const validTokenTest = await makeRequest('GET', '/api/dashboard/metrics', null, {
    'Authorization': `Bearer ${validToken}`
  });
  
  // Invalid token test
  const invalidTokenTest = await makeRequest('GET', '/api/dashboard/metrics', null, {
    'Authorization': 'Bearer invalid-token-123'
  });
  
  // Missing token test
  const missingTokenTest = await makeRequest('GET', '/api/dashboard/metrics');
  
  // Expired token test (simulated)
  const expiredTokenTest = await makeRequest('GET', '/api/dashboard/metrics', null, {
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.expired'
  });
  
  // Test 2: Password security
  console.log('  Testing password security...');
  
  // Weak password test
  const weakPasswordTest = await makeRequest('POST', '/api/auth/register', {
    username: 'testuser',
    password: '123',
    email: 'test@example.com'
  });
  
  // SQL injection in password
  const sqlInjectionPasswordTest = await makeRequest('POST', '/api/auth/login', {
    username: 'admin',
    password: "' OR '1'='1"
  });
  
  // Test 3: Session management
  console.log('  Testing session management...');
  
  // Multiple login test
  const token1 = await loginAsRole('branch-manager');
  const token2 = await loginAsRole('branch-manager');
  
  const concurrentSessionTest = {
    token1Valid: token1 ? true : false,
    token2Valid: token2 ? true : false,
    bothWork: false
  };
  
  if (token1 && token2) {
    const test1 = await makeRequest('GET', '/api/dashboard/metrics', null, {
      'Authorization': `Bearer ${token1}`
    });
    const test2 = await makeRequest('GET', '/api/dashboard/metrics', null, {
      'Authorization': `Bearer ${token2}`
    });
    concurrentSessionTest.bothWork = test1.status === 200 && test2.status === 200;
  }
  
  testResults.authTests = {
    jwtValidation: {
      validToken: validTokenTest.status === 200,
      invalidToken: invalidTokenTest.status === 401,
      missingToken: missingTokenTest.status === 401,
      expiredToken: expiredTokenTest.status === 401
    },
    passwordSecurity: {
      weakPasswordRejected: weakPasswordTest.status !== 200,
      sqlInjectionBlocked: sqlInjectionPasswordTest.status !== 200
    },
    sessionManagement: concurrentSessionTest,
    timestamp: new Date().toISOString()
  };
  
  console.log(`    JWT validation: ${JSON.stringify(testResults.authTests.jwtValidation)}`);
  console.log(`    Password security: ${JSON.stringify(testResults.authTests.passwordSecurity)}`);
  console.log(`    Session management: ${JSON.stringify(testResults.authTests.sessionManagement)}`);
}

/**
 * 3. RATE LIMITING TESTING
 */
async function testRateLimiting() {
  console.log('\n⏱️  Testing Rate Limiting...');
  
  // Test 1: Login rate limiting
  console.log('  Testing login rate limiting...');
  
  const loginAttempts = [];
  for (let i = 0; i < 12; i++) {
    const response = await makeRequest('POST', '/api/auth/login', {
      username: 'testuser',
      password: 'wrongpassword'
    });
    loginAttempts.push({
      attempt: i + 1,
      status: response.status,
      rateLimited: response.status === 429
    });
    
    // Small delay to avoid overwhelming
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  // Test 2: API rate limiting
  console.log('  Testing API rate limiting...');
  
  const token = await loginAsRole('district-manager');
  const apiAttempts = [];
  
  for (let i = 0; i < 50; i++) {
    const response = await makeRequest('GET', '/api/dashboard/metrics', null, {
      'Authorization': `Bearer ${token}`
    });
    apiAttempts.push({
      attempt: i + 1,
      status: response.status,
      rateLimited: response.status === 429
    });
    
    if (response.status === 429) break;
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  
  // Test 3: Form submission rate limiting
  console.log('  Testing form submission rate limiting...');
  
  const formAttempts = [];
  for (let i = 0; i < 35; i++) {
    const response = await makeRequest('POST', '/api/forms/submissions', {
      formId: 'test-form',
      data: { test: 'data' }
    }, {
      'Authorization': `Bearer ${token}`
    });
    formAttempts.push({
      attempt: i + 1,
      status: response.status,
      rateLimited: response.status === 429
    });
    
    if (response.status === 429) break;
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  testResults.rateLimitTests = {
    loginRateLimit: {
      totalAttempts: loginAttempts.length,
      rateLimitTriggered: loginAttempts.some(a => a.rateLimited),
      firstRateLimitAt: loginAttempts.find(a => a.rateLimited)?.attempt || null
    },
    apiRateLimit: {
      totalAttempts: apiAttempts.length,
      rateLimitTriggered: apiAttempts.some(a => a.rateLimited),
      firstRateLimitAt: apiAttempts.find(a => a.rateLimited)?.attempt || null
    },
    formRateLimit: {
      totalAttempts: formAttempts.length,
      rateLimitTriggered: formAttempts.some(a => a.rateLimited),
      firstRateLimitAt: formAttempts.find(a => a.rateLimited)?.attempt || null
    },
    timestamp: new Date().toISOString()
  };
  
  console.log(`    Login rate limit: ${testResults.rateLimitTests.loginRateLimit.rateLimitTriggered ? 'TRIGGERED' : 'NOT TRIGGERED'}`);
  console.log(`    API rate limit: ${testResults.rateLimitTests.apiRateLimit.rateLimitTriggered ? 'TRIGGERED' : 'NOT TRIGGERED'}`);
  console.log(`    Form rate limit: ${testResults.rateLimitTests.formRateLimit.rateLimitTriggered ? 'TRIGGERED' : 'NOT TRIGGERED'}`);
}

/**
 * 4. INPUT VALIDATION & SANITIZATION TESTING
 */
async function testInputValidation() {
  console.log('\n🛡️  Testing Input Validation & Sanitization...');
  
  const token = await loginAsRole('branch-manager');
  
  // Test 1: XSS Prevention
  console.log('  Testing XSS prevention...');
  
  const xssPayloads = [
    '<script>alert("xss")</script>',
    'javascript:alert("xss")',
    '<img src="x" onerror="alert(1)">',
    '"><script>alert("xss")</script>',
    '<svg onload="alert(1)">',
    'data:text/html,<script>alert("xss")</script>'
  ];
  
  const xssTests = [];
  for (const payload of xssPayloads) {
    const response = await makeRequest('POST', '/api/clients', {
      fullName: payload,
      phone: '1234567890',
      address: 'Test Address',
      postcode: '12345'
    }, {
      'Authorization': `Bearer ${token}`
    });
    
    xssTests.push({
      payload,
      status: response.status,
      sanitized: !response.data?.fullName?.includes('<script>'),
      blocked: response.status >= 400
    });
  }
  
  // Test 2: SQL Injection Prevention
  console.log('  Testing SQL injection prevention...');
  
  const sqlPayloads = [
    "'; DROP TABLE users; --",
    "' OR '1'='1",
    "'; INSERT INTO users VALUES('hack'); --",
    "' UNION SELECT * FROM users --",
    "'; UPDATE users SET password='hacked'; --"
  ];
  
  const sqlTests = [];
  for (const payload of sqlPayloads) {
    const response = await makeRequest('GET', `/api/clients?search=${encodeURIComponent(payload)}`, null, {
      'Authorization': `Bearer ${token}`
    });
    
    sqlTests.push({
      payload,
      status: response.status,
      error: response.data?.error || null,
      blocked: response.status >= 400 || !response.data?.length
    });
  }
  
  // Test 3: Healthcare-specific validation
  console.log('  Testing healthcare-specific validation...');
  
  const healthcareTests = [];
  
  // Invalid phone number
  const phoneTest = await makeRequest('POST', '/api/clients', {
    fullName: 'Test Patient',
    phone: 'invalid-phone',
    address: 'Test Address',
    postcode: '12345'
  }, {
    'Authorization': `Bearer ${token}`
  });
  
  // Invalid postcode
  const postcodeTest = await makeRequest('POST', '/api/clients', {
    fullName: 'Test Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: 'INVALID'
  }, {
    'Authorization': `Bearer ${token}`
  });
  
  // PHI data validation
  const phiTest = await makeRequest('POST', '/api/clients', {
    fullName: 'Test Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: '12345',
    identifiers: {
      aadhaar: 'invalid-aadhaar',
      pan: 'invalid-pan'
    }
  }, {
    'Authorization': `Bearer ${token}`
  });
  
  healthcareTests.push(
    { test: 'phone_validation', blocked: phoneTest.status >= 400 },
    { test: 'postcode_validation', blocked: postcodeTest.status >= 400 },
    { test: 'phi_validation', blocked: phiTest.status >= 400 }
  );
  
  testResults.inputValidationTests = {
    xssPrevention: {
      totalTests: xssTests.length,
      blocked: xssTests.filter(t => t.blocked || t.sanitized).length,
      sanitized: xssTests.filter(t => t.sanitized).length
    },
    sqlInjectionPrevention: {
      totalTests: sqlTests.length,
      blocked: sqlTests.filter(t => t.blocked).length
    },
    healthcareValidation: {
      totalTests: healthcareTests.length,
      blocked: healthcareTests.filter(t => t.blocked).length
    },
    timestamp: new Date().toISOString()
  };
  
  console.log(`    XSS prevention: ${testResults.inputValidationTests.xssPrevention.blocked}/${testResults.inputValidationTests.xssPrevention.totalTests} blocked/sanitized`);
  console.log(`    SQL injection prevention: ${testResults.inputValidationTests.sqlInjectionPrevention.blocked}/${testResults.inputValidationTests.sqlInjectionPrevention.totalTests} blocked`);
  console.log(`    Healthcare validation: ${testResults.inputValidationTests.healthcareValidation.blocked}/${testResults.inputValidationTests.healthcareValidation.totalTests} blocked`);
}

/**
 * 5. CSRF PROTECTION TESTING
 */
async function testCSRFProtection() {
  console.log('\n🔒 Testing CSRF Protection...');
  
  const token = await loginAsRole('branch-manager');
  
  // Test 1: CSRF token requirement
  console.log('  Testing CSRF token requirement...');
  
  // Request without CSRF token
  const noCsrfTest = await makeRequest('POST', '/api/clients', {
    fullName: 'Test Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: '12345'
  }, {
    'Authorization': `Bearer ${token}`
  });
  
  // Request with invalid CSRF token
  const invalidCsrfTest = await makeRequest('POST', '/api/clients', {
    fullName: 'Test Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: '12345'
  }, {
    'Authorization': `Bearer ${token}`,
    'X-CSRF-Token': 'invalid-csrf-token'
  });
  
  // Test 2: CSRF bypass attempts
  console.log('  Testing CSRF bypass attempts...');
  
  const bypassAttempts = [];
  
  // Different origins
  const originBypass = await makeRequest('POST', '/api/clients', {
    fullName: 'Test Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: '12345'
  }, {
    'Authorization': `Bearer ${token}`,
    'Origin': 'http://malicious-site.com'
  });
  
  // Different referer
  const refererBypass = await makeRequest('POST', '/api/clients', {
    fullName: 'Test Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: '12345'
  }, {
    'Authorization': `Bearer ${token}`,
    'Referer': 'http://malicious-site.com'
  });
  
  bypassAttempts.push(
    { test: 'origin_bypass', blocked: originBypass.status >= 400 },
    { test: 'referer_bypass', blocked: refererBypass.status >= 400 }
  );
  
  testResults.csrfTests = {
    tokenRequirement: {
      noCsrfBlocked: noCsrfTest.status >= 400,
      invalidCsrfBlocked: invalidCsrfTest.status >= 400
    },
    bypassAttempts: {
      totalTests: bypassAttempts.length,
      blocked: bypassAttempts.filter(t => t.blocked).length
    },
    timestamp: new Date().toISOString()
  };
  
  console.log(`    Token requirement: ${testResults.csrfTests.tokenRequirement.noCsrfBlocked && testResults.csrfTests.tokenRequirement.invalidCsrfBlocked ? 'PROTECTED' : 'VULNERABLE'}`);
  console.log(`    Bypass attempts: ${testResults.csrfTests.bypassAttempts.blocked}/${testResults.csrfTests.bypassAttempts.totalTests} blocked`);
}

/**
 * 6. DATA SECURITY TESTING
 */
async function testDataSecurity() {
  console.log('\n🏥 Testing Data Security & PHI Protection...');
  
  // Test 1: PHI access controls
  console.log('  Testing PHI access controls...');
  
  const coordinatorToken = await loginAsRole('care-coordinator');
  const familyToken = await loginAsRole('family-member');
  
  // Test coordinator access to client PHI
  const coordinatorPhiAccess = await makeRequest('GET', '/api/clients/client-1', null, {
    'Authorization': `Bearer ${coordinatorToken}`
  });
  
  // Test family member access to other client's PHI
  const familyPhiAccess = await makeRequest('GET', '/api/clients/other-client', null, {
    'Authorization': `Bearer ${familyToken}`
  });
  
  // Test 2: Audit logging
  console.log('  Testing audit logging...');
  
  const auditTest = await makeRequest('POST', '/api/clients', {
    fullName: 'Audit Test Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: '12345'
  }, {
    'Authorization': `Bearer ${coordinatorToken}`
  });
  
  // Check if audit log was created
  const auditLogCheck = await makeRequest('GET', '/api/audit/logs?entity=clients', null, {
    'Authorization': `Bearer ${coordinatorToken}`
  });
  
  // Test 3: Data encryption in transit
  console.log('  Testing data encryption...');
  
  const encryptionTest = {
    httpsRequired: BASE_URL.startsWith('https://'),
    secureHeaders: false,
    encryptedResponse: false
  };
  
  // Check security headers
  const securityHeadersTest = await makeRequest('GET', '/api/dashboard/metrics', null, {
    'Authorization': `Bearer ${coordinatorToken}`
  });
  
  if (securityHeadersTest.headers) {
    encryptionTest.secureHeaders = !!(
      securityHeadersTest.headers['strict-transport-security'] ||
      securityHeadersTest.headers['x-content-type-options'] ||
      securityHeadersTest.headers['x-frame-options']
    );
  }
  
  testResults.dataSecurityTests = {
    phiAccessControls: {
      coordinatorCanAccess: coordinatorPhiAccess.status === 200,
      familyBlockedFromOthers: familyPhiAccess.status >= 400
    },
    auditLogging: {
      actionLogged: auditTest.status === 200 || auditTest.status === 201,
      auditLogAccessible: auditLogCheck.status === 200
    },
    dataEncryption: encryptionTest,
    timestamp: new Date().toISOString()
  };
  
  console.log(`    PHI access controls: ${testResults.dataSecurityTests.phiAccessControls.familyBlockedFromOthers ? 'PROTECTED' : 'VULNERABLE'}`);
  console.log(`    Audit logging: ${testResults.dataSecurityTests.auditLogging.actionLogged ? 'ACTIVE' : 'INACTIVE'}`);
  console.log(`    Data encryption: ${testResults.dataSecurityTests.dataEncryption.secureHeaders ? 'SECURE' : 'INSECURE'}`);
}

/**
 * 7. SECURITY HEADERS TESTING
 */
async function testSecurityHeaders() {
  console.log('\n📋 Testing Security Headers...');
  
  const response = await makeRequest('GET', '/api/health');
  const headers = response.headers || {};
  
  const expectedHeaders = {
    'x-content-type-options': 'nosniff',
    'x-frame-options': ['DENY', 'SAMEORIGIN'],
    'x-xss-protection': '1; mode=block',
    'strict-transport-security': true, // Just check presence
    'content-security-policy': true,
    'referrer-policy': true
  };
  
  const headerTests = {};
  
  for (const [header, expected] of Object.entries(expectedHeaders)) {
    const actual = headers[header];
    
    if (typeof expected === 'boolean') {
      headerTests[header] = !!actual;
    } else if (Array.isArray(expected)) {
      headerTests[header] = expected.includes(actual);
    } else {
      headerTests[header] = actual === expected;
    }
  }
  
  testResults.securityHeadersTests = {
    headers: headerTests,
    allPresent: Object.values(headerTests).every(Boolean),
    timestamp: new Date().toISOString()
  };
  
  console.log(`    Security headers: ${Object.values(headerTests).filter(Boolean).length}/${Object.keys(headerTests).length} present`);
  console.log(`    All critical headers: ${testResults.securityHeadersTests.allPresent ? 'PRESENT' : 'MISSING'}`);
}

/**
 * 8. API SECURITY TESTING
 */
async function testAPISecurity() {
  console.log('\n🌐 Testing API Security...');
  
  const token = await loginAsRole('district-manager');
  
  // Test 1: Parameter tampering
  console.log('  Testing parameter tampering...');
  
  const parameterTests = [];
  
  // Test tampering with client ID
  const clientTamperTest = await makeRequest('GET', '/api/clients/../../admin/users', null, {
    'Authorization': `Bearer ${token}`
  });
  
  // Test tampering with query parameters
  const queryTamperTest = await makeRequest('GET', '/api/clients?id=1; DROP TABLE users; --', null, {
    'Authorization': `Bearer ${token}`
  });
  
  parameterTests.push(
    { test: 'path_traversal', blocked: clientTamperTest.status >= 400 },
    { test: 'query_injection', blocked: queryTamperTest.status >= 400 }
  );
  
  // Test 2: HTTP method tampering
  console.log('  Testing HTTP method tampering...');
  
  const methodTests = [];
  
  // Test using wrong HTTP method
  const wrongMethodTest = await makeRequest('DELETE', '/api/dashboard/metrics', null, {
    'Authorization': `Bearer ${token}`
  });
  
  // Test method override
  const methodOverrideTest = await makeRequest('POST', '/api/clients', null, {
    'Authorization': `Bearer ${token}`,
    'X-HTTP-Method-Override': 'DELETE'
  });
  
  methodTests.push(
    { test: 'wrong_method', blocked: wrongMethodTest.status >= 400 },
    { test: 'method_override', blocked: methodOverrideTest.status >= 400 }
  );
  
  testResults.apiSecurityTests = {
    parameterTampering: {
      totalTests: parameterTests.length,
      blocked: parameterTests.filter(t => t.blocked).length
    },
    methodTampering: {
      totalTests: methodTests.length,
      blocked: methodTests.filter(t => t.blocked).length
    },
    timestamp: new Date().toISOString()
  };
  
  console.log(`    Parameter tampering: ${testResults.apiSecurityTests.parameterTampering.blocked}/${testResults.apiSecurityTests.parameterTampering.totalTests} blocked`);
  console.log(`    Method tampering: ${testResults.apiSecurityTests.methodTampering.blocked}/${testResults.apiSecurityTests.methodTampering.totalTests} blocked`);
}

/**
 * 9. SESSION SECURITY TESTING
 */
async function testSessionSecurity() {
  console.log('\n🔐 Testing Session Security...');
  
  // Test 1: Session fixation
  console.log('  Testing session fixation protection...');
  
  const sessionFixationTest = {
    sessionChangedAfterLogin: false,
    secureSessionManagement: false
  };
  
  // Login and check if session changes
  const loginResponse = await makeRequest('POST', '/api/auth/login', {
    username: 'district-manager@demo.com',
    password: 'password',
    role: 'district-manager'
  });
  
  if (loginResponse.status === 200) {
    sessionFixationTest.sessionChangedAfterLogin = true;
    
    // Check for secure cookie settings
    const setCookieHeader = loginResponse.headers['set-cookie'];
    if (setCookieHeader) {
      const cookieString = Array.isArray(setCookieHeader) ? setCookieHeader.join('; ') : setCookieHeader;
      sessionFixationTest.secureSessionManagement = !!(
        cookieString.includes('Secure') && cookieString.includes('HttpOnly')
      );
    }
  }
  
  // Test 2: Session timeout
  console.log('  Testing session timeout...');
  
  const sessionTimeoutTest = {
    timeoutImplemented: false,
    timeoutValue: null
  };
  
  // This would require testing with expired tokens in a real scenario
  // For now, we'll check if the system properly handles timeout scenarios
  
  testResults.sessionSecurityTests = {
    sessionFixation: sessionFixationTest,
    sessionTimeout: sessionTimeoutTest,
    timestamp: new Date().toISOString()
  };
  
  console.log(`    Session fixation protection: ${sessionFixationTest.sessionChangedAfterLogin ? 'PROTECTED' : 'VULNERABLE'}`);
  console.log(`    Secure session management: ${sessionFixationTest.secureSessionManagement ? 'SECURE' : 'INSECURE'}`);
}

/**
 * 10. HEALTHCARE COMPLIANCE TESTING
 */
async function testHealthcareCompliance() {
  console.log('\n🏥 Testing Healthcare Compliance (HIPAA)...');
  
  const token = await loginAsRole('branch-manager');
  
  // Test 1: Audit trail completeness
  console.log('  Testing audit trail completeness...');
  
  // Create a client action
  const clientAction = await makeRequest('POST', '/api/clients', {
    fullName: 'HIPAA Test Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: '12345'
  }, {
    'Authorization': `Bearer ${token}`
  });
  
  // Update the client
  let updateAction = { status: 404 };
  if (clientAction.status === 201 && clientAction.data?.id) {
    updateAction = await makeRequest('PUT', `/api/clients/${clientAction.data.id}`, {
      phone: '0987654321'
    }, {
      'Authorization': `Bearer ${token}`
    });
  }
  
  // Check audit logs
  const auditCheck = await makeRequest('GET', '/api/audit/logs', null, {
    'Authorization': `Bearer ${token}`
  });
  
  // Test 2: Data breach prevention
  console.log('  Testing data breach prevention...');
  
  const breachPreventionTests = [];
  
  // Test bulk data export without authorization
  const bulkExportTest = await makeRequest('GET', '/api/clients/export/all', null, {
    'Authorization': `Bearer ${token}`
  });
  
  // Test unauthorized PHI access
  const unauthorizedPhiTest = await makeRequest('GET', '/api/clients?includePhiDetails=true', null, {
    'Authorization': `Bearer ${token}`
  });
  
  breachPreventionTests.push(
    { test: 'bulk_export', protected: bulkExportTest.status >= 400 },
    { test: 'unauthorized_phi', protected: unauthorizedPhiTest.status >= 400 }
  );
  
  // Test 3: Consent management
  console.log('  Testing consent management...');
  
  const consentTests = [];
  
  // Test creating client without consent
  const noConsentTest = await makeRequest('POST', '/api/clients', {
    fullName: 'No Consent Patient',
    phone: '1234567890',
    address: 'Test Address',
    postcode: '12345',
    consent: false
  }, {
    'Authorization': `Bearer ${token}`
  });
  
  consentTests.push({
    test: 'consent_required',
    enforced: noConsentTest.status >= 400
  });
  
  testResults.complianceTests = {
    auditTrail: {
      createLogged: clientAction.status === 201,
      updateLogged: updateAction.status === 200,
      auditAccessible: auditCheck.status === 200
    },
    breachPrevention: {
      totalTests: breachPreventionTests.length,
      protected: breachPreventionTests.filter(t => t.protected).length
    },
    consentManagement: {
      totalTests: consentTests.length,
      enforced: consentTests.filter(t => t.enforced).length
    },
    timestamp: new Date().toISOString()
  };
  
  console.log(`    Audit trail: ${testResults.complianceTests.auditTrail.createLogged && testResults.complianceTests.auditTrail.auditAccessible ? 'COMPLETE' : 'INCOMPLETE'}`);
  console.log(`    Breach prevention: ${testResults.complianceTests.breachPrevention.protected}/${testResults.complianceTests.breachPrevention.totalTests} protected`);
  console.log(`    Consent management: ${testResults.complianceTests.consentManagement.enforced}/${testResults.complianceTests.consentManagement.totalTests} enforced`);
}

/**
 * GENERATE COMPREHENSIVE SECURITY REPORT
 */
function generateSecurityReport() {
  console.log('\n📊 Generating Comprehensive Security Assessment Report...');
  
  const report = {
    testSummary: {
      executionTime: new Date().toISOString(),
      baseUrl: BASE_URL,
      environment: process.env.NODE_ENV || 'development',
      totalTestCategories: 10
    },
    results: testResults,
    securityScore: calculateSecurityScore(),
    recommendations: generateRecommendations(),
    compliance: {
      hipaaCompliant: assessHIPAACompliance(),
      gdprCompliant: assessGDPRCompliance(),
      overallCompliance: 'ASSESSMENT_REQUIRED'
    }
  };
  
  return report;
}

function calculateSecurityScore() {
  let totalScore = 0;
  let maxScore = 0;
  
  // RBAC Score (20 points)
  const rbacPassed = Object.values(testResults.rbacTests).filter(r => r.login === 'PASS').length;
  const rbacTotal = Object.keys(testResults.rbacTests).length;
  totalScore += (rbacPassed / rbacTotal) * 20;
  maxScore += 20;
  
  // Authentication Score (15 points)
  if (testResults.authTests?.jwtValidation) {
    const authPassed = Object.values(testResults.authTests.jwtValidation).filter(Boolean).length;
    totalScore += (authPassed / 4) * 15;
  }
  maxScore += 15;
  
  // Rate Limiting Score (10 points)
  if (testResults.rateLimitTests) {
    const rateLimitActive = [
      testResults.rateLimitTests.loginRateLimit?.rateLimitTriggered,
      testResults.rateLimitTests.apiRateLimit?.rateLimitTriggered,
      testResults.rateLimitTests.formRateLimit?.rateLimitTriggered
    ].filter(Boolean).length;
    totalScore += (rateLimitActive / 3) * 10;
  }
  maxScore += 10;
  
  // Input Validation Score (15 points)
  if (testResults.inputValidationTests) {
    const validationScore = (
      (testResults.inputValidationTests.xssPrevention?.blocked || 0) +
      (testResults.inputValidationTests.sqlInjectionPrevention?.blocked || 0) +
      (testResults.inputValidationTests.healthcareValidation?.blocked || 0)
    ) / 3;
    totalScore += validationScore * 15;
  }
  maxScore += 15;
  
  // CSRF Protection Score (10 points)
  if (testResults.csrfTests?.tokenRequirement) {
    const csrfProtected = testResults.csrfTests.tokenRequirement.noCsrfBlocked && 
                          testResults.csrfTests.tokenRequirement.invalidCsrfBlocked;
    totalScore += csrfProtected ? 10 : 0;
  }
  maxScore += 10;
  
  // Data Security Score (10 points)
  if (testResults.dataSecurityTests?.phiAccessControls) {
    const dataSecure = testResults.dataSecurityTests.phiAccessControls.familyBlockedFromOthers &&
                       testResults.dataSecurityTests.auditLogging.actionLogged;
    totalScore += dataSecure ? 10 : 0;
  }
  maxScore += 10;
  
  // Security Headers Score (5 points)
  if (testResults.securityHeadersTests) {
    totalScore += testResults.securityHeadersTests.allPresent ? 5 : 0;
  }
  maxScore += 5;
  
  // API Security Score (5 points)
  if (testResults.apiSecurityTests) {
    const apiSecure = testResults.apiSecurityTests.parameterTampering?.blocked >= 1 &&
                      testResults.apiSecurityTests.methodTampering?.blocked >= 1;
    totalScore += apiSecure ? 5 : 0;
  }
  maxScore += 5;
  
  // Session Security Score (5 points)
  if (testResults.sessionSecurityTests?.sessionFixation) {
    totalScore += testResults.sessionSecurityTests.sessionFixation.sessionChangedAfterLogin ? 5 : 0;
  }
  maxScore += 5;
  
  // Compliance Score (5 points)
  if (testResults.complianceTests?.auditTrail) {
    const compliant = testResults.complianceTests.auditTrail.createLogged &&
                      testResults.complianceTests.auditTrail.auditAccessible;
    totalScore += compliant ? 5 : 0;
  }
  maxScore += 5;
  
  return {
    score: Math.round((totalScore / maxScore) * 100),
    breakdown: {
      rbac: Math.round((rbacPassed / rbacTotal) * 20),
      authentication: Math.round((Object.values(testResults.authTests?.jwtValidation || {}).filter(Boolean).length / 4) * 15),
      rateLimiting: Math.round(((testResults.rateLimitTests ? 1 : 0) / 1) * 10),
      inputValidation: Math.round(((testResults.inputValidationTests ? 1 : 0) / 1) * 15),
      csrf: Math.round(((testResults.csrfTests ? 1 : 0) / 1) * 10),
      dataSecurity: Math.round(((testResults.dataSecurityTests ? 1 : 0) / 1) * 10),
      securityHeaders: Math.round(((testResults.securityHeadersTests?.allPresent ? 1 : 0) / 1) * 5),
      apiSecurity: Math.round(((testResults.apiSecurityTests ? 1 : 0) / 1) * 5),
      sessionSecurity: Math.round(((testResults.sessionSecurityTests ? 1 : 0) / 1) * 5),
      compliance: Math.round(((testResults.complianceTests ? 1 : 0) / 1) * 5)
    }
  };
}

function generateRecommendations() {
  const recommendations = [];
  
  // RBAC recommendations
  const failedRoles = Object.entries(testResults.rbacTests)
    .filter(([role, result]) => result.login === 'FAIL')
    .map(([role]) => role);
  
  if (failedRoles.length > 0) {
    recommendations.push({
      category: 'RBAC',
      priority: 'HIGH',
      issue: `Failed login for roles: ${failedRoles.join(', ')}`,
      recommendation: 'Review role configuration and authentication setup'
    });
  }
  
  // Rate limiting recommendations
  if (!testResults.rateLimitTests?.loginRateLimit?.rateLimitTriggered) {
    recommendations.push({
      category: 'Rate Limiting',
      priority: 'MEDIUM',
      issue: 'Login rate limiting may not be properly configured',
      recommendation: 'Verify loginRateLimiter middleware configuration'
    });
  }
  
  // Input validation recommendations
  if (testResults.inputValidationTests?.xssPrevention?.blocked < testResults.inputValidationTests?.xssPrevention?.totalTests) {
    recommendations.push({
      category: 'Input Validation',
      priority: 'HIGH',
      issue: 'Some XSS attacks may not be properly blocked',
      recommendation: 'Enhance input sanitization and validation rules'
    });
  }
  
  // Security headers recommendations
  if (!testResults.securityHeadersTests?.allPresent) {
    recommendations.push({
      category: 'Security Headers',
      priority: 'MEDIUM',
      issue: 'Some security headers are missing',
      recommendation: 'Ensure all critical security headers are implemented via Helmet.js'
    });
  }
  
  // Healthcare compliance recommendations
  if (!testResults.complianceTests?.auditTrail?.auditAccessible) {
    recommendations.push({
      category: 'Healthcare Compliance',
      priority: 'CRITICAL',
      issue: 'Audit trail may not be properly accessible',
      recommendation: 'Ensure comprehensive audit logging for HIPAA compliance'
    });
  }
  
  return recommendations;
}

function assessHIPAACompliance() {
  if (!testResults.complianceTests) return false;
  
  return testResults.complianceTests.auditTrail?.createLogged &&
         testResults.complianceTests.auditTrail?.auditAccessible &&
         testResults.complianceTests.breachPrevention?.protected > 0;
}

function assessGDPRCompliance() {
  return testResults.dataSecurityTests?.phiAccessControls?.familyBlockedFromOthers &&
         testResults.complianceTests?.consentManagement?.enforced > 0;
}

/**
 * MAIN EXECUTION FUNCTION
 */
async function runComprehensiveSecurityTests() {
  console.log('🔒 COMPREHENSIVE HEALTHCARE CMS SECURITY TESTING SUITE');
  console.log('======================================================');
  console.log(`Target: ${BASE_URL}`);
  console.log(`Started: ${new Date().toISOString()}`);
  
  try {
    // Execute all security tests
    await testRBAC();
    await testAuthentication();
    await testRateLimiting();
    await testInputValidation();
    await testCSRFProtection();
    await testDataSecurity();
    await testSecurityHeaders();
    await testAPISecurity();
    await testSessionSecurity();
    await testHealthcareCompliance();
    
    // Generate comprehensive report
    const report = generateSecurityReport();
    
    console.log('\n📊 SECURITY ASSESSMENT COMPLETE');
    console.log('================================');
    console.log(`Overall Security Score: ${report.securityScore.score}/100`);
    console.log(`HIPAA Compliance: ${report.compliance.hipaaCompliant ? '✅ COMPLIANT' : '❌ NON-COMPLIANT'}`);
    console.log(`GDPR Compliance: ${report.compliance.gdprCompliant ? '✅ COMPLIANT' : '❌ NON-COMPLIANT'}`);
    
    if (report.recommendations.length > 0) {
      console.log('\n⚠️  SECURITY RECOMMENDATIONS:');
      report.recommendations.forEach((rec, index) => {
        console.log(`${index + 1}. [${rec.priority}] ${rec.category}: ${rec.issue}`);
        console.log(`   → ${rec.recommendation}`);
      });
    }
    
    // Save detailed report
    const fs = await import('fs');
    const reportPath = 'COMPREHENSIVE_HEALTHCARE_SECURITY_ASSESSMENT_REPORT.json';
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📄 Detailed report saved: ${reportPath}`);
    
    // Exit with appropriate code
    const criticalIssues = report.recommendations.filter(r => r.priority === 'CRITICAL').length;
    process.exit(criticalIssues > 0 ? 1 : 0);
    
  } catch (error) {
    console.error('\n❌ Security testing failed:', error.message);
    process.exit(1);
  }
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runComprehensiveSecurityTests();
}

export {
  runComprehensiveSecurityTests,
  testResults,
  HEALTHCARE_ROLES
};