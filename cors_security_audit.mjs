#!/usr/bin/env node

import { writeFileSync } from 'fs';

const BASE_URL = 'http://0.0.0.0:5000';

// CORS and Security Test Results
let corsAuditResults = {
  testSuite: 'CORS Configuration & Security Audit',
  timestamp: new Date().toISOString(),
  baseUrl: BASE_URL,
  results: [],
  recommendations: []
};

function addResult(testName, status, details, recommendation = null) {
  corsAuditResults.results.push({
    testName,
    status,
    details,
    recommendation,
    timestamp: new Date().toISOString()
  });
  console.log(`${status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️'} ${testName}`);
  if (details) console.log(`   ${details}`);
  if (recommendation) {
    corsAuditResults.recommendations.push({ test: testName, recommendation });
  }
}

async function makeRequest(method, endpoint, headers = {}, origin = null) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'CORSAudit/1.0',
        ...headers
      }
    };

    if (origin) {
      options.headers['Origin'] = origin;
    }

    const response = await fetch(url, options);
    
    return {
      ok: response.ok,
      status: response.status,
      headers: Object.fromEntries(response.headers.entries()),
      data: response.headers.get('content-type')?.includes('application/json') ? 
            await response.json().catch(() => null) : 
            await response.text()
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      error: error.message,
      headers: {}
    };
  }
}

async function testCORSHeaders() {
  console.log('\n🔍 Testing CORS Configuration...');
  
  // Test preflight request
  const preflightResponse = await makeRequest('OPTIONS', '/api/forms', {}, 'https://example.com');
  
  const corsHeaders = {
    'access-control-allow-origin': preflightResponse.headers['access-control-allow-origin'],
    'access-control-allow-methods': preflightResponse.headers['access-control-allow-methods'],
    'access-control-allow-headers': preflightResponse.headers['access-control-allow-headers'],
    'access-control-allow-credentials': preflightResponse.headers['access-control-allow-credentials'],
    'access-control-max-age': preflightResponse.headers['access-control-max-age']
  };
  
  // Check for CORS headers presence
  if (corsHeaders['access-control-allow-origin']) {
    addResult(
      'CORS Headers Present',
      'PASS',
      `Access-Control-Allow-Origin: ${corsHeaders['access-control-allow-origin']}`
    );
  } else {
    addResult(
      'CORS Headers Present',
      'WARN',
      'No CORS headers detected in preflight response',
      'Configure CORS headers for production cross-origin requests'
    );
  }
  
  // Test cross-origin request
  const crossOriginResponse = await makeRequest('GET', '/api/forms', {}, 'https://frontend.example.com');
  
  if (crossOriginResponse.ok) {
    addResult(
      'Cross-Origin Request Support',
      'PASS',
      'Cross-origin requests are accepted'
    );
  } else {
    addResult(
      'Cross-Origin Request Support',
      'WARN',
      `Cross-origin request failed: ${crossOriginResponse.status}`,
      'Review CORS policy for production frontend domains'
    );
  }
  
  // Check for wildcard origin (security risk in production)
  if (corsHeaders['access-control-allow-origin'] === '*') {
    addResult(
      'CORS Origin Policy',
      'WARN',
      'Wildcard (*) origin detected - security risk in production',
      'Restrict CORS to specific trusted domains in production'
    );
  } else if (corsHeaders['access-control-allow-origin']) {
    addResult(
      'CORS Origin Policy',
      'PASS',
      `Specific origin configured: ${corsHeaders['access-control-allow-origin']}`
    );
  }
  
  return corsHeaders;
}

