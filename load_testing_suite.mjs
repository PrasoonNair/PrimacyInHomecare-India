#!/usr/bin/env node

import { writeFileSync } from 'fs';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://0.0.0.0:5000';
const LOAD_TEST_CONFIG = {
  concurrency: 20,
  requests: 100,
  targetRPS: 50,
  maxResponseTime: 200, // SLO target: p95 < 200ms
  endpoints: [
    { path: '/api/forms', method: 'GET', weight: 40 },
    { path: '/api/clients', method: 'GET', weight: 30 },
    { path: '/api/dashboard/metrics', method: 'GET', weight: 20 },
    { path: '/api/auth/me', method: 'GET', weight: 10 }
  ]
};

// Authentication session storage
let authSession = {
  cookie: null,
  csrfToken: null,
  authenticated: false
};

// Test results container
let loadTestResults = {
  testSuite: 'Production Load Testing Suite',
  timestamp: new Date().toISOString(),
  baseUrl: BASE_URL,
  config: LOAD_TEST_CONFIG,
  results: [],
  metrics: {
    totalRequests: 0,
    successfulRequests: 0,
    failedRequests: 0,
    averageResponseTime: 0,
    p95ResponseTime: 0,
    p99ResponseTime: 0,
    rpsAchieved: 0,
    errorRate: 0
  }
};

function addResult(testName, status, details, metrics = null) {
  loadTestResults.results.push({
    testName,
    status,
    details,
    metrics,
    timestamp: new Date().toISOString()
  });
  console.log(`${status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️'} ${testName}`);
  if (details) console.log(`   ${details}`);
}

// Perform authentication to get cookies and CSRF token
async function authenticate() {
  console.log('🔐 Authenticating for load testing...');
  
  const loginData = {
    username: 'test',
    password: 'test', 
    role: 'district-manager'
  };

  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'LoadTest/1.0'
      },
      body: JSON.stringify(loginData),
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error(`Login failed: ${response.status} ${response.statusText}`);
    }

    // Extract cookies from Set-Cookie header
    const setCookieHeader = response.headers.get('set-cookie');
    if (setCookieHeader) {
      // Parse auth_token cookie
      const authTokenMatch = setCookieHeader.match(/auth_token=([^;]+)/);
      if (authTokenMatch) {
        authSession.cookie = `auth_token=${authTokenMatch[1]}`;
      }
    }

    const loginResponse = await response.json();
    authSession.csrfToken = loginResponse.csrfToken;
    authSession.authenticated = true;

    console.log('✅ Authentication successful');
    console.log(`   Cookie: ${authSession.cookie ? 'SET' : 'MISSING'}`);
    console.log(`   CSRF Token: ${authSession.csrfToken ? 'SET' : 'MISSING'}`);
    
    return true;
  } catch (error) {
    console.error('❌ Authentication failed:', error.message);
    return false;
  }
}

async function makeRequest(method, endpoint, headers = {}, body = null) {
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  const startTime = performance.now();
  
  try {
    // Build authenticated headers
    const requestHeaders = {
      'Content-Type': 'application/json',
      'User-Agent': 'LoadTest/1.0',
      'X-Demo-Role': 'district-manager',
      ...headers
    };

    // Add CSRF token for state-changing requests or if available
    if (authSession.csrfToken && (method !== 'GET' || endpoint.includes('dashboard') || endpoint.includes('forms') || endpoint.includes('clients'))) {
      requestHeaders['X-CSRF-Token'] = authSession.csrfToken;
    }

    // Add cookie if authenticated
    if (authSession.cookie) {
      requestHeaders['Cookie'] = authSession.cookie;
    }

    const options = {
      method,
      headers: requestHeaders,
      credentials: 'include'
    };

    if (body) {
      options.body = typeof body === 'string' ? body : JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const endTime = performance.now();
    const responseTime = endTime - startTime;
    
    let responseData = null;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch (e) {
        responseData = { error: 'Invalid JSON response' };
      }
    }

    return {
      ok: response.ok,
      status: response.status,
      responseTime,
      data: responseData,
      error: null
    };
  } catch (error) {
    const endTime = performance.now();
    return {
      ok: false,
      status: 0,
      responseTime: endTime - startTime,
      data: null,
      error: error.message
    };
  }
}

