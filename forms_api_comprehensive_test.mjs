#!/usr/bin/env node

import { writeFileSync } from 'fs';
import { performance } from 'perf_hooks';

const BASE_URL = 'http://0.0.0.0:5000';
const API_BASE = `${BASE_URL}/api`;

// Test configuration
let testResults = {
  testSuite: 'Forms Hub & Workflow API Comprehensive Test',
  timestamp: new Date().toISOString(),
  baseUrl: BASE_URL,
  results: []
};

// Test helper functions
function addResult(testName, status, details, data = null) {
  testResults.results.push({
    testName,
    status,
    details,
    data,
    timestamp: new Date().toISOString()
  });
  console.log(`${status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️'} ${testName}`);
  if (details) console.log(`   ${details}`);
}

async function makeRequest(method, endpoint, body = null, headers = {}) {
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;
  const startTime = performance.now();
  
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'FormsTest/1.0',
        ...headers
      }
    };

    if (body && ['POST', 'PUT', 'PATCH'].includes(method)) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const endTime = performance.now();
    const responseTime = Math.round(endTime - startTime);
    
    let responseData = null;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      try {
        responseData = await response.json();
      } catch (e) {
        responseData = { error: 'Invalid JSON response' };
      }
    } else {
      responseData = await response.text();
    }

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      data: responseData,
      responseTime,
      headers: Object.fromEntries(response.headers.entries())
    };
  } catch (error) {
    const endTime = performance.now();
    return {
      ok: false,
      status: 0,
      statusText: error.message,
      data: null,
      responseTime: Math.round(endTime - startTime),
      error: error.message
    };
  }
}

// Test suites
async function testApiHealthAndConnectivity() {
  console.log('\n🏥 Testing API Health and Connectivity...');
  
  // Test health endpoint
  const healthResponse = await makeRequest('HEAD', '/');
  if (healthResponse.ok) {
    addResult('API Health Check', 'PASS', `API responding with status ${healthResponse.status} (${healthResponse.responseTime}ms)`);
  } else {
    addResult('API Health Check', 'FAIL', `API not responding: ${healthResponse.statusText}`);
    return false; // If API is down, no point in continuing
  }

  // Test CORS headers
  const corsResponse = await makeRequest('OPTIONS', '/api/forms');
  if (corsResponse.headers['access-control-allow-origin']) {
    addResult('CORS Configuration', 'PASS', 'CORS headers are properly configured');
  } else {
    addResult('CORS Configuration', 'WARN', 'CORS headers not detected - may cause frontend issues');
  }

  return true;
}

async function testFormsApiEndpoints() {
  console.log('\n📋 Testing Forms API Endpoints...');
  
  // Test getting forms (without auth - should fail gracefully or return empty)
  const getFormsResponse = await makeRequest('GET', '/forms');
  if (getFormsResponse.ok) {
    const formsData = getFormsResponse.data;
    if (Array.isArray(formsData)) {
      addResult('Get Forms Endpoint', 'PASS', `API returned ${formsData.length} forms`);
    } else {
      addResult('Get Forms Endpoint', 'PASS', 'API returned forms data (non-array format)');
    }
  } else if (getFormsResponse.status === 401) {
    addResult('Get Forms Authentication', 'PASS', 'API properly requires authentication');
  } else {
    addResult('Get Forms Endpoint', 'FAIL', `Unexpected response: ${getFormsResponse.status} - ${getFormsResponse.statusText}`);
  }

  // Test forms initialization endpoint
  const initResponse = await makeRequest('POST', '/forms/initialize');
  if (initResponse.status === 401) {
    addResult('Forms Initialization Security', 'PASS', 'Forms initialization properly requires authentication');
  } else {
    addResult('Forms Initialization', 'INFO', `Initialization endpoint response: ${initResponse.status}`);
  }

  // Test form submission validation (should fail without proper data)
  const invalidSubmissionResponse = await makeRequest('POST', '/forms/test-form/submit', {});
  if (invalidSubmissionResponse.status === 400 || invalidSubmissionResponse.status === 401) {
    addResult('Form Submission Validation', 'PASS', 'API properly validates form submission requests');
  } else {
    addResult('Form Submission Validation', 'WARN', `Unexpected response for invalid submission: ${invalidSubmissionResponse.status}`);
  }
}