async function testSecurityHeaders() {
  console.log('\n🛡️ Testing Security Headers...');
  
  const response = await makeRequest('GET', '/api/forms');
  const securityHeaders = response.headers;
  
  // Check for essential security headers
  const requiredHeaders = [
    { name: 'x-content-type-options', expected: 'nosniff' },
    { name: 'x-frame-options', expected: 'DENY' },
    { name: 'x-xss-protection', expected: '1; mode=block' },
    { name: 'strict-transport-security', expected: true },
    { name: 'content-security-policy', expected: true }
  ];
  
  for (const header of requiredHeaders) {
    const headerValue = securityHeaders[header.name];
    
    if (headerValue) {
      if (typeof header.expected === 'string' && headerValue === header.expected) {
        addResult(
          `Security Header: ${header.name}`,
          'PASS',
          `Present with correct value: ${headerValue}`
        );
      } else if (typeof header.expected === 'boolean') {
        addResult(
          `Security Header: ${header.name}`,
          'PASS',
          `Present: ${headerValue}`
        );
      } else {
        addResult(
          `Security Header: ${header.name}`,
          'WARN',
          `Present but unexpected value: ${headerValue}`,
          `Review ${header.name} configuration for production`
        );
      }
    } else {
      addResult(
        `Security Header: ${header.name}`,
        'FAIL',
        'Missing security header',
        `Add ${header.name} header for production security`
      );
    }
  }
}

async function testCSRFProtection() {
  console.log('\n🔒 Testing CSRF Protection...');
  
  // Test without CSRF token
  const noTokenResponse = await makeRequest('POST', '/api/forms/enquiry/submit', {
    'Content-Type': 'application/json'
  });
  
  if (noTokenResponse.status === 403) {
    addResult(
      'CSRF Protection Active',
      'PASS',
      'POST requests without CSRF token are blocked'
    );
  } else {
    addResult(
      'CSRF Protection Active',
      'WARN',
      'CSRF protection may not be configured properly',
      'Verify CSRF protection is enabled for all state-changing requests'
    );
  }
  
  // Test preflight for CSRF token
  const tokenResponse = await makeRequest('GET', '/api/csrf-token');
  
  if (tokenResponse.ok) {
    addResult(
      'CSRF Token Endpoint',
      'PASS',
      'CSRF token endpoint is accessible'
    );
  } else {
    addResult(
      'CSRF Token Endpoint',
      'INFO',
      'CSRF token endpoint not found (may use cookie-based CSRF)'
    );
  }
}

async function testRateLimiting() {
  console.log('\n⚡ Testing Rate Limiting...');
  
  const rapidRequests = [];
  const requestCount = 20;
  
  // Make rapid requests to test rate limiting
  for (let i = 0; i < requestCount; i++) {
    rapidRequests.push(makeRequest('GET', '/api/forms'));
  }
  
  const responses = await Promise.all(rapidRequests);
  const rateLimitedRequests = responses.filter(r => r.status === 429).length;
  
  if (rateLimitedRequests > 0) {
    addResult(
      'Rate Limiting Active',
      'PASS',
      `${rateLimitedRequests}/${requestCount} requests rate-limited`
    );
  } else {
    addResult(
      'Rate Limiting Active',
      'WARN',
      'No rate limiting detected in rapid request test',
      'Consider implementing rate limiting for production API protection'
    );
  }
}

async function testHTTPSRedirection() {
  console.log('\n🔐 Testing HTTPS Configuration...');
  
  // Note: In development, we can't test actual HTTPS
  // This test checks for HTTPS-related headers
  const response = await makeRequest('GET', '/api/forms');
  
  const hstsHeader = response.headers['strict-transport-security'];
  if (hstsHeader) {
    addResult(
      'HTTPS Security (HSTS)',
      'PASS',
      `HSTS header present: ${hstsHeader}`
    );
  } else {
    addResult(
      'HTTPS Security (HSTS)',
      'WARN',
      'HSTS header not found',
      'Configure HSTS header for production HTTPS enforcement'
    );
  }
  
  // Check for secure cookie settings (would be in Set-Cookie headers)
  const cookieHeaders = response.headers['set-cookie'];
  if (cookieHeaders && cookieHeaders.includes('Secure')) {
    addResult(
      'Secure Cookie Configuration',
      'PASS',
      'Cookies configured with Secure flag'
    );
  } else {
    addResult(
      'Secure Cookie Configuration',
      'INFO',
      'Secure cookie flag not detected (expected in development)',
      'Ensure cookies use Secure flag in production HTTPS environment'
    );
  }
}

