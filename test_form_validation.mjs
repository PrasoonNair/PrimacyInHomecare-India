#!/usr/bin/env node

/**
 * Form Validation Error Testing Script for In-Home Care CMS
 * Tests comprehensive form validation errors, client-side and server-side validation
 */

import axios from 'axios';
import fs from 'fs';
import { JSDOM } from 'jsdom';

const API_BASE = 'http://localhost:5000';
const RESULTS_FILE = 'form_validation_test_results.md';

// Form validation test scenarios
const FORM_VALIDATION_SCENARIOS = [
  // Client creation form tests
  {
    name: 'Client Form - Missing Required Name',
    description: 'Test required field validation for client name',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      email: 'test@example.com',
      phone: '123-456-7890'
      // Missing name field
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'name',
    testType: 'required-field'
  },
  {
    name: 'Client Form - Invalid Email Format',
    description: 'Test email format validation',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      name: 'John Doe',
      email: 'invalid-email-format',
      phone: '123-456-7890'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'email',
    testType: 'format-validation'
  },
  {
    name: 'Client Form - Invalid Phone Format',
    description: 'Test phone number format validation',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      name: 'John Doe',
      email: 'john@example.com',
      phone: '123' // Invalid phone format
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'phone',
    testType: 'format-validation'
  },
  {
    name: 'Client Form - Duplicate Email',
    description: 'Test unique constraint validation',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      name: 'John Doe',
      email: 'existing@example.com', // Assuming this email exists
      phone: '123-456-7890'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'uniqueness-validation'
  },
  {
    name: 'Client Form - Field Length Validation',
    description: 'Test maximum field length validation',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      name: 'x'.repeat(256), // Very long name
      email: 'test@example.com',
      phone: '123-456-7890'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'name',
    testType: 'length-validation'
  },
  
  // User registration form tests
  {
    name: 'User Registration - Weak Password',
    description: 'Test password strength validation',
    endpoint: '/api/users',
    method: 'POST',
    data: {
      name: 'Test User',
      email: 'user@example.com',
      password: '123' // Weak password
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'password',
    testType: 'password-validation'
  },
  {
    name: 'User Registration - Missing Password Confirmation',
    description: 'Test password confirmation validation',
    endpoint: '/api/users',
    method: 'POST',
    data: {
      name: 'Test User',
      email: 'user@example.com',
      password: 'StrongPassword123!',
      // Missing confirmPassword
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'confirmation-validation'
  },
  {
    name: 'User Registration - Password Mismatch',
    description: 'Test password confirmation mismatch',
    endpoint: '/api/users',
    method: 'POST',
    data: {
      name: 'Test User',
      email: 'user@example.com',
      password: 'StrongPassword123!',
      confirmPassword: 'DifferentPassword123!'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'confirmation-validation'
  },

  // Date and time validation tests
  {
    name: 'Appointment Form - Invalid Date Format',
    description: 'Test date format validation',
    endpoint: '/api/appointments',
    method: 'POST',
    data: {
      clientId: '123',
      date: 'invalid-date',
      time: '10:00'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'date',
    testType: 'date-validation'
  },
  {
    name: 'Appointment Form - Past Date',
    description: 'Test past date validation',
    endpoint: '/api/appointments',
    method: 'POST',
    data: {
      clientId: '123',
      date: '2020-01-01', // Past date
      time: '10:00'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'date',
    testType: 'date-logic-validation'
  },

  // Numeric validation tests
  {
    name: 'Payment Form - Negative Amount',
    description: 'Test negative number validation',
    endpoint: '/api/payments',
    method: 'POST',
    data: {
      clientId: '123',
      amount: -100, // Negative amount
      method: 'cash'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'amount',
    testType: 'numeric-validation'
  },
  {
    name: 'Payment Form - Non-numeric Amount',
    description: 'Test numeric type validation',
    endpoint: '/api/payments',
    method: 'POST',
    data: {
      clientId: '123',
      amount: 'not-a-number',
      method: 'cash'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    expectedValidationField: 'amount',
    testType: 'type-validation'
  },

  // Special character and injection tests
  {
    name: 'Form Injection - XSS Attempt',
    description: 'Test XSS protection in form fields',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      name: '<script>alert("xss")</script>',
      email: 'test@example.com',
      phone: '123-456-7890'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'security-validation'
  },
  {
    name: 'Form Injection - HTML Tags',
    description: 'Test HTML tag sanitization',
    endpoint: '/api/clients',
    method: 'POST',
    data: {
      name: '<h1>HTML Name</h1>',
      email: 'test@example.com',
      phone: '123-456-7890'
    },
    headers: { 'X-CSRF-Token': 'test-token' },
    testType: 'sanitization-validation'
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
    securityIssues: 0
  },
  details: []
};

/**
 * Execute a single form validation test scenario
 */
async function runFormValidationTest(scenario) {
  console.log(`\n📝 Running: ${scenario.name}`);
  console.log(`   Description: ${scenario.description}`);
  
  const result = {
    name: scenario.name,
    description: scenario.description,
    testType: scenario.testType,
    status: 'unknown',
    actualStatus: null,
    responseTime: null,
    validationErrors: null,
    userFriendlyMessage: null,
    securityAssessment: null,
    fieldSpecificErrors: null
  };

  const startTime = Date.now();

  try {
    const response = await axios({
      method: scenario.method,
      url: `${API_BASE}${scenario.endpoint}`,
      data: scenario.data,
      headers: scenario.headers || {},
      timeout: 15000,
      validateStatus: () => true // Don't throw on HTTP error status codes
    });

    const responseTime = Date.now() - startTime;
    result.actualStatus = response.status;
    result.responseTime = responseTime;

    // Analyze validation response
    if (response.status >= 400) {
      result.validationErrors = response.data;
      
      // Check for user-friendly error messages
      if (response.data && typeof response.data === 'object') {
        if (response.data.error || response.data.message) {
          result.userFriendlyMessage = response.data.error || response.data.message;
        }
        
        // Check for field-specific validation errors
        if (response.data.errors && typeof response.data.errors === 'object') {
          result.fieldSpecificErrors = response.data.errors;
        }
        
        // Check if expected field validation is present
        if (scenario.expectedValidationField && result.fieldSpecificErrors) {
          const hasExpectedFieldError = scenario.expectedValidationField in result.fieldSpecificErrors;
          result.hasExpectedValidation = hasExpectedFieldError;
        }
      }
    }

    // Security assessment for XSS and injection tests
    if (scenario.testType === 'security-validation' || scenario.testType === 'sanitization-validation') {
      if (response.status === 200) {
        result.securityAssessment = 'CRITICAL: Malicious input was accepted';
        testResults.summary.securityIssues++;
      } else if (response.status >= 400) {
        result.securityAssessment = 'Good: Malicious input was rejected';
      }
    }

    // Determine test status
    if (scenario.testType.includes('validation') || scenario.testType.includes('security')) {
      // For validation tests, we expect 400-level errors with proper messages
      if (response.status >= 400 && response.status < 500) {
        if (scenario.expectedValidationField) {
          result.status = result.hasExpectedValidation ? 'passed' : 'failed';
        } else {
          result.status = result.userFriendlyMessage ? 'passed' : 'failed';
        }
      } else {
        result.status = 'failed'; // Should not accept invalid data
      }
    } else {
      result.status = response.status < 500 ? 'passed' : 'failed';
    }

    console.log(`   ✓ Status: ${response.status} (${responseTime}ms)`);
    if (result.userFriendlyMessage) {
      console.log(`   💬 Error Message: "${result.userFriendlyMessage}"`);
    }
    if (result.fieldSpecificErrors) {
      console.log(`   🎯 Field Errors: ${Object.keys(result.fieldSpecificErrors).join(', ')}`);
    }
    if (result.securityAssessment) {
      console.log(`   🔒 Security: ${result.securityAssessment}`);
    }

  } catch (error) {
    const responseTime = Date.now() - startTime;
    result.responseTime = responseTime;
    result.status = 'error';
    result.validationErrors = {
      type: error.code || error.name || 'Unknown',
      message: error.message
    };

    console.log(`   ❌ Error: ${error.message} (${responseTime}ms)`);
  }

  return result;
}

/**
 * Test frontend form validation by simulating form submissions
 */
async function testFrontendValidation() {
  console.log(`\n🌐 Testing Frontend Form Validation`);
  
  try {
    // Get the main page to analyze form validation
    const response = await axios.get(`${API_BASE}/`, {
      timeout: 10000
    });

    if (response.status === 200) {
      // Parse the HTML to look for validation attributes
      const dom = new JSDOM(response.data);
      const document = dom.window.document;
      
      // Find forms and input elements
      const forms = document.querySelectorAll('form');
      const inputs = document.querySelectorAll('input, textarea, select');
      
      const validationFeatures = {
        formsFound: forms.length,
        inputsFound: inputs.length,
        requiredFields: 0,
        patternValidation: 0,
        minMaxValidation: 0,
        typeValidation: 0,
        hasClientValidation: false
      };

      inputs.forEach(input => {
        if (input.hasAttribute('required')) {
          validationFeatures.requiredFields++;
        }
        if (input.hasAttribute('pattern')) {
          validationFeatures.patternValidation++;
        }
        if (input.hasAttribute('min') || input.hasAttribute('max') || 
            input.hasAttribute('minlength') || input.hasAttribute('maxlength')) {
          validationFeatures.minMaxValidation++;
        }
        if (input.type && input.type !== 'text') {
          validationFeatures.typeValidation++;
        }
      });

      // Check for validation JavaScript
      const scripts = document.querySelectorAll('script');
      let hasValidationScript = false;
      scripts.forEach(script => {
        if (script.textContent && 
            (script.textContent.includes('validate') || 
             script.textContent.includes('error') ||
             script.textContent.includes('required'))) {
          hasValidationScript = true;
        }
      });
      validationFeatures.hasClientValidation = hasValidationScript;

      console.log(`   📊 Forms found: ${validationFeatures.formsFound}`);
      console.log(`   📊 Inputs found: ${validationFeatures.inputsFound}`);
      console.log(`   📊 Required fields: ${validationFeatures.requiredFields}`);
      console.log(`   📊 Pattern validation: ${validationFeatures.patternValidation}`);
      console.log(`   📊 Min/Max validation: ${validationFeatures.minMaxValidation}`);
      console.log(`   📊 Type validation: ${validationFeatures.typeValidation}`);
      console.log(`   📊 Client validation script: ${validationFeatures.hasClientValidation ? 'Yes' : 'No'}`);

      return {
        status: 'success',
        features: validationFeatures
      };
    }
  } catch (error) {
    console.log(`   ❌ Frontend validation analysis failed: ${error.message}`);
    return {
      status: 'error',
      error: error.message
    };
  }
}

/**
 * Generate comprehensive form validation test report
 */
function generateFormValidationReport() {
  let report = `# Form Validation Error Handling Test Report\n\n`;
  report += `**Generated:** ${testResults.timestamp}\n\n`;
  report += `## Summary\n\n`;
  report += `- **Total Tests:** ${testResults.summary.total}\n`;
  report += `- **Passed:** ${testResults.summary.passed}\n`;
  report += `- **Failed:** ${testResults.summary.failed}\n`;
  report += `- **Errors:** ${testResults.summary.errors}\n`;
  report += `- **Security Issues:** ${testResults.summary.securityIssues}\n\n`;
  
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
    
    if (result.fieldSpecificErrors) {
      report += `- **Field Validation Errors:** ${JSON.stringify(result.fieldSpecificErrors, null, 2)}\n`;
    }
    
    if (result.hasExpectedValidation !== undefined) {
      report += `- **Expected Field Validation:** ${result.hasExpectedValidation ? 'Present' : 'Missing'}\n`;
    }
    
    if (result.securityAssessment) {
      report += `- **Security Assessment:** ${result.securityAssessment}\n`;
    }
    
    if (result.validationErrors && typeof result.validationErrors === 'object') {
      report += `- **Validation Details:** ${JSON.stringify(result.validationErrors, null, 2)}\n`;
    }
    
    report += `\n`;
  });

  report += `## Validation Analysis\n\n`;
  
  const requiredFieldTests = testResults.details.filter(r => r.testType === 'required-field');
  const formatValidationTests = testResults.details.filter(r => r.testType === 'format-validation');
  const securityTests = testResults.details.filter(r => r.testType.includes('security') || r.testType.includes('sanitization'));
  const typeValidationTests = testResults.details.filter(r => r.testType === 'type-validation');
  
  report += `### Required Field Validation\n`;
  if (requiredFieldTests.length > 0) {
    requiredFieldTests.forEach(test => {
      report += `- **${test.name}:** ${test.fieldSpecificErrors ? '✓ Field-specific validation' : '❌ Generic validation'}\n`;
    });
  } else {
    report += `- No required field tests performed\n`;
  }
  
  report += `\n### Format Validation\n`;
  if (formatValidationTests.length > 0) {
    formatValidationTests.forEach(test => {
      report += `- **${test.name}:** ${test.userFriendlyMessage ? '✓ User-friendly message' : '❌ Poor error message'}\n`;
    });
  } else {
    report += `- No format validation tests performed\n`;
  }

  report += `\n### Security Validation\n`;
  if (securityTests.length > 0) {
    securityTests.forEach(test => {
      report += `- **${test.name}:** ${test.securityAssessment || 'Unknown security status'}\n`;
    });
  } else {
    report += `- No security validation tests performed\n`;
  }

  report += `\n### Type Validation\n`;
  if (typeValidationTests.length > 0) {
    typeValidationTests.forEach(test => {
      report += `- **${test.name}:** ${test.status === 'passed' ? '✓ Proper type validation' : '❌ Poor type validation'}\n`;
    });
  } else {
    report += `- No type validation tests performed\n`;
  }

  report += `\n### Critical Issues\n\n`;
  const criticalIssues = testResults.details.filter(r => 
    r.status === 'failed' || r.securityAssessment?.includes('CRITICAL')
  );
  
  if (criticalIssues.length > 0) {
    criticalIssues.forEach(issue => {
      report += `- **${issue.name}**: ${issue.securityAssessment || 'Failed validation test'}\n`;
    });
  } else {
    report += `No critical validation issues detected.\n`;
  }

  report += `\n### Recommendations\n\n`;
  report += generateFormValidationRecommendations();
  
  return report;
}

/**
 * Generate recommendations based on form validation test results
 */
function generateFormValidationRecommendations() {
  let recommendations = '';
  
  const failedTests = testResults.details.filter(r => r.status === 'failed');
  const testsWithoutFieldErrors = testResults.details.filter(r => 
    r.actualStatus >= 400 && !r.fieldSpecificErrors
  );

  if (testResults.summary.securityIssues > 0) {
    recommendations += `**CRITICAL SECURITY ISSUES:**\n`;
    recommendations += `- Immediate action required: XSS or injection vulnerabilities in forms\n`;
    recommendations += `- Implement comprehensive input sanitization\n`;
    recommendations += `- Add Content Security Policy headers\n`;
    recommendations += `- Validate and sanitize all user input on server-side\n\n`;
  }

  if (failedTests.length > 0) {
    recommendations += `**Form Validation Improvements:**\n`;
    failedTests.forEach(test => {
      recommendations += `- Fix ${test.name}: Implement proper validation handling\n`;
    });
    recommendations += `\n`;
  }

  if (testsWithoutFieldErrors.length > 0) {
    recommendations += `**User Experience Improvements:**\n`;
    recommendations += `- Add field-specific error messages for better UX\n`;
    recommendations += `- Implement real-time validation feedback\n`;
    recommendations += `- Add visual indicators for invalid fields\n\n`;
  }

  recommendations += `**General Form Validation Best Practices:**\n`;
  recommendations += `- Implement both client-side and server-side validation\n`;
  recommendations += `- Use consistent validation message formats\n`;
  recommendations += `- Add progressive validation (validate on blur/change)\n`;
  recommendations += `- Provide clear validation rules to users\n`;
  recommendations += `- Implement proper error state management\n`;
  recommendations += `- Add accessibility support for screen readers\n`;
  recommendations += `- Use proper HTML5 input types for better UX\n`;
  recommendations += `- Implement form state persistence during validation errors\n`;
  recommendations += `- Add loading states during form submission\n`;
  recommendations += `- Implement proper error recovery mechanisms\n`;

  return recommendations;
}

/**
 * Main form validation testing function
 */
async function runAllFormValidationTests() {
  console.log('🚀 Starting Form Validation Testing...\n');
  
  // Test frontend validation features
  await testFrontendValidation();
  
  // Run form validation tests
  for (const scenario of FORM_VALIDATION_SCENARIOS) {
    const result = await runFormValidationTest(scenario);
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
  const report = generateFormValidationReport();
  fs.writeFileSync(RESULTS_FILE, report);
  
  console.log(`\n📋 Form Validation Test Results:`);
  console.log(`   Total: ${testResults.summary.total}`);
  console.log(`   Passed: ${testResults.summary.passed}`);
  console.log(`   Failed: ${testResults.summary.failed}`);
  console.log(`   Errors: ${testResults.summary.errors}`);
  console.log(`   Security Issues: ${testResults.summary.securityIssues}`);
  console.log(`\n📄 Full report saved to: ${RESULTS_FILE}`);
  
  return testResults;
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllFormValidationTests().catch(console.error);
}

export { runAllFormValidationTests, FORM_VALIDATION_SCENARIOS };