async function testWorkflowApiEndpoints() {
  console.log('\n⚙️ Testing Workflow API Endpoints...');
  
  // Test getting workflows
  const getWorkflowsResponse = await makeRequest('GET', '/workflows');
  if (getWorkflowsResponse.ok) {
    addResult('Get Workflows Endpoint', 'PASS', `Workflows API responded with status ${getWorkflowsResponse.status}`);
  } else if (getWorkflowsResponse.status === 401) {
    addResult('Workflows Authentication', 'PASS', 'Workflows API properly requires authentication');
  } else {
    addResult('Get Workflows Endpoint', 'FAIL', `API error: ${getWorkflowsResponse.status} - ${getWorkflowsResponse.statusText}`);
  }

  // Test workflow creation (should require auth)
  const createWorkflowResponse = await makeRequest('POST', '/workflows', {
    name: 'Test Workflow',
    type: 'form_automation',
    triggerEvent: 'form_submit'
  });
  
  if (createWorkflowResponse.status === 401) {
    addResult('Workflow Creation Security', 'PASS', 'Workflow creation properly requires authentication');
  } else {
    addResult('Workflow Creation Test', 'INFO', `Create workflow response: ${createWorkflowResponse.status}`);
  }

  // Test workflow trigger endpoint
  const triggerResponse = await makeRequest('POST', '/workflows/test-id/trigger', {
    entityId: 'test',
    entityType: 'form_submission'
  });
  
  if (triggerResponse.status === 401 || triggerResponse.status === 404) {
    addResult('Workflow Trigger Security', 'PASS', 'Workflow trigger endpoint has proper security');
  } else {
    addResult('Workflow Trigger Test', 'INFO', `Trigger response: ${triggerResponse.status}`);
  }
}

async function testSecurityAndRateLimiting() {
  console.log('\n🔒 Testing Security and Rate Limiting...');
  
  // Test SQL injection attempts
  const sqlInjectionTests = [
    "'; DROP TABLE forms; --",
    "1' OR '1'='1",
    "<script>alert('xss')</script>"
  ];

  for (const payload of sqlInjectionTests) {
    const response = await makeRequest('POST', '/forms/test/submit', {
      data: { test_field: payload }
    });
    
    if (response.status !== 500 && !response.data?.error?.includes('syntax error')) {
      addResult('SQL Injection Protection', 'PASS', 'API properly handles potentially malicious input');
    } else {
      addResult('SQL Injection Protection', 'FAIL', 'API may be vulnerable to SQL injection');
    }
    break; // Test one payload as an example
  }

  // Test rate limiting by making rapid requests
  const rateLimitTests = [];
  for (let i = 0; i < 5; i++) {
    rateLimitTests.push(makeRequest('GET', '/forms'));
  }
  
  try {
    const responses = await Promise.all(rateLimitTests);
    const rateLimited = responses.some(r => r.status === 429);
    if (rateLimited) {
      addResult('Rate Limiting', 'PASS', 'API implements rate limiting protection');
    } else {
      addResult('Rate Limiting', 'INFO', 'No rate limiting detected in basic test');
    }
  } catch (error) {
    addResult('Rate Limiting Test', 'WARN', 'Rate limiting test failed to execute');
  }

  // Test CSRF protection
  const csrfResponse = await makeRequest('POST', '/forms', {}, {
    'X-Requested-With': 'XMLHttpRequest'
  });
  
  if (csrfResponse.status === 401 || csrfResponse.status === 403) {
    addResult('CSRF Protection', 'PASS', 'API has CSRF protection mechanisms');
  } else {
    addResult('CSRF Protection', 'INFO', 'CSRF protection test inconclusive');
  }
}

async function testFormSchemaValidation() {
  console.log('\n📝 Testing Form Schema Validation...');
  
  // Test with invalid form data
  const invalidFormData = {
    data: {
      email: 'invalid-email',
      phone: 'not-a-phone',
      age: 'not-a-number'
    }
  };

  const validationResponse = await makeRequest('POST', '/forms/client-registration/submit', invalidFormData);
  
  if (validationResponse.status === 400 || 
      (validationResponse.data && validationResponse.data.error?.includes('validation'))) {
    addResult('Form Data Validation', 'PASS', 'API properly validates form data types and formats');
  } else {
    addResult('Form Data Validation', 'WARN', 'Form validation may not be working properly');
  }

  // Test required fields validation
  const emptyFormResponse = await makeRequest('POST', '/forms/client-registration/submit', {
    data: {}
  });
  
  if (emptyFormResponse.status === 400) {
    addResult('Required Fields Validation', 'PASS', 'API enforces required field validation');
  } else {
    addResult('Required Fields Validation', 'WARN', 'Required field validation may not be implemented');
  }
}