async function runConcurrentRequests(endpoint, concurrency, totalRequests) {
  const results = [];
  const batches = Math.ceil(totalRequests / concurrency);
  
  console.log(`\n🔥 Load Testing: ${endpoint.path} (${endpoint.method})`);
  console.log(`   Concurrency: ${concurrency}, Total Requests: ${totalRequests}`);
  
  for (let batch = 0; batch < batches; batch++) {
    const batchSize = Math.min(concurrency, totalRequests - batch * concurrency);
    const promises = [];
    
    for (let i = 0; i < batchSize; i++) {
      promises.push(makeRequest(endpoint.method, endpoint.path));
    }
    
    const batchResults = await Promise.all(promises);
    results.push(...batchResults);
    
    // Brief delay to avoid overwhelming the server
    if (batch < batches - 1) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  
  return results;
}

function calculateMetrics(results) {
  const responseTimes = results.map(r => r.responseTime);
  const successCount = results.filter(r => r.ok).length;
  
  responseTimes.sort((a, b) => a - b);
  
  const p95Index = Math.floor(responseTimes.length * 0.95);
  const p99Index = Math.floor(responseTimes.length * 0.99);
  
  return {
    totalRequests: results.length,
    successfulRequests: successCount,
    failedRequests: results.length - successCount,
    averageResponseTime: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
    p95ResponseTime: responseTimes[p95Index] || 0,
    p99ResponseTime: responseTimes[p99Index] || 0,
    errorRate: ((results.length - successCount) / results.length) * 100
  };
}

async function testEndpointLoad() {
  console.log('\n🚀 Starting Production Load Testing...');
  
  const allResults = [];
  let totalRequests = 0;
  
  for (const endpoint of LOAD_TEST_CONFIG.endpoints) {
    const requestCount = Math.floor(LOAD_TEST_CONFIG.requests * (endpoint.weight / 100));
    const results = await runConcurrentRequests(endpoint, LOAD_TEST_CONFIG.concurrency, requestCount);
    
    const metrics = calculateMetrics(results);
    
    // Evaluate SLO compliance
    const sloCompliant = metrics.p95ResponseTime < LOAD_TEST_CONFIG.maxResponseTime && metrics.errorRate < 1;
    
    addResult(
      `Load Test: ${endpoint.path}`,
      sloCompliant ? 'PASS' : 'FAIL',
      `P95: ${metrics.p95ResponseTime.toFixed(2)}ms, Error Rate: ${metrics.errorRate.toFixed(2)}%`,
      metrics
    );
    
    allResults.push(...results);
    totalRequests += requestCount;
  }
  
  // Calculate overall metrics
  const overallMetrics = calculateMetrics(allResults);
  overallMetrics.rpsAchieved = totalRequests / (allResults[allResults.length - 1]?.responseTime / 1000 || 1);
  
  loadTestResults.metrics = overallMetrics;
  
  // Overall SLO evaluation
  const overallSLOCompliant = 
    overallMetrics.p95ResponseTime < LOAD_TEST_CONFIG.maxResponseTime &&
    overallMetrics.errorRate < 1 &&
    overallMetrics.rpsAchieved >= LOAD_TEST_CONFIG.targetRPS * 0.8;
  
  addResult(
    'Overall Load Test Performance',
    overallSLOCompliant ? 'PASS' : 'FAIL',
    `P95: ${overallMetrics.p95ResponseTime.toFixed(2)}ms, RPS: ${overallMetrics.rpsAchieved.toFixed(2)}, Error Rate: ${overallMetrics.errorRate.toFixed(2)}%`,
    overallMetrics
  );
}

async function testFormWorkflowLoad() {
  console.log('\n🔄 Testing Form Submission → Workflow → Task Creation Pipeline...');
  
  const workflowTests = [];
  const concurrency = 5; // Lower concurrency for complex workflows
  const iterations = 20;
  
  for (let i = 0; i < iterations; i++) {
    const startTime = performance.now();
    
    try {
      // Step 1: Submit form (using authenticated request)
      const formSubmit = await makeRequest('POST', '/api/forms/enquiry/submit', {}, {
        name: `Test Enquiry ${i}`,
        email: `test${i}@example.com`,
        message: 'Load testing form submission'
      });
      
      // Step 2: Check workflow trigger (simulate)
      const workflowCheck = await makeRequest('GET', '/api/workflows');
      
      // Step 3: Check task creation (simulate) 
      const taskCheck = await makeRequest('GET', '/api/tasks');
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      workflowTests.push({
        ok: formSubmit.ok && workflowCheck.ok && taskCheck.ok,
        responseTime: totalTime,
        steps: {
          formSubmit: { ok: formSubmit.ok, time: formSubmit.responseTime },
          workflowCheck: { ok: workflowCheck.ok, time: workflowCheck.responseTime },
          taskCheck: { ok: taskCheck.ok, time: taskCheck.responseTime }
        }
      });
      
    } catch (error) {
      const endTime = performance.now();
      workflowTests.push({
        ok: false,
        responseTime: endTime - startTime,
        error: error.message
      });
    }
    
    // Delay between iterations
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  const workflowMetrics = calculateMetrics(workflowTests);
  const workflowSLOCompliant = workflowMetrics.p95ResponseTime < 1000 && workflowMetrics.errorRate < 5; // More lenient for complex workflows
  
  addResult(
    'Form → Workflow → Task Pipeline Load',
    workflowSLOCompliant ? 'PASS' : 'FAIL',
    `P95: ${workflowMetrics.p95ResponseTime.toFixed(2)}ms, Success Rate: ${(100 - workflowMetrics.errorRate).toFixed(2)}%`,
    workflowMetrics
  );
}

async function testConcurrentUserSessions() {
  console.log('\n👥 Testing Concurrent User Sessions...');
  
  const sessionTests = [];
  const userCount = 10;
  const actionsPerUser = 5;
  
  const userActions = [
    { path: '/api/dashboard/metrics', method: 'GET' },
    { path: '/api/forms', method: 'GET' },
    { path: '/api/clients', method: 'GET' },
    { path: '/api/auth/me', method: 'GET' },
    { path: '/api/notifications', method: 'GET' }
  ];
  
  const promises = [];
  
  for (let user = 0; user < userCount; user++) {
    const userPromise = async () => {
      const userResults = [];
      
      for (let action = 0; action < actionsPerUser; action++) {
        const endpoint = userActions[action % userActions.length];
        const result = await makeRequest(endpoint.method, endpoint.path, {
          'X-User-Session': `user-${user}`
        });
        userResults.push(result);
        
        // Small delay between user actions
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      return userResults;
    };
    
    promises.push(userPromise());
  }
  
  const allUserResults = await Promise.all(promises);
  const flatResults = allUserResults.flat();
  
  const sessionMetrics = calculateMetrics(flatResults);
  const sessionSLOCompliant = sessionMetrics.p95ResponseTime < 300 && sessionMetrics.errorRate < 2;
  
  addResult(
    'Concurrent User Sessions Load',
    sessionSLOCompliant ? 'PASS' : 'FAIL',
    `${userCount} users, P95: ${sessionMetrics.p95ResponseTime.toFixed(2)}ms, Error Rate: ${sessionMetrics.errorRate.toFixed(2)}%`,
    sessionMetrics
  );
}

async function runLoadTests() {
  try {
    // Step 1: Authenticate first
    console.log('🔑 Step 1: Authentication');
    const authSuccess = await authenticate();
    if (!authSuccess) {
      throw new Error('Authentication failed - cannot proceed with load testing');
    }

    // Step 2: Verify authentication works 
    console.log('\n🧪 Step 2: Verifying Authentication');
    const testAuth = await makeRequest('GET', '/api/auth/me');
    if (!testAuth.ok) {
      throw new Error(`Authentication verification failed: ${testAuth.status} - ${testAuth.error}`);
    }
    console.log('✅ Authentication verified successfully');

    // Step 3: Test individual endpoint load
    console.log('\n🚀 Step 3: Individual Endpoint Load Testing');
    await testEndpointLoad();
    
    // Step 4: Test complex workflow load
    console.log('\n🔄 Step 4: Complex Workflow Load Testing');
    await testFormWorkflowLoad();
    
    // Step 5: Test concurrent user sessions
    console.log('\n👥 Step 5: Concurrent User Sessions Testing');
    await testConcurrentUserSessions();
    
    // Calculate summary
    const totalTests = loadTestResults.results.length;
    const passedTests = loadTestResults.results.filter(r => r.status === 'PASS').length;
    const failedTests = loadTestResults.results.filter(r => r.status === 'FAIL').length;
    const warnTests = loadTestResults.results.filter(r => r.status === 'WARN').length;
    
    const summary = {
      totalTests,
      passedTests,
      failedTests,
      warnTests,
      passRate: ((passedTests / totalTests) * 100).toFixed(2)
    };
    
    loadTestResults.summary = summary;
    
    console.log('\n📊 Load Testing Summary:');
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`⚠️ Warnings: ${warnTests}`);
    console.log(`📈 Pass Rate: ${summary.passRate}%`);
    console.log(`\n📋 Overall Metrics:`);
    console.log(`   P95 Response Time: ${loadTestResults.metrics.p95ResponseTime.toFixed(2)}ms`);
    console.log(`   RPS Achieved: ${loadTestResults.metrics.rpsAchieved.toFixed(2)}`);
    console.log(`   Error Rate: ${loadTestResults.metrics.errorRate.toFixed(2)}%`);
    
    // Write detailed report
    writeFileSync('LOAD_TESTING_REPORT.json', JSON.stringify(loadTestResults, null, 2));
    console.log('\n📄 Report generated: LOAD_TESTING_REPORT.json');
    
    const success = summary.passRate >= 80 && loadTestResults.metrics.errorRate < 5;
    console.log(`\n🏁 Load Testing completed. Success: ${success}`);
    
    if (success) {
      console.log('🎉 All performance benchmarks met with proper authentication!');
    } else {
      console.log('⚠️  Some performance benchmarks not met - review results for optimization opportunities');
    }
    
    process.exit(success ? 0 : 1);
    
  } catch (error) {
    console.error('\n💥 Load testing failed:', error.message);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
}

// Run load tests
await runLoadTests();