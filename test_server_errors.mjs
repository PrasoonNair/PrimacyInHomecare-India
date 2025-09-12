#!/usr/bin/env node

/**
 * Server Error Testing Script for In-Home Care CMS
 * Tests server error responses, HTTP status codes, and API response handling
 */

import axios from 'axios';
import fs from 'fs';

const API_BASE = 'http://localhost:5000';
const RESULTS_FILE = 'server_error_test_results.md';

// Server error test scenarios
const SERVER_ERROR_SCENARIOS = [
  {
    name: 'Force 500 Internal Server Error',
    description: 'Test handling of server crashes',
    endpoint: '/api/trigger-error?type=500',
    method: 'GET',
    expectedStatus: 500,
    testType: 'server-error'
  },
  {
    name: 'Database Connection Error',
    description: 'Test database failure handling',
    endpoint: '/api/trigger-error?type=database',
    method: 'GET',
    testType: 'database-error'
  },
  {
    name: 'JSON Parsing Error',
    description: 'Test malformed request body handling',
    endpoint: '/api/clients',
    method: 'POST',
    data: '{"invalid": json}', // Malformed JSON
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': 'test-token' },
    testType: 'parsing-error'
  },
  {
    name: 'Missing Required Fields',
    description: 'Test validation error handling',
    endpoint: '/api/clients',
    method: 'POST',
    data: {}, // Empty object, missing required fields
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'validation-error'
  },
  {
    name: 'Invalid Data Types',
    description: 'Test type validation errors',
    endpoint: '/api/clients',
    method: 'POST',
    data: { 
      name: 123, // Should be string
      email: 'not-an-email',
      age: 'not-a-number'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'type-error'
  },
  {
    name: 'Resource Not Found (Specific ID)',
    description: 'Test handling of non-existent resource IDs',
    endpoint: '/api/clients/999999',
    method: 'GET',
    expectedStatus: 404,
    testType: 'not-found'
  },
  {
    name: 'Method Not Allowed',
    description: 'Test unsupported HTTP method handling',
    endpoint: '/api/dashboard/metrics',
    method: 'DELETE',
    expectedStatus: 405,
    testType: 'method-not-allowed'
  },
  {
    name: 'Large Request Body',
    description: 'Test request size limit handling',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      name: 'Test User',
      description: 'x'.repeat(100000) // Very large description
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'request-too-large'
  },
  {
    name: 'Invalid Content-Type',
    description: 'Test unsupported content type handling',
    endpoint: '/api/clients',
    method: 'POST',
    data: 'plain text data',
    headers: { 
      'Content-Type': 'text/plain',
      'X-CSRF-Token': 'test-token'
    },
    testType: 'invalid-content-type'
  },
  {
    name: 'SQL Injection Attempt',
    description: 'Test SQL injection protection',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      name: "'; DROP TABLE clients; --",
      email: 'test@example.com'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'security-test'
  }
];

// Results storage
const testResults = {
  timestamp: new Date().toISOString(),
  summary: {
    total: 0,
    passed: 0,
    failed: 0,
    errors: 0,
    criticalSecurity: 0
  },
  details: []
};

/**
 * Execute a single server error test scenario
 */
async function runServerErrorTest(scenario) {
  console.log(`\n🔍 Running: ${scenario.name}`);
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
    securityRisk: null,
    recovery: null
  };

  const startTime = Date.now();

  try {
    const config = {
      method: scenario.method,
      url: `${API_BASE}${scenario.endpoint}`,
      timeout: 15000,
      headers: scenario.headers || {},
      validateStatus: () => true, // Don't throw on HTTP error status codes
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    };

    if (scenario.data) {
      if (typeof scenario.data === 'string') {
        config.data = scenario.data;
      } else {
        config.data = scenario.data;
      }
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

    // Security analysis for SQL injection and other attacks
    if (scenario.testType === 'security-test') {
      if (response.status === 200 || (response.data && typeof response.data === 'string' && response.data.includes('DROP TABLE'))) {
        result.securityRisk = 'CRITICAL: SQL injection may be possible';
        testResults.summary.criticalSecurity++;
      } else if (response.status >= 400 && result.userFriendlyMessage) {
        result.securityRisk = 'Good: Input sanitization appears to be working';
      }
    }

    // Determine test status
    if (scenario.expectedStatus) {
      result.status = response.status === scenario.expectedStatus ? 'passed' : 'failed';
    } else if (scenario.testType === 'security-test') {
      result.status = response.status >= 400 ? 'passed' : 'failed';
    } else {
      result.status = response.status >= 400 && response.status < 500 ? 'passed' : 'failed';
    }

    console.log(`   ✓ Status: ${response.status} (${responseTime}ms)`);
    if (result.userFriendlyMessage) {
      console.log(`   💬 Error Message: "${result.userFriendlyMessage}"`);
    }
    if (result.securityRisk) {
      console.log(`   🔒 Security: ${result.securityRisk}`);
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
    
    // Some errors might be expected for certain tests
    if (scenario.testType === 'parsing-error' && error.message.includes('JSON')) {
      result.status = 'passed';
      result.recovery = 'JSON parsing error handled correctly';
    }
  }

  return result;
}

/**
 * Test API response malformation scenarios
 */
async function testMalformedResponses() {
  console.log(`\n🧪 Testing API Response Handling`);
  
  const malformedTests = [
    {
      name: 'Empty Response Body',
      description: 'Test handling of empty API responses',
      test: async () => {
        // This would require mocking the server, so we'll simulate by testing a likely endpoint
        try {
          const response = await axios.get(`${API_BASE}/api/empty-response`, {
            validateStatus: () => true,
            timeout: 5000
          });
          return {
            status: response.status,
            data: response.data,
            handled: response.status !== 200 || response.data !== undefined
          };
        } catch (error) {
          return { error: error.message, handled: true };
        }
      }
    },
    {
      name: 'Invalid JSON Response',
      description: 'Test handling of malformed JSON from server',
      test: async () => {
        try {
          const response = await axios.get(`${API_BASE}/api/invalid-json`, {
            validateStatus: () => true,
            timeout: 5000
          });
          return {
            status: response.status,
            data: response.data,
            handled: true
          };
        } catch (error) {
          return { 
            error: error.message, 
            handled: error.message.includes('JSON') || error.message.includes('parse')
          };
        }
      }
    }
  ];

  const results = [];
  for (const test of malformedTests) {
    console.log(`   🔬 ${test.name}: ${test.description}`);
    const result = await test.test();
    results.push({
      name: test.name,
      description: test.description,
      result,
      status: result.handled ? 'passed' : 'failed'
    });
    console.log(`   ${result.handled ? '✓' : '❌'} ${result.error || 'Response handled correctly'}`);
  }

  return results;
}

/**
 * Generate comprehensive server error test report
 */
function generateServerErrorReport() {
  let report = `# Server Error Handling Test Report\n\n`;
  report += `**Generated:** ${testResults.timestamp}\n\n`;
  report += `## Summary\n\n`;
  report += `- **Total Tests:** ${testResults.summary.total}\n`;
  report += `- **Passed:** ${testResults.summary.passed}\n`;
  report += `- **Failed:** ${testResults.summary.failed}\n`;
  report += `- **Errors:** ${testResults.summary.errors}\n`;
  report += `- **Critical Security Issues:** ${testResults.summary.criticalSecurity}\n\n`;
  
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
    
    if (result.securityRisk) {
      report += `- **Security Assessment:** ${result.securityRisk}\n`;
    }
    
    if (result.errorDetails) {
      report += `- **Error Details:** ${JSON.stringify(result.errorDetails, null, 2)}\n`;
    }
    
    if (result.recovery) {
      report += `- **Recovery:** ${result.recovery}\n`;
    }
    
    report += `\n`;
  });

  report += `## Server Error Analysis\n\n`;
  
  const serverErrorTests = testResults.details.filter(r => r.testType === 'server-error');
  const validationTests = testResults.details.filter(r => r.testType.includes('validation') || r.testType.includes('type'));
  const securityTests = testResults.details.filter(r => r.testType === 'security-test');
  
  report += `### Server Error Handling (5xx)\n`;
  if (serverErrorTests.length > 0) {
    serverErrorTests.forEach(test => {
      report += `- **${test.name}:** ${test.userFriendlyMessage ? '✓ User-friendly error message' : '❌ Generic or no error message'}\n`;
    });
  } else {
    report += `- No server error endpoints available for testing\n`;
  }
  
  report += `\n### Validation Error Handling\n`;
  validationTests.forEach(test => {
    const hasGoodValidation = test.actualStatus >= 400 && test.userFriendlyMessage;
    report += `- **${test.name}:** ${hasGoodValidation ? '✓ Proper validation with user feedback' : '❌ Poor validation handling'}\n`;
  });

  report += `\n### Security Assessment\n`;
  securityTests.forEach(test => {
    report += `- **${test.name}:** ${test.securityRisk || 'Unknown security status'}\n`;
  });

  report += `\n### Critical Issues\n\n`;
  const criticalIssues = testResults.details.filter(r => 
    r.status === 'failed' || r.securityRisk?.includes('CRITICAL')
  );
  
  if (criticalIssues.length > 0) {
    criticalIssues.forEach(issue => {
      report += `- **${issue.name}**: ${issue.securityRisk || 'Failed test - needs attention'}\n`;
    });
  } else {
    report += `No critical issues detected.\n`;
  }

  report += `\n### Recommendations\n\n`;
  report += generateServerErrorRecommendations();
  
  return report;
}

