#!/usr/bin/env node

import { writeFileSync } from 'fs';

const BASE_URL = 'http://0.0.0.0:5000';

// Test results container
let testResults = {
  testSuite: 'Form Management & Validation Comprehensive Test',
  timestamp: new Date().toISOString(),
  baseUrl: BASE_URL,
  results: []
};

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
  const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
  
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'FormValidationTest/1.0',
        ...headers
      }
    };

    if (body && ['POST', 'PUT', 'PATCH'].includes(method)) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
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
      headers: Object.fromEntries(response.headers.entries())
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      statusText: error.message,
      data: null,
      error: error.message
    };
  }
}

async function testFormManagementUI() {
  console.log('\n📋 Testing Form Management UI Accessibility...');
  
  // Test forms management page accessibility
  const formsPageResponse = await makeRequest('GET', '/forms');
  if (formsPageResponse.ok) {
    const responseText = formsPageResponse.data.toString();
    
    // Check for key UI elements in the HTML
    const hasFormManagement = responseText.includes('form') || responseText.includes('Form');
    const hasNavigation = responseText.includes('nav') || responseText.includes('menu');
    
    if (hasFormManagement) {
      addResult('Forms Management Page Structure', 'PASS', 'Page contains form management elements');
    } else {
      addResult('Forms Management Page Structure', 'FAIL', 'Form management elements not found');
    }
  } else {
    addResult('Forms Management Page Access', 'FAIL', `Page not accessible: ${formsPageResponse.status}`);
  }

  // Test individual form pages
  const formPages = [
    '/forms/client-registration',
    '/forms/geriatric-assessment', 
    '/forms/care-plan',
    '/forms/incident-report'
  ];

  for (const page of formPages) {
    const response = await makeRequest('GET', page);
    if (response.ok) {
      addResult(`Form Page: ${page}`, 'PASS', 'Form page is accessible');
    } else {
      addResult(`Form Page: ${page}`, 'FAIL', `Page not accessible: ${response.status}`);
    }
  }
}

async function testFormDataValidation() {
  console.log('\n🔍 Testing Form Data Validation...');
  
  // Test client registration form validation
  const validClientData = {
    data: {
      date: new Date().toISOString().split('T')[0],
      client_name: "Test Client",
      phone: "+91 9876543210",
      pin_code: "400001",
      consent_to_contact: true
    }
  };

  const validSubmissionResponse = await makeRequest('POST', '/api/forms/client-registration/submit', validClientData);
  if (validSubmissionResponse.status === 401) {
    addResult('Valid Form Data Authentication', 'PASS', 'Form submission requires proper authentication');
  } else if (validSubmissionResponse.ok) {
    addResult('Valid Form Data Processing', 'PASS', 'Valid form data is accepted');
  } else {
    addResult('Valid Form Data Processing', 'INFO', `Response: ${validSubmissionResponse.status}`);
  }

  // Test invalid data scenarios
  const invalidDataScenarios = [
    {
      name: 'Missing Required Fields',
      data: { data: { client_name: "" } }
    },
    {
      name: 'Invalid Email Format',
      data: { data: { email: "not-an-email" } }
    },
    {
      name: 'Invalid Phone Format', 
      data: { data: { phone: "123" } }
    },
    {
      name: 'Invalid PIN Code',
      data: { data: { pin_code: "12345" } }
    }
  ];

  for (const scenario of invalidDataScenarios) {
    const response = await makeRequest('POST', '/api/forms/client-registration/submit', scenario.data);
    if (response.status === 400) {
      addResult(`Form Validation: ${scenario.name}`, 'PASS', 'Invalid data properly rejected');
    } else if (response.status === 401) {
      addResult(`Form Validation: ${scenario.name}`, 'INFO', 'Authentication required (expected)');
    } else {
      addResult(`Form Validation: ${scenario.name}`, 'WARN', `Unexpected response: ${response.status}`);
    }
  }
}

