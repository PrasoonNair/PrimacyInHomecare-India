#!/usr/bin/env node

// Test script to verify CSRF/authentication fixes and validation flow

console.log('🔧 Testing Form Validation Authentication Fix...\n');

// Test 1: Check if demo authentication works
async function testDemoAuthentication() {
  try {
    console.log('1. Testing demo authentication...');
    
    const response = await fetch('http://localhost:5000/api/auth/me', {
      headers: {
        'X-Demo-Role': 'district-manager'
      }
    });
    
    if (response.ok) {
      const user = await response.json();
      console.log('✅ Demo authentication working:', user.role.code);
      return true;
    } else {
      console.log('❌ Demo authentication failed:', response.status);
      return false;
    }
  } catch (error) {
    console.log('❌ Authentication test error:', error.message);
    return false;
  }
}

// Test 2: Check if CSRF token generation works
async function testCSRFTokenGeneration() {
  try {
    console.log('2. Testing CSRF token generation...');
    
    const response = await fetch('http://localhost:5000/api/auth/csrf-token', {
      headers: {
        'X-Demo-Role': 'district-manager'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      if (data.csrfToken) {
        console.log('✅ CSRF token generated successfully');
        return data.csrfToken;
      }
    } else {
      console.log('❌ CSRF token generation failed:', response.status);
    }
    return null;
  } catch (error) {
    console.log('❌ CSRF token test error:', error.message);
    return null;
  }
}

// Test 3: Test form validation with proper authentication
async function testFormValidation(csrfToken) {
  try {
    console.log('3. Testing form validation with authentication...');
    
    // Test staff creation validation
    const staffData = {
      fullName: '', // Missing required field
      email: 'invalid-email', // Invalid email format
      phone: '123', // Invalid phone format
      // Missing other required fields
    };
    
    const response = await fetch('http://localhost:5000/api/staff', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Demo-Role': 'district-manager',
        'x-csrf-token': csrfToken
      },
      body: JSON.stringify(staffData)
    });
    
    console.log('Response status:', response.status);
    
    if (response.status === 403) {
      console.log('❌ Still getting CSRF errors (403)');
      const error = await response.json();
      console.log('Error:', error);
      return false;
    } else if (response.status === 400 || response.status === 422) {
      console.log('✅ Proper validation error returned:', response.status);
      const error = await response.json();
      console.log('Validation error (expected):', error.error || error.message);
      return true;
    } else {
      console.log('❓ Unexpected status:', response.status);
      const text = await response.text();
      console.log('Response:', text);
      return false;
    }
  } catch (error) {
    console.log('❌ Form validation test error:', error.message);
    return false;
  }
}

// Main test execution
async function runTests() {
  console.log('Starting validation fix tests...\n');
  
  const authWorking = await testDemoAuthentication();
  if (!authWorking) {
    console.log('\n❌ Authentication not working, cannot proceed with other tests');
    return;
  }
  
  const csrfToken = await testCSRFTokenGeneration();
  if (!csrfToken) {
    console.log('\n❌ CSRF token generation not working, cannot test validation');
    return;
  }
  
  const validationWorking = await testFormValidation(csrfToken);
  
  console.log('\n' + '='.repeat(50));
  console.log('TEST RESULTS SUMMARY:');
  console.log('='.repeat(50));
  console.log(`Demo Authentication: ${authWorking ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`CSRF Token Generation: ${csrfToken ? '✅ PASS' : '❌ FAIL'}`);
  console.log(`Form Validation Flow: ${validationWorking ? '✅ PASS' : '❌ FAIL'}`);
  
  if (authWorking && csrfToken && validationWorking) {
    console.log('\n🎉 ALL TESTS PASSED - Validation fixes working!');
  } else {
    console.log('\n⚠️  Some tests failed - more fixes needed');
  }
}

// Add timeout for tests
setTimeout(() => {
  console.log('\n⏰ Test timeout reached');
  process.exit(1);
}, 30000);

runTests().catch(console.error);