async function generateProductionCORSRecommendations() {
  console.log('\n📋 Generating Production CORS Recommendations...');
  
  const productionRecommendations = [
    {
      category: 'CORS Configuration',
      priority: 'HIGH',
      recommendation: 'Configure specific allowed origins instead of wildcard (*)',
      implementation: 'Set Access-Control-Allow-Origin to specific frontend domains'
    },
    {
      category: 'Security Headers',
      priority: 'HIGH',
      recommendation: 'Implement comprehensive security headers',
      implementation: 'Add helmet.js middleware with production-grade security headers'
    },
    {
      category: 'HTTPS Enforcement',
      priority: 'CRITICAL',
      recommendation: 'Enable HTTPS in production with proper certificates',
      implementation: 'Configure SSL/TLS certificates and HSTS headers'
    },
    {
      category: 'Rate Limiting',
      priority: 'MEDIUM',
      recommendation: 'Implement rate limiting for API endpoints',
      implementation: 'Add express-rate-limit middleware with appropriate limits'
    },
    {
      category: 'CSRF Protection',
      priority: 'HIGH',
      recommendation: 'Verify CSRF protection for all state-changing operations',
      implementation: 'Ensure CSRF tokens are required for POST/PUT/DELETE requests'
    }
  ];
  
  corsAuditResults.productionRecommendations = productionRecommendations;
  
  productionRecommendations.forEach(rec => {
    console.log(`   ${rec.priority}: ${rec.recommendation}`);
  });
}

async function runCORSAudit() {
  try {
    console.log('🚀 Starting CORS Configuration & Security Audit\n');
    
    await testCORSHeaders();
    await testSecurityHeaders();
    await testCSRFProtection();
    await testRateLimiting();
    await testHTTPSRedirection();
    await generateProductionCORSRecommendations();
    
    // Calculate summary
    const totalTests = corsAuditResults.results.length;
    const passedTests = corsAuditResults.results.filter(r => r.status === 'PASS').length;
    const failedTests = corsAuditResults.results.filter(r => r.status === 'FAIL').length;
    const warnTests = corsAuditResults.results.filter(r => r.status === 'WARN').length;
    const infoTests = corsAuditResults.results.filter(r => r.status === 'INFO').length;
    
    const summary = {
      totalTests,
      passedTests,
      failedTests,
      warnTests,
      infoTests,
      passRate: ((passedTests / totalTests) * 100).toFixed(2),
      readinessScore: (((passedTests + warnTests * 0.5) / totalTests) * 100).toFixed(2)
    };
    
    corsAuditResults.summary = summary;
    
    console.log('\n📊 CORS & Security Audit Summary:');
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`⚠️ Warnings: ${warnTests}`);
    console.log(`ℹ️ Info: ${infoTests}`);
    console.log(`📈 Pass Rate: ${summary.passRate}%`);
    console.log(`🎯 Production Readiness Score: ${summary.readinessScore}%`);
    
    // Write detailed report
    writeFileSync('CORS_SECURITY_AUDIT_REPORT.json', JSON.stringify(corsAuditResults, null, 2));
    console.log('\n📄 Report generated: CORS_SECURITY_AUDIT_REPORT.json');
    
    const success = summary.readinessScore >= 75;
    console.log(`\n🏁 CORS & Security Audit completed. Success: ${success}`);
    
    process.exit(success ? 0 : 1);
    
  } catch (error) {
    console.error('\n💥 CORS audit failed:', error.message);
    process.exit(1);
  }
}

// Run CORS audit
await runCORSAudit();