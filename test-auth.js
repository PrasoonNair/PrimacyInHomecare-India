// Test script for multi-authentication system
const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000';

async function testPasswordLogin() {
  console.log('🧪 Testing Password-Based Authentication...');
  
  // Test with admin credentials
  const response = await fetch(`${BASE_URL}/api/auth/password-login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      username: 'gm_admin',
      password: 'MCT_GM_2025!'
    })
  });
  
  if (response.ok) {
    const data = await response.json();
    console.log('✅ Password login successful:', data);
    return data;
  } else {
    const error = await response.json();
    console.log('❌ Password login failed:', error);
    return null;
  }
}

async function testGetCredentials() {
  console.log('🧪 Testing Get All Credentials...');
  
  const response = await fetch(`${BASE_URL}/api/auth/credentials`);
  
  if (response.ok) {
    const data = await response.json();
    console.log('✅ Retrieved credentials:', data.length, 'total');
    console.log('Sample credentials:');
    data.slice(0, 3).forEach(cred => {
      console.log(`  ${cred.username} (${cred.role}) - ${cred.fullName}`);
    });
    return data;
  } else {
    const error = await response.json();
    console.log('❌ Get credentials failed:', error);
    return null;
  }
}

async function runTests() {
  console.log('🚀 Starting MyCareTeam Authentication Tests\n');
  
  try {
    await testPasswordLogin();
    console.log('');
    
    await testGetCredentials();
    console.log('');
    
    console.log('✅ All authentication tests completed');
  } catch (error) {
    console.error('❌ Test suite failed:', error);
  }
}

runTests();