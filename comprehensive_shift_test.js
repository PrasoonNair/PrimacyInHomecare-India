#!/usr/bin/env node

// Comprehensive Shift Calendar System Test
// Tests all roles and functionality for the shift calendar system

const fetch = require('node-fetch');

const BASE_URL = 'http://localhost:5000';

// Test users for each role
const testUsers = {
  administrator: {
    username: 'admin_mumbai',
    password: 'PIC_Admin_Mumbai_2025!',
    role: 'administrator'
  },
  care_team_member: {
    username: 'care_mumbai_01',
    password: 'PIC_Care_Mumbai_01_2025!',
    role: 'care_team_member'
  },
  client: {
    username: 'client_demo_01',
    password: 'PIC_Client_Demo_01_2025!',
    role: 'client'
  },
  family_member: {
    username: 'family_demo_01',
    password: 'PIC_Family_Demo_01_2025!',
    role: 'family_member'
  }
};

async function login(userInfo) {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userInfo),
    });

    const result = await response.json();
    const cookies = response.headers.raw()['set-cookie'];
    
    return {
      success: result.success,
      user: result.user,
      cookies: cookies ? cookies.join('; ') : null
    };
  } catch (error) {
    console.error(`Login failed for ${userInfo.username}:`, error.message);
    return { success: false };
  }
}

async function testShiftCalendarAccess(role, cookies) {
  const endpoints = {
    administrator: '/admin-shifts',
    care_team_member: '/care-team-shifts',
    client: '/client-shifts',
    family_member: '/family-shifts'
  };

  try {
    const response = await fetch(`${BASE_URL}${endpoints[role]}`, {
      headers: {
        'Cookie': cookies
      }
    });

    return {
      status: response.status,
      accessible: response.status === 200,
      contentType: response.headers.get('content-type')
    };
  } catch (error) {
    return {
      status: 500,
      accessible: false,
      error: error.message
    };
  }
}

async function testShiftAPIData(role, cookies, userId) {
  const apiTests = {
    administrator: [
      '/api/shifts?month=8&year=2025',
      '/api/districts',
      '/api/caregivers?available=true'
    ],
    care_team_member: [
      `/api/shifts/today?caregiverId=${userId}`,
      `/api/shifts/active?caregiverId=${userId}`,
      `/api/shifts/stats/weekly?caregiverId=${userId}`
    ],
    client: [
      `/api/shifts/today?clientId=${userId}`,
      `/api/visits/upcoming?clientId=${userId}`
    ],
    family_member: [
      `/api/family/shifts?familyMemberId=${userId}`,
      `/api/family/notifications?familyMemberId=${userId}`
    ]
  };

  const results = [];
  const endpoints = apiTests[role] || [];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
          'Cookie': cookies
        }
      });

      const isJson = response.headers.get('content-type')?.includes('application/json');
      let data = null;
      
      if (isJson) {
        data = await response.json();
      }

      results.push({
        endpoint,
        status: response.status,
        isJson,
        dataType: Array.isArray(data) ? 'array' : typeof data,
        dataLength: Array.isArray(data) ? data.length : data ? Object.keys(data).length : 0,
        success: response.status === 200 && isJson
      });
    } catch (error) {
      results.push({
        endpoint,
        status: 500,
        error: error.message,
        success: false
      });
    }
  }

  return results;
}

async function testShiftOperations(role, cookies, userId) {
  const operations = [];

  if (role === 'care_team_member') {
    // Test check-in operation
    try {
      const response = await fetch(`${BASE_URL}/api/shifts/shift-001/checkin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': cookies
        },
        body: JSON.stringify({
          location: '19.0760,72.8777',
          timestamp: new Date().toISOString()
        })
      });

      operations.push({
        operation: 'check-in',
        status: response.status,
        success: response.status < 400
      });
    } catch (error) {
      operations.push({
        operation: 'check-in',
        error: error.message,
        success: false
      });
    }
  }

  if (role === 'administrator') {
    // Test shift creation
    try {
      const response = await fetch(`${BASE_URL}/api/shifts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': cookies
        },
        body: JSON.stringify({
          clientId: '863a5c70-d122-4eb2-84fb-1db59ec5d93a',
          caregiverId: '074f354b-1786-4930-95f0-12fecd801d19',
          shiftType: 'morning',
          startTime: '09:00',
          endTime: '13:00',
          date: '2025-08-29',
          location: 'Test Location',
          specialInstructions: 'Test shift creation',
          estimatedHours: 4
        })
      });

      operations.push({
        operation: 'create-shift',
        status: response.status,
        success: response.status < 400
      });
    } catch (error) {
      operations.push({
        operation: 'create-shift',
        error: error.message,
        success: false
      });
    }
  }

  return operations;
}

