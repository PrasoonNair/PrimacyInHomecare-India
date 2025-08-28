#!/usr/bin/env node

// Comprehensive Shift Calendar System Test
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';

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
  }
};

async function login(userInfo) {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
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
    return { success: false, error: error.message };
  }
}

async function testPageAccess(role, cookies) {
  const pages = {
    administrator: '/admin-shifts',
    care_team_member: '/care-team-shifts', 
    client: '/client-shifts'
  };

  try {
    const response = await fetch(`${BASE_URL}${pages[role]}`, {
      headers: { 'Cookie': cookies }
    });
    return { status: response.status, accessible: response.status === 200 };
  } catch (error) {
    return { status: 500, accessible: false, error: error.message };
  }
}

async function testAPI(endpoint, cookies) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      headers: { 'Cookie': cookies }
    });
    
    const isJson = response.headers.get('content-type')?.includes('json');
    let data = null;
    
    if (isJson) {
      data = await response.json();
    }

    return {
      endpoint,
      status: response.status,
      isJson,
      success: response.status === 200 && isJson,
      dataLength: Array.isArray(data) ? data.length : data ? Object.keys(data).length : 0
    };
  } catch (error) {
    return { endpoint, status: 500, success: false, error: error.message };
  }
}

async function runTests() {
  console.log('🚀 Testing Shift Calendar System');
  console.log('=' .repeat(50));

  let totalTests = 0, passedTests = 0;

  for (const [role, userInfo] of Object.entries(testUsers)) {
    console.log(`\n📋 Testing ${role}: ${userInfo.username}`);
    
    // Test login
    const loginResult = await login(userInfo);
    totalTests++;
    
    if (loginResult.success) {
      console.log(`  ✅ Login successful`);
      passedTests++;
      
      // Test page access
      const pageResult = await testPageAccess(role, loginResult.cookies);
      totalTests++;
      
      if (pageResult.accessible) {
        console.log(`  ✅ Shift calendar page accessible`);
        passedTests++;
      } else {
        console.log(`  ❌ Page not accessible (${pageResult.status})`);
      }
      
      // Test key APIs
      const apiTests = {
        administrator: [
          '/api/shifts?month=8&year=2025',
          '/api/districts', 
          '/api/clients'
        ],
        care_team_member: [
          `/api/shifts/today?caregiverId=${loginResult.user?.id}`,
          '/api/shifts?month=8&year=2025'
        ],
        client: [
          `/api/shifts/today?clientId=${loginResult.user?.id}`,
          '/api/shifts?month=8&year=2025'
        ]
      };
      
      console.log(`  📊 Testing APIs...`);
      for (const endpoint of apiTests[role] || []) {
        const apiResult = await testAPI(endpoint, loginResult.cookies);
        totalTests++;
        
        if (apiResult.success) {
          console.log(`    ✅ ${endpoint} (${apiResult.dataLength} items)`);
          passedTests++;
        } else {
          console.log(`    ❌ ${endpoint} (${apiResult.status})`);
        }
      }
      
    } else {
      console.log(`  ❌ Login failed: ${loginResult.error}`);
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log('📊 SUMMARY');
  console.log(`Total Tests: ${totalTests}`);
  console.log(`Passed: ${passedTests} ✅`);
  console.log(`Failed: ${totalTests - passedTests} ❌`);
  console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
  
  return { totalTests, passedTests, successRate: (passedTests / totalTests) * 100 };
}

runTests().catch(console.error);
