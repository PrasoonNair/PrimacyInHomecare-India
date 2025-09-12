#!/usr/bin/env node

/**
 * Comprehensive Network Error Testing Script for In-Home Care CMS
 * Tests various network failure scenarios and error handling mechanisms
 */

const axios = require('axios');
const fs = require('fs');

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
    name: 'Invalid JSON Payload (400 Error)',
    description: 'Test malformed request handling',
    endpoint: '/api/clients',
    method: 'POST',
    data: 'invalid-json',
    headers: { 'Content-Type': 'application/json' },
    expectedStatus: 400,
    testType: 'validation-error'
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
 * Test WebSocket error handling
 */
async function testWebSocketErrors() {
  console.log(`\n📡 Testing WebSocket Error Handling`);
  
  return new Promise((resolve) => {
    const ws = new WebSocket('ws://localhost:5000/ws');
    const result = {
      name: 'WebSocket Error Handling',
      description: 'Test WebSocket connection and error scenarios',
      testType: 'websocket',
      status: 'unknown',
      connectionTime: null,
      errorHandling: null,
      reconnectionAttempts: 0
    };

    const startTime = Date.now();
    let connected = false;

    ws.onopen = () => {
      connected = true;
      result.connectionTime = Date.now() - startTime;
      console.log(`   ✓ WebSocket connected (${result.connectionTime}ms)`);
      
      // Test error by sending invalid message
      ws.send('invalid-json-message');
    };

    ws.onerror = (error) => {
      console.log(`   ⚠️  WebSocket error:`, error.message || 'Connection error');
      result.errorHandling = 'Error event triggered';
    };

    ws.onclose = (event) => {
      console.log(`   📴 WebSocket closed: Code ${event.code}, Reason: ${event.reason || 'No reason'}`);
      result.status = connected ? 'passed' : 'failed';
      result.recovery = event.code === 1000 ? 'Clean close' : 'Unexpected close';
      resolve(result);
    };

    // Force close after 5 seconds
    setTimeout(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.close();
      } else {
        result.status = 'failed';
        result.recovery = 'Failed to connect';
        resolve(result);
      }
    }, 5000);
  });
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
    
    report += `\n`;
  });

  report += `## Error Handling Analysis\n\n`;
  
  const errorTests = testResults.details.filter(r => r.testType.includes('error'));
  const timeoutTests = testResults.details.filter(r => r.testType === 'network-timeout');
  
  report += `### HTTP Error Handling\n`;
  errorTests.forEach(test => {
    report += `- **${test.name}:** ${test.userFriendlyMessage ? '✓ User-friendly error message' : '❌ Generic error message'}\n`;
  });
  
  report += `\n### Network Error Handling\n`;
  timeoutTests.forEach(test => {
    report += `- **${test.name}:** ${test.status === 'passed' ? '✓ Timeout handled correctly' : '❌ Timeout not handled properly'}\n`;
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

  // Test WebSocket if available
  try {
    // Skip WebSocket test for now as it requires a running browser environment
    console.log(`\n📡 Skipping WebSocket tests (requires browser environment)`);
  } catch (error) {
    console.log(`   ❌ WebSocket test error: ${error.message}`);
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
}

// Handle WebSocket for Node.js environment
if (typeof WebSocket === 'undefined') {
  global.WebSocket = require('ws');
}

// Run tests
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = { runAllTests, TEST_SCENARIOS };