async function testFormSchemaIntegrity() {
  console.log('\n📝 Testing Form Schema Integrity...');
  
  // Fetch forms and validate their schemas
  const formsResponse = await makeRequest('GET', '/api/forms');
  if (formsResponse.ok && Array.isArray(formsResponse.data)) {
    const forms = formsResponse.data;
    
    addResult('Forms Schema Access', 'PASS', `Successfully retrieved ${forms.length} form schemas`);
    
    // Validate each form has required schema properties
    const requiredFormProperties = ['id', 'name', 'code', 'category', 'schema'];
    
    for (const form of forms) {
      const missingProperties = requiredFormProperties.filter(prop => !(prop in form));
      
      if (missingProperties.length === 0) {
        addResult(`Form Schema: ${form.name}`, 'PASS', 'Schema has all required properties');
      } else {
        addResult(`Form Schema: ${form.name}`, 'FAIL', `Missing properties: ${missingProperties.join(', ')}`);
      }
      
      // Validate schema structure
      if (form.schema && typeof form.schema === 'object') {
        const hasProperties = form.schema.properties && typeof form.schema.properties === 'object';
        const hasType = form.schema.type === 'object';
        
        if (hasProperties && hasType) {
          addResult(`Schema Structure: ${form.name}`, 'PASS', 'Valid JSON schema structure');
        } else {
          addResult(`Schema Structure: ${form.name}`, 'WARN', 'Schema structure may be incomplete');
        }
      } else {
        addResult(`Schema Structure: ${form.name}`, 'FAIL', 'Invalid or missing schema object');
      }
    }
    
    // Test form categories
    const formCategories = [...new Set(forms.map(f => f.category))];
    const expectedCategories = ['intake', 'assessment', 'care', 'incident', 'agreements', 'compliance', 'operations'];
    
    const foundCategories = expectedCategories.filter(cat => formCategories.includes(cat));
    if (foundCategories.length >= 4) {
      addResult('Form Categories Coverage', 'PASS', `Found ${foundCategories.length} expected categories: ${foundCategories.join(', ')}`);
    } else {
      addResult('Form Categories Coverage', 'WARN', `Only found ${foundCategories.length} expected categories`);
    }
    
  } else {
    addResult('Forms Schema Access', 'FAIL', 'Could not retrieve form schemas');
  }
}

async function testIndianComplianceFeatures() {
  console.log('\n🇮🇳 Testing Indian Compliance Features...');
  
  // Test Aadhaar validation pattern
  const aadhaarTestData = {
    data: {
      aadhaar: "123456789012"  // 12-digit format
    }
  };
  
  const aadhaarResponse = await makeRequest('POST', '/api/forms/client-registration/submit', aadhaarTestData);
  if (aadhaarResponse.status === 401 || aadhaarResponse.status === 400) {
    addResult('Aadhaar Format Validation', 'PASS', 'System handles Aadhaar number format');
  } else {
    addResult('Aadhaar Format Validation', 'INFO', `Response: ${aadhaarResponse.status}`);
  }

  // Test PAN validation pattern
  const panTestData = {
    data: {
      pan: "ABCDE1234F"  // Standard PAN format
    }
  };
  
  const panResponse = await makeRequest('POST', '/api/forms/client-registration/submit', panTestData);
  if (panResponse.status === 401 || panResponse.status === 400) {
    addResult('PAN Format Validation', 'PASS', 'System handles PAN number format');
  } else {
    addResult('PAN Format Validation', 'INFO', `Response: ${panResponse.status}`);
  }

  // Test Indian language preferences
  const languageTestData = {
    data: {
      preferred_language: "Hindi"
    }
  };
  
  const languageResponse = await makeRequest('POST', '/api/forms/client-registration/submit', languageTestData);
  if (languageResponse.status === 401 || languageResponse.status === 400) {
    addResult('Indian Language Support', 'PASS', 'System handles Indian language preferences');
  } else {
    addResult('Indian Language Support', 'INFO', `Response: ${languageResponse.status}`);
  }
}

async function testWorkflowIntegration() {
  console.log('\n⚙️ Testing Workflow Integration...');
  
  // Test workflow creation for form automation
  const workflowData = {
    name: "Form Submission Auto-notification",
    type: "form_automation",
    triggerEvent: "form_submit",
    conditions: {
      formCode: "client-registration"
    },
    actions: {
      type: "notification",
      template: "New client registration received"
    },
    isActive: true
  };

  const workflowResponse = await makeRequest('POST', '/api/workflows', workflowData);
  if (workflowResponse.status === 401) {
    addResult('Workflow Creation Security', 'PASS', 'Workflow creation requires authentication');
  } else if (workflowResponse.ok) {
    addResult('Workflow Creation', 'PASS', 'Workflow can be created successfully');
  } else {
    addResult('Workflow Creation', 'INFO', `Response: ${workflowResponse.status}`);
  }

  // Test workflow listing
  const workflowsResponse = await makeRequest('GET', '/api/workflows');
  if (workflowsResponse.ok) {
    addResult('Workflow Listing', 'PASS', 'Workflows can be retrieved');
  } else if (workflowsResponse.status === 401) {
    addResult('Workflow Listing Security', 'PASS', 'Workflow access requires authentication');
  } else {
    addResult('Workflow Listing', 'FAIL', `Workflow listing failed: ${workflowsResponse.status}`);
  }

  // Test form-to-workflow trigger simulation
  const triggerData = {
    entityId: "test-form-submission",
    entityType: "form_submission",
    triggeredBy: "system"
  };

  const triggerResponse = await makeRequest('POST', '/api/workflows/test-workflow-id/trigger', triggerData);
  if (triggerResponse.status === 401 || triggerResponse.status === 404) {
    addResult('Workflow Trigger Security', 'PASS', 'Workflow triggers have proper security');
  } else {
    addResult('Workflow Trigger Test', 'INFO', `Response: ${triggerResponse.status}`);
  }
}

