#!/usr/bin/env node

/**
 * Comprehensive Network Error Testing Script for In-Home Care CMS
 * Tests various network failure scenarios and error handling mechanisms
 */

import axios from 'axios';
import fs from 'fs';

const API_BASE = 'http://localhost:5000';
const RESULTS_FILE = 'network_error_test_results.md';

// Test scenarios to run
const TEST_SCENARIOS = [
  {
    name: 'Normal API Response',
    description: 'Test baseline API functionality',
    endpoint: '/api/dashboard/metrics',
    method: 'GET',
    expectedStatus: 200,
    testType: 'baseline'
  },
  {
    name: 'Invalid Endpoint (404 Error)',
    description: 'Test handling of non-existent endpoints',
    endpoint: '/api/non-existent-endpoint',
    method: 'GET',
    expectedStatus: 404,
    testType: 'client-error'
  },
  {
    name: 'Unauthorized Access (401 Error)',
    description: 'Test authentication error handling',
    endpoint: '/api/dashboard/metrics',
    method: 'GET',
    headers: { 'Authorization': 'Bearer invalid-token' },
    expectedStatus: 401,
    testType: 'auth-error'
  },
  {
    name: 'CSRF Token Missing (403 Error)',
    description: 'Test CSRF protection error handling',
    endpoint: '/api/clients',
    method: 'POST',
    data: { name: 'Test Client' },
    expectedStatus: 403,
    testType: 'security-error'
  },
  {
    name: 'Rate Limiting Test',
    description: 'Test rate limiting error handling',
    endpoint: '/api/dashboard/metrics',
    method: 'GET',
    rapidFire: 50, // Send 50 requests rapidly
    testType: 'rate-limit'
  },
  {
    name: 'Connection Timeout Test',
    description: 'Test handling of slow/timeout responses',
    endpoint: '/api/dashboard/metrics',
    method: 'GET',
    timeout: 1, // Very short timeout to trigger timeout error
    testType: 'network-timeout'
  },
  {
    name: 'Large Payload Test',
    description: 'Test handling of oversized requests',
    endpoint: '/api/clients',
    method: 'POST',
    data: { name: 'x'.repeat(10000) }, // Very large payload
    testType: 'payload-size'
  }
];

// Results storage
const testResults = {
  timestamp: new Date().toISOString(),
  summary: {
    total: 0,
    passed: 0,
    failed: 0,
    errors: 0
  },
  details: []
};

/**
 * Execute a single test scenario
 */
async function runTestScenario(scenario) {
  console.log(`\n📊 Running: ${scenario.name}`);
  console.log(`   Description: ${scenario.description}`);
  
  const result = {
    name: scenario.name,
    description: scenario.description,
    testType: scenario.testType,
    status: 'unknown',
    actualStatus: null,
    responseTime: null,
    errorDetails: null,
    userFriendlyMessage: null,
    recovery: null
  };

  if (scenario.rapidFire) {
    return await runRapidFireTest(scenario);
  }

  const startTime = Date.now();

  try {
    const config = {
      method: scenario.method,
      url: `${API_BASE}${scenario.endpoint}`,
      timeout: scenario.timeout ? scenario.timeout : 10000,
      headers: scenario.headers || {},
      validateStatus: () => true // Don't throw on HTTP error status codes
    };

    if (scenario.data) {
      config.data = scenario.data;
    }

    const response = await axios(config);
    const responseTime = Date.now() - startTime;

    result.actualStatus = response.status;
    result.responseTime = responseTime;

    // Analyze response for error handling quality
    if (response.status >= 400) {
      result.errorDetails = {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data
      };

      // Check if error response is user-friendly
      if (response.data && typeof response.data === 'object') {
        if (response.data.error || response.data.message) {
          result.userFriendlyMessage = response.data.error || response.data.message;
        }
      }
    }

    // Determine test status
    if (scenario.expectedStatus) {
      result.status = response.status === scenario.expectedStatus ? 'passed' : 'failed';
    } else {
      result.status = response.status < 500 ? 'passed' : 'failed';
    }

    console.log(`   ✓ Status: ${response.status} (${responseTime}ms)`);
    if (result.userFriendlyMessage) {
      console.log(`   💬 Error Message: "${result.userFriendlyMessage}"`);
    }

  } catch (error) {
    const responseTime = Date.now() - startTime;
    result.responseTime = responseTime;
    result.status = 'error';
    result.errorDetails = {
      type: error.code || error.name || 'Unknown',
      message: error.message,
      stack: error.stack
    };

    console.log(`   ❌ Error: ${error.message} (${responseTime}ms)`);
    
    // Check if this is an expected timeout
    if (scenario.testType === 'network-timeout' && error.code === 'ECONNABORTED') {
      result.status = 'passed'; // Timeout was expected
      result.recovery = 'Timeout handled correctly';
    }
  }

  return result;
}

