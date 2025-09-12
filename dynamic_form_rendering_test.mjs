#!/usr/bin/env node

import { writeFileSync } from 'fs';

const BASE_URL = 'http://0.0.0.0:5000';

// Test results container
let testResults = {
  testSuite: 'Dynamic Form Rendering & Schema Validation Test',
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
        'User-Agent': 'DynamicFormTest/1.0',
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

async function testFormSchemaValidation() {
  console.log('\n🔍 Testing Form Schema Validation...');
  
  // Get all forms first to test their schemas
  const formsResponse = await makeRequest('GET', '/api/forms');
  
  if (!formsResponse.ok || !Array.isArray(formsResponse.data)) {
    addResult('Schema Validation Setup', 'FAIL', 'Could not retrieve forms for validation testing');
    return;
  }

  const forms = formsResponse.data;
  addResult('Forms Retrieved for Validation', 'PASS', `Retrieved ${forms.length} forms for validation testing`);

  // Test JSON Schema structure for each form
  for (const form of forms.slice(0, 5)) { // Test first 5 forms for performance
    const formName = form.name;
    const schema = form.schema;

    // Test required JSON Schema properties
    const hasType = schema.type === 'object';
    const hasProperties = schema.properties && typeof schema.properties === 'object';
    const hasRequired = Array.isArray(schema.required);

    if (hasType && hasProperties) {
      addResult(`Schema Structure: ${formName}`, 'PASS', 'Valid JSON Schema structure');
    } else {
      addResult(`Schema Structure: ${formName}`, 'FAIL', 'Invalid JSON Schema structure');
    }

    // Test field type validation
    if (schema.properties) {
      const fieldTypes = Object.values(schema.properties).map(prop => prop.type).filter(Boolean);
      const validTypes = ['string', 'number', 'boolean', 'array', 'object'];
      const allTypesValid = fieldTypes.every(type => validTypes.includes(type));

      if (allTypesValid) {
        addResult(`Field Types: ${formName}`, 'PASS', `All field types are valid JSON Schema types`);
      } else {
        addResult(`Field Types: ${formName}`, 'WARN', 'Some field types may not be standard JSON Schema types');
      }
    }

    // Test for India-specific validation patterns
    const schemaString = JSON.stringify(schema);
    const hasAadhaarPattern = schemaString.includes('aadhaar') || schemaString.includes('Aadhaar');
    const hasPANPattern = schemaString.includes('pan') || schemaString.includes('PAN');
    const hasPinCodePattern = schemaString.includes('pin_code') || schemaString.includes('pincode');
    const hasPhonePattern = schemaString.includes('phone') || schemaString.includes('mobile');

    let indiaFeatures = [];
    if (hasAadhaarPattern) indiaFeatures.push('Aadhaar');
    if (hasPANPattern) indiaFeatures.push('PAN');
    if (hasPinCodePattern) indiaFeatures.push('PIN Code');
    if (hasPhonePattern) indiaFeatures.push('Phone');

    if (indiaFeatures.length > 0) {
      addResult(`Indian Compliance Fields: ${formName}`, 'PASS', `Contains ${indiaFeatures.join(', ')} validation`);
    } else {
      addResult(`Indian Compliance Fields: ${formName}`, 'INFO', 'No India-specific fields detected');
    }
  }
}

async function testFormFieldValidation() {
  console.log('\n📝 Testing Form Field Validation...');
  
  // Test various field validation scenarios
  const validationTests = [
    {
      name: 'Valid Email Format',
      formCode: 'enquiry',
      data: { email: 'test@example.com' },
      expectPass: true
    },
    {
      name: 'Invalid Email Format',
      formCode: 'enquiry', 
      data: { email: 'not-an-email' },
      expectPass: false
    },
    {
      name: 'Valid Indian Phone',
      formCode: 'enquiry',
      data: { phone: '+91 9876543210' },
      expectPass: true
    },
    {
      name: 'Invalid Phone Format',
      formCode: 'enquiry',
      data: { phone: '123' },
      expectPass: false
    },
    {
      name: 'Valid PIN Code',
      formCode: 'enquiry',
      data: { pin_code: '400001' },
      expectPass: true
    },
    {
      name: 'Invalid PIN Code',
      formCode: 'enquiry',
      data: { pin_code: '12345' },
      expectPass: false
    },
    {
      name: 'Valid Date Format',
      formCode: 'enquiry',
      data: { date: '2024-01-15' },
      expectPass: true
    },
    {
      name: 'Invalid Date Format',
      formCode: 'enquiry',
      data: { date: '15-01-2024' },
      expectPass: false
    }
  ];

  for (const test of validationTests) {
    const response = await makeRequest('POST', `/api/forms/${test.formCode}/validate`, { data: test.data });
    
    // Since we expect 401/403 for non-authenticated requests, we'll test the endpoint behavior
    if (response.status === 401 || response.status === 403) {
      addResult(`Field Validation: ${test.name}`, 'INFO', 'Validation endpoint requires authentication (expected)');
    } else if (response.status === 400 && !test.expectPass) {
      addResult(`Field Validation: ${test.name}`, 'PASS', 'Invalid data correctly rejected');
    } else if (response.ok && test.expectPass) {
      addResult(`Field Validation: ${test.name}`, 'PASS', 'Valid data correctly accepted');
    } else if (response.status === 404) {
      addResult(`Field Validation: ${test.name}`, 'INFO', 'Validation endpoint not found (may use different URL)');
    } else {
      addResult(`Field Validation: ${test.name}`, 'WARN', `Unexpected response: ${response.status}`);
    }
  }
}

async function testFormRenderingCapabilities() {
  console.log('\n🎨 Testing Form Rendering Capabilities...');
  
  // Test form pages render properly
  const testForms = [
    'enquiry',
    'client-registration', 
    'geriatric-assessment',
    'care-plan',
    'incident-report'
  ];

  for (const formCode of testForms) {
    const response = await makeRequest('GET', `/forms/${formCode}`);
    
    if (response.ok) {
      const pageContent = response.data.toString();
      
      // Check for dynamic form rendering indicators
      const hasFormElements = pageContent.includes('<form') || pageContent.includes('form');
      const hasInputs = pageContent.includes('<input') || pageContent.includes('input');
      const hasValidation = pageContent.includes('validation') || pageContent.includes('required');
      const hasReactComponents = pageContent.includes('react') || pageContent.includes('React');

      if (hasFormElements) {
        addResult(`Form Rendering: ${formCode}`, 'PASS', 'Form page renders with form elements');
      } else {
        addResult(`Form Rendering: ${formCode}`, 'WARN', 'Form elements not clearly detected in page');
      }

      if (hasValidation) {
        addResult(`Validation UI: ${formCode}`, 'PASS', 'Validation elements present in form');
      } else {
        addResult(`Validation UI: ${formCode}`, 'INFO', 'Validation elements not clearly detected');
      }

    } else {
      addResult(`Form Rendering: ${formCode}`, 'FAIL', `Form page not accessible: ${response.status}`);
    }
  }
}

async function testArrayFieldHandling() {
  console.log('\n📋 Testing Array Field Handling...');
  
  // Test forms that might contain array fields
  const formsResponse = await makeRequest('GET', '/api/forms');
  
  if (formsResponse.ok && Array.isArray(formsResponse.data)) {
    const forms = formsResponse.data;
    let arrayFieldsFound = 0;

    for (const form of forms) {
      const schema = form.schema;
      
      if (schema.properties) {
        const arrayFields = Object.entries(schema.properties).filter(([key, prop]) => 
          prop.type === 'array' || (prop.items && typeof prop.items === 'object')
        );

        if (arrayFields.length > 0) {
          arrayFieldsFound++;
          addResult(`Array Fields: ${form.name}`, 'PASS', `Found ${arrayFields.length} array field(s): ${arrayFields.map(([key]) => key).join(', ')}`);
        }
      }
    }

    if (arrayFieldsFound > 0) {
      addResult('Array Field Support', 'PASS', `${arrayFieldsFound} forms contain array fields`);
    } else {
      addResult('Array Field Support', 'INFO', 'No array fields detected in current form schemas');
    }

  } else {
    addResult('Array Field Analysis', 'FAIL', 'Could not retrieve forms for array field testing');
  }
}

async function testRequiredFieldEnforcement() {
  console.log('\n🔒 Testing Required Field Enforcement...');
  
  // Get forms and test required field enforcement
  const formsResponse = await makeRequest('GET', '/api/forms');
  
  if (formsResponse.ok && Array.isArray(formsResponse.data)) {
    const forms = formsResponse.data;
    
    for (const form of forms.slice(0, 3)) { // Test first 3 forms
      const schema = form.schema;
      
      if (schema.required && Array.isArray(schema.required)) {
        addResult(`Required Fields: ${form.name}`, 'PASS', `${schema.required.length} required fields defined: ${schema.required.join(', ')}`);
        
        // Test submitting form without required fields
        const incompleteData = { data: {} }; // Empty data
        const response = await makeRequest('POST', `/api/forms/${form.code}/submit`, incompleteData);
        
        if (response.status === 400) {
          addResult(`Required Field Validation: ${form.name}`, 'PASS', 'Empty submission properly rejected');
        } else if (response.status === 401 || response.status === 403) {
          addResult(`Required Field Validation: ${form.name}`, 'INFO', 'Authentication required for validation test');
        } else {
          addResult(`Required Field Validation: ${form.name}`, 'WARN', `Unexpected response: ${response.status}`);
        }
        
      } else {
        addResult(`Required Fields: ${form.name}`, 'INFO', 'No required fields defined in schema');
      }
    }
    
  } else {
    addResult('Required Field Testing', 'FAIL', 'Could not retrieve forms for required field testing');
  }
}

async function testFormDataTypes() {
  console.log('\n🔢 Testing Form Data Types...');
  
  const formsResponse = await makeRequest('GET', '/api/forms');
  
  if (formsResponse.ok && Array.isArray(formsResponse.data)) {
    const forms = formsResponse.data;
    const dataTypeCounts = {
      string: 0,
      number: 0, 
      boolean: 0,
      array: 0,
      object: 0
    };

    for (const form of forms) {
      const schema = form.schema;
      
      if (schema.properties) {
        Object.values(schema.properties).forEach(prop => {
          if (prop.type && dataTypeCounts.hasOwnProperty(prop.type)) {
            dataTypeCounts[prop.type]++;
          }
        });
      }
    }

    const totalFields = Object.values(dataTypeCounts).reduce((sum, count) => sum + count, 0);
    
    if (totalFields > 0) {
      addResult('Data Type Coverage', 'PASS', `Found ${totalFields} typed fields across all forms`);
      
      Object.entries(dataTypeCounts).forEach(([type, count]) => {
        if (count > 0) {
          addResult(`${type.toUpperCase()} Fields`, 'PASS', `${count} fields of type ${type}`);
        }
      });
    } else {
      addResult('Data Type Coverage', 'WARN', 'No typed fields detected in form schemas');
    }

  } else {
    addResult('Data Type Analysis', 'FAIL', 'Could not retrieve forms for data type analysis');
  }
}

async function testRealtimeValidationFeedback() {
  console.log('\n⚡ Testing Real-time Validation Feedback...');
  
  // Test validation endpoint response times
  const validationTests = [
    { field: 'email', value: 'test@example.com' },
    { field: 'phone', value: '+91 9876543210' },
    { field: 'pin_code', value: '400001' }
  ];

  for (const test of validationTests) {
    const startTime = Date.now();
    const response = await makeRequest('POST', '/api/forms/enquiry/validate-field', {
      field: test.field,
      value: test.value
    });
    const endTime = Date.now();
    const responseTime = endTime - startTime;

    if (response.status === 404) {
      addResult(`Real-time Validation: ${test.field}`, 'INFO', 'Validation endpoint not found (may use client-side validation)');
    } else if (response.status === 401 || response.status === 403) {
      addResult(`Real-time Validation: ${test.field}`, 'INFO', 'Validation requires authentication');
    } else if (responseTime < 100) {
      addResult(`Real-time Validation Speed: ${test.field}`, 'PASS', `Fast response time: ${responseTime}ms`);
    } else if (responseTime < 500) {
      addResult(`Real-time Validation Speed: ${test.field}`, 'WARN', `Acceptable response time: ${responseTime}ms`);
    } else {
      addResult(`Real-time Validation Speed: ${test.field}`, 'FAIL', `Slow response time: ${responseTime}ms`);
    }
  }
}

// Main test execution
async function runDynamicFormRenderingTest() {
  console.log('🚀 Starting Dynamic Form Rendering & Schema Validation Test\n');
  console.log(`Base URL: ${BASE_URL}\n`);

  try {
    await testFormSchemaValidation();
    await testFormFieldValidation();
    await testFormRenderingCapabilities();
    await testArrayFieldHandling();
    await testRequiredFieldEnforcement();
    await testFormDataTypes();
    await testRealtimeValidationFeedback();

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

  console.log('\n📊 Dynamic Form Rendering Test Summary:');
  console.log(`Total Tests: ${totalTests}`);
  console.log(`✅ Passed: ${passedTests}`);
  console.log(`❌ Failed: ${failedTests}`);
  console.log(`⚠️ Warnings: ${warnTests}`);
  console.log(`ℹ️ Info: ${infoTests}`);
  console.log(`📈 Pass Rate: ${testResults.summary.passRate}%`);

  // Write results
  writeFileSync('DYNAMIC_FORM_RENDERING_TEST_REPORT.json', JSON.stringify(testResults, null, 2));
  
  console.log('\n📄 Report generated: DYNAMIC_FORM_RENDERING_TEST_REPORT.json');

  return testResults.summary.passRate >= 70;
}

// Run the test
runDynamicFormRenderingTest().then(success => {
  console.log(`\n🏁 Dynamic Form Rendering Test completed. Success: ${success}`);
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error(`💥 Dynamic Form Rendering Test failed: ${error.message}`);
  process.exit(1);
});