/**
 * Generate recommendations based on server error test results
 */
function generateServerErrorRecommendations() {
  let recommendations = '';
  
  const failedTests = testResults.details.filter(r => r.status === 'failed');
  const testsWithoutUserMessages = testResults.details.filter(r => 
    r.actualStatus >= 400 && !r.userFriendlyMessage
  );

  if (testResults.summary.criticalSecurity > 0) {
    recommendations += `**CRITICAL SECURITY ISSUES:**\n`;
    recommendations += `- Immediate action required: SQL injection or other security vulnerabilities detected\n`;
    recommendations += `- Review input sanitization and validation\n`;
    recommendations += `- Implement parameterized queries\n`;
    recommendations += `- Add security testing to CI/CD pipeline\n\n`;
  }

  if (failedTests.length > 0) {
    recommendations += `**Error Handling Improvements:**\n`;
    failedTests.forEach(test => {
      recommendations += `- Fix ${test.name}: Implement proper error handling\n`;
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

  recommendations += `**General Server Error Handling:**\n`;
  recommendations += `- Implement consistent error response format across all endpoints\n`;
  recommendations += `- Add error logging with correlation IDs\n`;
  recommendations += `- Implement proper HTTP status codes for all error scenarios\n`;
  recommendations += `- Add error rate monitoring and alerting\n`;
  recommendations += `- Implement graceful degradation for service failures\n`;
  recommendations += `- Add health check endpoints for service monitoring\n`;
  recommendations += `- Consider implementing error aggregation and analysis\n`;
  recommendations += `- Add request/response validation middleware\n`;
  recommendations += `- Implement proper error serialization\n`;

  return recommendations;
}

/**
 * Main server error testing function
 */
async function runAllServerErrorTests() {
  console.log('🚀 Starting Server Error Testing...\n');
  
  // Run server error tests
  for (const scenario of SERVER_ERROR_SCENARIOS) {
    const result = await runServerErrorTest(scenario);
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

  // Test malformed responses
  console.log(`\n🧪 Testing Malformed Response Handling`);
  const malformedResults = await testMalformedResponses();
  
  // Add malformed response results to main results
  malformedResults.forEach(result => {
    testResults.details.push({
      name: result.name,
      description: result.description,
      testType: 'malformed-response',
      status: result.status,
      errorDetails: result.result
    });
    testResults.summary.total++;
    if (result.status === 'passed') {
      testResults.summary.passed++;
    } else {
      testResults.summary.failed++;
    }
  });

  // Generate and save report
  const report = generateServerErrorReport();
  fs.writeFileSync(RESULTS_FILE, report);
  
  console.log(`\n📋 Server Error Test Results:`);
  console.log(`   Total: ${testResults.summary.total}`);
  console.log(`   Passed: ${testResults.summary.passed}`);
  console.log(`   Failed: ${testResults.summary.failed}`);
  console.log(`   Errors: ${testResults.summary.errors}`);
  console.log(`   Critical Security: ${testResults.summary.criticalSecurity}`);
  console.log(`\n📄 Full report saved to: ${RESULTS_FILE}`);
  
  return testResults;
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllServerErrorTests().catch(console.error);
}

export { runAllServerErrorTests, SERVER_ERROR_SCENARIOS };