/**
 * Test rapid-fire requests for rate limiting
 */
async function runRapidFireTest(scenario) {
  console.log(`   🔥 Sending ${scenario.rapidFire} rapid requests...`);
  
  const result = {
    name: scenario.name,
    description: scenario.description,
    testType: scenario.testType,
    status: 'unknown',
    rateLimitTriggered: false,
    requestsSent: 0,
    successfulResponses: 0,
    rateLimitResponses: 0,
    averageResponseTime: 0
  };

  const startTime = Date.now();
  const promises = [];

  // Send rapid requests
  for (let i = 0; i < scenario.rapidFire; i++) {
    const promise = axios({
      method: scenario.method,
      url: `${API_BASE}${scenario.endpoint}`,
      validateStatus: () => true
    }).then(response => {
      result.requestsSent++;
      if (response.status === 200) {
        result.successfulResponses++;
      } else if (response.status === 429) {
        result.rateLimitTriggered = true;
        result.rateLimitResponses++;
      }
      return response;
    }).catch(error => {
      result.requestsSent++;
      return { status: 'error', error: error.message };
    });
    
    promises.push(promise);
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  // Wait for all requests to complete
  await Promise.all(promises);

  const totalTime = Date.now() - startTime;
  result.averageResponseTime = totalTime / result.requestsSent;

  // Determine if rate limiting is working
  result.status = result.rateLimitTriggered ? 'passed' : 'failed';
  result.recovery = result.rateLimitTriggered ? 'Rate limiting active' : 'No rate limiting detected';

  console.log(`   📊 Sent: ${result.requestsSent}, Success: ${result.successfulResponses}, Rate Limited: ${result.rateLimitResponses}`);
  console.log(`   ⏱️  Average response time: ${result.averageResponseTime.toFixed(2)}ms`);

  return result;
}

/**
 * Generate comprehensive test report
 */
function generateReport() {
  let report = `# Network Error Handling Test Report\n\n`;
  report += `**Generated:** ${testResults.timestamp}\n\n`;
  report += `## Summary\n\n`;
  report += `- **Total Tests:** ${testResults.summary.total}\n`;
  report += `- **Passed:** ${testResults.summary.passed}\n`;
  report += `- **Failed:** ${testResults.summary.failed}\n`;
  report += `- **Errors:** ${testResults.summary.errors}\n\n`;
  
  report += `## Test Results Details\n\n`;
  
  testResults.details.forEach((result, index) => {
    report += `### ${index + 1}. ${result.name}\n\n`;
    report += `- **Type:** ${result.testType}\n`;
    report += `- **Description:** ${result.description}\n`;
    report += `- **Status:** ${result.status.toUpperCase()}\n`;
    
    if (result.actualStatus) {
      report += `- **HTTP Status:** ${result.actualStatus}\n`;
    }
    
    if (result.responseTime) {
      report += `- **Response Time:** ${result.responseTime}ms\n`;
    }
    
    if (result.userFriendlyMessage) {
      report += `- **User Message:** "${result.userFriendlyMessage}"\n`;
    }
    
    if (result.errorDetails) {
      report += `- **Error Details:** ${JSON.stringify(result.errorDetails, null, 2)}\n`;
    }
    
    if (result.recovery) {
      report += `- **Recovery:** ${result.recovery}\n`;
    }

    if (result.rateLimitTriggered !== undefined) {
      report += `- **Rate Limit Triggered:** ${result.rateLimitTriggered ? 'Yes' : 'No'}\n`;
      report += `- **Requests Sent:** ${result.requestsSent}\n`;
      report += `- **Successful Responses:** ${result.successfulResponses}\n`;
      report += `- **Rate Limited Responses:** ${result.rateLimitResponses}\n`;
      report += `- **Average Response Time:** ${result.averageResponseTime?.toFixed(2)}ms\n`;
    }
    
    report += `\n`;
  });

  report += `## Error Handling Analysis\n\n`;
  
  const errorTests = testResults.details.filter(r => r.testType.includes('error'));
  const timeoutTests = testResults.details.filter(r => r.testType === 'network-timeout');
  const rateLimitTests = testResults.details.filter(r => r.testType === 'rate-limit');
  
  report += `### HTTP Error Handling\n`;
  errorTests.forEach(test => {
    report += `- **${test.name}:** ${test.userFriendlyMessage ? '✓ User-friendly error message' : '❌ Generic error message'}\n`;
  });
  
  report += `\n### Network Error Handling\n`;
  timeoutTests.forEach(test => {
    report += `- **${test.name}:** ${test.status === 'passed' ? '✓ Timeout handled correctly' : '❌ Timeout not handled properly'}\n`;
  });

  report += `\n### Rate Limiting\n`;
  rateLimitTests.forEach(test => {
    report += `- **${test.name}:** ${test.rateLimitTriggered ? '✓ Rate limiting is active' : '❌ No rate limiting detected'}\n`;
  });

  report += `\n### Recommendations\n\n`;
  report += generateRecommendations();
  
  return report;
}

/**
 * Generate recommendations based on test results
 */
function generateRecommendations() {
  let recommendations = '';
  
  const failedTests = testResults.details.filter(r => r.status === 'failed');
  const testsWithoutUserMessages = testResults.details.filter(r => 
    r.actualStatus >= 400 && !r.userFriendlyMessage
  );

  if (failedTests.length > 0) {
    recommendations += `**Critical Issues:**\n`;
    failedTests.forEach(test => {
      recommendations += `- Fix ${test.name}: ${test.errorDetails?.message || 'Test failed'}\n`;
    });
    recommendations += `\n`;
  }

  if (testsWithoutUserMessages.length > 0) {
    recommendations += `**User Experience Improvements:**\n`;
    testsWithoutUserMessages.forEach(test => {
      recommendations += `- Add user-friendly error messages for ${test.name}\n`;
    });
    recommendations += `\n`;
  }

  recommendations += `**General Recommendations:**\n`;
  recommendations += `- Implement retry mechanisms with exponential backoff\n`;
  recommendations += `- Add loading states for all async operations\n`;
  recommendations += `- Implement error boundaries for component-level error handling\n`;
  recommendations += `- Add offline detection and appropriate messaging\n`;
  recommendations += `- Implement request deduplication to prevent duplicate requests\n`;
  recommendations += `- Add request/response logging for debugging\n`;
  recommendations += `- Consider implementing circuit breaker pattern for failing services\n`;
  recommendations += `- Add proper error tracking and monitoring\n`;
  recommendations += `- Implement graceful degradation for non-critical features\n`;

  return recommendations;
}

/**
 * Main test execution function
 */
async function runAllTests() {
  console.log('🚀 Starting Comprehensive Network Error Testing...\n');
  
  // Run API tests
  for (const scenario of TEST_SCENARIOS) {
    const result = await runTestScenario(scenario);
    testResults.details.push(result);
    testResults.summary.total++;
    
    if (result.status === 'passed') {
      testResults.summary.passed++;
    } else if (result.status === 'failed') {
      testResults.summary.failed++;
    } else if (result.status === 'error') {
      testResults.summary.errors++;
    }
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  // Generate and save report
  const report = generateReport();
  fs.writeFileSync(RESULTS_FILE, report);
  
  console.log(`\n📋 Test Results Summary:`);
  console.log(`   Total: ${testResults.summary.total}`);
  console.log(`   Passed: ${testResults.summary.passed}`);
  console.log(`   Failed: ${testResults.summary.failed}`);
  console.log(`   Errors: ${testResults.summary.errors}`);
  console.log(`\n📄 Full report saved to: ${RESULTS_FILE}`);
  
  return testResults;
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests().catch(console.error);
}