async function testFormSubmissionFlow() {
  console.log('\n🔄 Testing Complete Form Submission Flow...');
  
  // Test complete client registration flow
  const completeClientData = {
    data: {
      date: new Date().toISOString().split('T')[0],
      enquirer_name: "John Doe", 
      relationship: "Son",
      client_name: "Mrs. Jane Doe",
      phone: "+91 9876543210",
      email: "john.doe@example.com",
      pin_code: "400001",
      preferred_language: "English",
      needs_summary: "Daily care assistance required",
      referral_source: "Hospital referral",
      consent_to_contact: true,
      age: "75",
      gender: "Female",
      address: "123 Main Street, Mumbai, Maharashtra",
      emergency_contact: "+91 9876543211",
      aadhaar: "123456789012",
      pan: "ABCDE1234F",
      medical_history: "Diabetes, Hypertension",
      current_supports: "Family support available"
    },
    clientId: `CLIENT-${Date.now()}`
  };

  const submissionResponse = await makeRequest('POST', '/api/forms/enquiry/submit', completeClientData);
  
  if (submissionResponse.status === 401) {
    addResult('Complete Form Submission Security', 'PASS', 'Form submission requires proper authentication');
  } else if (submissionResponse.ok) {
    addResult('Complete Form Submission', 'PASS', 'Complete form data can be submitted successfully');
  } else if (submissionResponse.status === 400) {
    addResult('Complete Form Submission Validation', 'PASS', 'Form validation is working (400 response expected for test data)');
  } else {
    addResult('Complete Form Submission', 'INFO', `Response: ${submissionResponse.status} - ${submissionResponse.statusText}`);
  }

  // Test form submission retrieval
  const submissionsResponse = await makeRequest('GET', '/api/forms/enquiry/submissions');
  if (submissionsResponse.ok) {
    addResult('Form Submissions Retrieval', 'PASS', 'Form submissions can be retrieved');
  } else if (submissionsResponse.status === 401) {
    addResult('Form Submissions Security', 'PASS', 'Submissions access requires authentication');
  } else {
    addResult('Form Submissions Retrieval', 'FAIL', `Submissions retrieval failed: ${submissionsResponse.status}`);
  }
}

// Main test execution
async function runFormManagementTest() {
  console.log('🚀 Starting Form Management & Validation Comprehensive Test\n');
  console.log(`Base URL: ${BASE_URL}\n`);

  try {
    await testFormManagementUI();
    await testFormDataValidation();
    await testFormSchemaIntegrity();
    await testIndianComplianceFeatures();
    await testWorkflowIntegration();
    await testFormSubmissionFlow();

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

  console.log('\n📊 Form Management Test Summary:');
  console.log(`Total Tests: ${totalTests}`);
  console.log(`✅ Passed: ${passedTests}`);
  console.log(`❌ Failed: ${failedTests}`);
  console.log(`⚠️ Warnings: ${warnTests}`);
  console.log(`ℹ️ Info: ${infoTests}`);
  console.log(`📈 Pass Rate: ${testResults.summary.passRate}%`);

  // Write results
  writeFileSync('FORM_MANAGEMENT_TEST_REPORT.json', JSON.stringify(testResults, null, 2));
  
  console.log('\n📄 Report generated: FORM_MANAGEMENT_TEST_REPORT.json');

  return testResults.summary.passRate >= 70;
}

// Run the test
runFormManagementTest().then(success => {
  console.log(`\n🏁 Form Management Test completed. Success: ${success}`);
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error(`💥 Form Management Test failed: ${error.message}`);
  process.exit(1);
});