async function runComprehensiveTest() {
  console.log('🚀 Starting Comprehensive Shift Calendar System Test');
  console.log('=' .repeat(60));

  const results = {
    authentication: {},
    pageAccess: {},
    apiData: {},
    operations: {},
    summary: {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0
    }
  };

  // Test authentication for each role
  console.log('\n📋 Testing Authentication...');
  for (const [role, userInfo] of Object.entries(testUsers)) {
    console.log(`  Testing ${role}: ${userInfo.username}`);
    
    const loginResult = await login(userInfo);
    results.authentication[role] = loginResult;
    
    if (loginResult.success) {
      console.log(`    ✅ Login successful`);
      results.summary.passedTests++;
    } else {
      console.log(`    ❌ Login failed`);
      results.summary.failedTests++;
    }
    results.summary.totalTests++;

    // Test page access
    if (loginResult.success) {
      console.log(`  Testing page access for ${role}...`);
      const pageAccess = await testShiftCalendarAccess(role, loginResult.cookies);
      results.pageAccess[role] = pageAccess;
      
      if (pageAccess.accessible) {
        console.log(`    ✅ Shift calendar page accessible`);
        results.summary.passedTests++;
      } else {
        console.log(`    ❌ Shift calendar page not accessible (${pageAccess.status})`);
        results.summary.failedTests++;
      }
      results.summary.totalTests++;

      // Test API data
      console.log(`  Testing API endpoints for ${role}...`);
      const apiResults = await testShiftAPIData(role, loginResult.cookies, loginResult.user?.id);
      results.apiData[role] = apiResults;
      
      const successfulApis = apiResults.filter(api => api.success).length;
      console.log(`    📊 API Tests: ${successfulApis}/${apiResults.length} successful`);
      
      results.summary.passedTests += successfulApis;
      results.summary.failedTests += (apiResults.length - successfulApis);
      results.summary.totalTests += apiResults.length;

      // Test operations
      console.log(`  Testing operations for ${role}...`);
      const operationResults = await testShiftOperations(role, loginResult.cookies, loginResult.user?.id);
      results.operations[role] = operationResults;
      
      const successfulOps = operationResults.filter(op => op.success).length;
      if (operationResults.length > 0) {
        console.log(`    ⚙️  Operations: ${successfulOps}/${operationResults.length} successful`);
        results.summary.passedTests += successfulOps;
        results.summary.failedTests += (operationResults.length - successfulOps);
        results.summary.totalTests += operationResults.length;
      }
    }
  }

  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`Total Tests: ${results.summary.totalTests}`);
  console.log(`Passed: ${results.summary.passedTests} ✅`);
  console.log(`Failed: ${results.summary.failedTests} ❌`);
  console.log(`Success Rate: ${((results.summary.passedTests / results.summary.totalTests) * 100).toFixed(1)}%`);

  // Print detailed failure analysis
  console.log('\n🔍 DETAILED ANALYSIS');
  console.log('-'.repeat(40));

  for (const [role, authResult] of Object.entries(results.authentication)) {
    console.log(`\n${role.toUpperCase()}:`);
    console.log(`  Authentication: ${authResult.success ? '✅' : '❌'}`);
    
    if (results.pageAccess[role]) {
      console.log(`  Page Access: ${results.pageAccess[role].accessible ? '✅' : '❌'}`);
    }
    
    if (results.apiData[role]) {
      const apiSuccess = results.apiData[role].filter(api => api.success).length;
      const apiTotal = results.apiData[role].length;
      console.log(`  API Endpoints: ${apiSuccess}/${apiTotal} ✅`);
      
      // Show failed APIs
      const failedApis = results.apiData[role].filter(api => !api.success);
      if (failedApis.length > 0) {
        failedApis.forEach(api => {
          console.log(`    ❌ ${api.endpoint} (${api.status})`);
        });
      }
    }
    
    if (results.operations[role] && results.operations[role].length > 0) {
      const opsSuccess = results.operations[role].filter(op => op.success).length;
      const opsTotal = results.operations[role].length;
      console.log(`  Operations: ${opsSuccess}/${opsTotal} ✅`);
    }
  }

  return results;
}

// Run the test
runComprehensiveTest().catch(console.error);