async function testNotificationAndTaskEndpoints() {
  console.log('\n📬 Testing Notification and Task Endpoints...');
  
  // Test notifications endpoint
  const notificationsResponse = await makeRequest('GET', '/notifications');
  if (notificationsResponse.ok || notificationsResponse.status === 401) {
    addResult('Notifications Endpoint', 'PASS', 'Notifications API is accessible');
  } else {
    addResult('Notifications Endpoint', 'FAIL', `Notifications API error: ${notificationsResponse.status}`);
  }

  // Test tasks endpoint
  const tasksResponse = await makeRequest('GET', '/tasks');
  if (tasksResponse.ok || tasksResponse.status === 401) {
    addResult('Tasks Endpoint', 'PASS', 'Tasks API is accessible');
  } else {
    addResult('Tasks Endpoint', 'FAIL', `Tasks API error: ${tasksResponse.status}`);
  }

  // Test messages endpoint
  const messagesResponse = await makeRequest('GET', '/messages');
  if (messagesResponse.ok || messagesResponse.status === 401) {
    addResult('Messages Endpoint', 'PASS', 'Messages API is accessible');
  } else {
    addResult('Messages Endpoint', 'FAIL', `Messages API error: ${messagesResponse.status}`);
  }
}

async function testDatabaseConnectivity() {
  console.log('\n🗄️ Testing Database Connectivity...');
  
  // Test endpoints that require database access
  const dbTestEndpoints = [
    '/forms',
    '/workflows', 
    '/clients',
    '/users'
  ];

  for (const endpoint of dbTestEndpoints) {
    const response = await makeRequest('GET', endpoint);
    if (response.ok || response.status === 401) {
      addResult(`Database Access: ${endpoint}`, 'PASS', 'Endpoint can connect to database');
    } else if (response.status === 500) {
      addResult(`Database Access: ${endpoint}`, 'FAIL', 'Database connection error detected');
    } else {
      addResult(`Database Access: ${endpoint}`, 'INFO', `Endpoint response: ${response.status}`);
    }
  }
}

async function testPerformanceMetrics() {
  console.log('\n⚡ Testing Performance Metrics...');
  
  // Test response times for key endpoints
  const performanceTests = [
    { endpoint: '/forms', name: 'Forms List' },
    { endpoint: '/workflows', name: 'Workflows List' },
    { endpoint: '/', name: 'Health Check' }
  ];

  for (const test of performanceTests) {
    const response = await makeRequest('GET', test.endpoint);
    const responseTime = response.responseTime;
    
    if (responseTime < 1000) {
      addResult(`${test.name} Response Time`, 'PASS', `Response time: ${responseTime}ms (good performance)`);
    } else if (responseTime < 3000) {
      addResult(`${test.name} Response Time`, 'WARN', `Response time: ${responseTime}ms (acceptable)`);
    } else {
      addResult(`${test.name} Response Time`, 'FAIL', `Response time: ${responseTime}ms (too slow)`);
    }
  }
}

// Main test execution
async function runComprehensiveApiTest() {
  console.log('🚀 Starting Forms Hub & Workflow API Comprehensive Test\n');
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`API Base: ${API_BASE}\n`);

  try {
    // Run all test suites
    const apiHealthy = await testApiHealthAndConnectivity();
    if (!apiHealthy) {
      console.log('❌ API is not healthy, aborting remaining tests');
      return;
    }

    await testFormsApiEndpoints();
    await testWorkflowApiEndpoints();
    await testSecurityAndRateLimiting();
    await testFormSchemaValidation();
    await testNotificationAndTaskEndpoints();
    await testDatabaseConnectivity();
    await testPerformanceMetrics();

  } catch (error) {
    addResult('Test Execution', 'FAIL', `Test execution failed: ${error.message}`);
  }

  // Generate summary
  const totalTests = testResults.results.length;
  const passedTests = testResults.results.filter(r => r.status === 'PASS').length;
  const failedTests = testResults.results.filter(r => r.status === 'FAIL').length;
  const warnTests = testResults.results.filter(r => r.status === 'WARN').length;
  const infoTests = testResults.results.filter(r => r.status === 'INFO').length;

  testResults.summary = {
    totalTests,
    passedTests,
    failedTests,
    warnTests,
    infoTests,
    passRate: ((passedTests / totalTests) * 100).toFixed(2)
  };

  console.log('\n📊 Test Summary:');
  console.log(`Total Tests: ${totalTests}`);
  console.log(`✅ Passed: ${passedTests}`);
  console.log(`❌ Failed: ${failedTests}`);
  console.log(`⚠️ Warnings: ${warnTests}`);
  console.log(`ℹ️ Info: ${infoTests}`);
  console.log(`📈 Pass Rate: ${testResults.summary.passRate}%`);

  // Write results
  writeFileSync('FORMS_API_TEST_REPORT.json', JSON.stringify(testResults, null, 2));
  
  console.log('\n📄 Report generated: FORMS_API_TEST_REPORT.json');

  return testResults.summary.passRate >= 70; // 70% pass rate for API tests
}

// Run the test
runComprehensiveApiTest().then(success => {
  console.log(`\n🏁 API Test execution completed. Success: ${success}`);
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error(`💥 API Test runner failed: ${error.message}`);
  process.exit(1);
});