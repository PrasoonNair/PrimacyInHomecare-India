#!/usr/bin/env node

/**
 * Comprehensive Widget System Test Suite
 * Tests all aspects of the customizable dashboard widget functionality
 */

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';
let sessionCookie = '';

// Test configuration
const testConfig = {
  username: 'gm_admin',
  password: 'PIC_GM_2025!',
  userId: 'gm_admin'
};

// Helper function to make authenticated requests
async function makeRequest(method, url, data = null, headers = {}) {
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Cookie': sessionCookie,
      ...headers
    }
  };

  if (data) {
    config.body = JSON.stringify(data);
  }

  const response = await fetch(`${BASE_URL}${url}`, config);
  return {
    status: response.status,
    data: response.status !== 204 ? await response.json() : null,
    headers: response.headers
  };
}

// Test Suite Functions
async function testAuthentication() {
  console.log('\n🔐 Testing Authentication...');
  
  try {
    const response = await makeRequest('POST', '/api/auth/manual-login', {
      username: testConfig.username,
      password: testConfig.password
    });

    if (response.status === 200) {
      // Extract session cookie from response headers
      const setCookie = response.headers.get('set-cookie');
      if (setCookie) {
        sessionCookie = setCookie.split(';')[0];
        console.log('✅ Authentication successful');
        return true;
      }
    }
    
    console.log('❌ Authentication failed:', response.status);
    return false;
  } catch (error) {
    console.log('❌ Authentication error:', error.message);
    return false;
  }
}

async function testWidgetDataEndpoints() {
  console.log('\n📊 Testing Widget Data Endpoints...');
  
  const endpoints = [
    '/api/widgets/stats',
    '/api/widgets/activities', 
    '/api/widgets/tasks',
    '/api/widgets/notifications',
    '/api/widgets/calendar',
    '/api/widgets/chart'
  ];

  let allPassed = true;

  for (const endpoint of endpoints) {
    try {
      const response = await makeRequest('GET', endpoint);
      if (response.status === 200 && response.data) {
        console.log(`✅ ${endpoint} - Data received`);
      } else {
        console.log(`❌ ${endpoint} - Failed (${response.status})`);
        allPassed = false;
      }
    } catch (error) {
      console.log(`❌ ${endpoint} - Error: ${error.message}`);
      allPassed = false;
    }
  }

  return allPassed;
}

async function testWidgetConfiguration() {
  console.log('\n⚙️ Testing Widget Configuration...');
  
  // Test 1: Get initial widget configuration
  console.log('Testing: Get widget configuration');
  try {
    const getResponse = await makeRequest('GET', `/api/widgets/${testConfig.userId}`);
    if (getResponse.status === 200) {
      console.log('✅ Get widget configuration successful');
    } else {
      console.log(`❌ Get widget configuration failed (${getResponse.status})`);
      return false;
    }
  } catch (error) {
    console.log('❌ Get widget configuration error:', error.message);
    return false;
  }

  // Test 2: Save widget configuration
  console.log('Testing: Save widget configuration');
  const testWidgets = [
    {
      id: 'widget-test-1',
      type: 'stats',
      title: 'Test Statistics',
      position: 0,
      size: 'small',
      visible: true
    },
    {
      id: 'widget-test-2', 
      type: 'chart',
      title: 'Test Chart',
      position: 1,
      size: 'medium',
      visible: true
    },
    {
      id: 'widget-test-3',
      type: 'activities',
      title: 'Test Activities',
      position: 2,
      size: 'medium',
      visible: true
    }
  ];

  try {
    const saveResponse = await makeRequest('POST', `/api/widgets/${testConfig.userId}`, {
      widgets: testWidgets
    });
    
    if (saveResponse.status === 200) {
      console.log('✅ Save widget configuration successful');
    } else {
      console.log(`❌ Save widget configuration failed (${saveResponse.status})`);
      return false;
    }
  } catch (error) {
    console.log('❌ Save widget configuration error:', error.message);
    return false;
  }

  // Test 3: Verify saved configuration
  console.log('Testing: Verify saved widget configuration');
  try {
    const verifyResponse = await makeRequest('GET', `/api/widgets/${testConfig.userId}`);
    if (verifyResponse.status === 200 && verifyResponse.data.widgets) {
      const savedWidgets = verifyResponse.data.widgets;
      if (savedWidgets.length === testWidgets.length) {
        console.log('✅ Widget configuration saved and retrieved correctly');
        return true;
      } else {
        console.log(`❌ Widget count mismatch. Expected: ${testWidgets.length}, Got: ${savedWidgets.length}`);
        return false;
      }
    } else {
      console.log(`❌ Verify widget configuration failed (${verifyResponse.status})`);
      return false;
    }
  } catch (error) {
    console.log('❌ Verify widget configuration error:', error.message);
    return false;
  }
}

async function testDragAndDropFunctionality() {
  console.log('\n🖱️ Testing Drag and Drop Functionality...');
  
  // Simulate drag and drop by reordering widgets
  const reorderedWidgets = [
    {
      id: 'widget-test-2', 
      type: 'chart',
      title: 'Test Chart',
      position: 0, // Moved to first position
      size: 'medium',
      visible: true
    },
    {
      id: 'widget-test-1',
      type: 'stats',
      title: 'Test Statistics',
      position: 1, // Moved to second position
      size: 'small',
      visible: true
    },
    {
      id: 'widget-test-3',
      type: 'activities',
      title: 'Test Activities',
      position: 2,
      size: 'medium',
      visible: true
    }
  ];

  try {
    const reorderResponse = await makeRequest('POST', `/api/widgets/${testConfig.userId}`, {
      widgets: reorderedWidgets
    });
    
    if (reorderResponse.status === 200) {
      console.log('✅ Widget reordering successful');
      return true;
    } else {
      console.log(`❌ Widget reordering failed (${reorderResponse.status})`);
      return false;
    }
  } catch (error) {
    console.log('❌ Widget reordering error:', error.message);
    return false;
  }
}

async function testWidgetSizeChanges() {
  console.log('\n📏 Testing Widget Size Changes...');
  
  const resizedWidgets = [
    {
      id: 'widget-test-1',
      type: 'stats',
      title: 'Test Statistics',
      position: 0,
      size: 'large', // Changed from small to large
      visible: true
    },
    {
      id: 'widget-test-2', 
      type: 'chart',
      title: 'Test Chart',
      position: 1,
      size: 'full', // Changed from medium to full
      visible: true
    }
  ];

  try {
    const resizeResponse = await makeRequest('POST', `/api/widgets/${testConfig.userId}`, {
      widgets: resizedWidgets
    });
    
    if (resizeResponse.status === 200) {
      console.log('✅ Widget resizing successful');
      return true;
    } else {
      console.log(`❌ Widget resizing failed (${resizeResponse.status})`);
      return false;
    }
  } catch (error) {
    console.log('❌ Widget resizing error:', error.message);
    return false;
  }
}

async function testPersistence() {
  console.log('\n💾 Testing Widget Persistence...');
  
  // Save a specific configuration
  const persistenceTestWidgets = [
    {
      id: 'persist-widget-1',
      type: 'notifications',
      title: 'Persistent Notifications',
      position: 0,
      size: 'small',
      visible: true
    },
    {
      id: 'persist-widget-2',
      type: 'calendar',
      title: 'Persistent Calendar',
      position: 1,
      size: 'medium',
      visible: true
    }
  ];

  try {
    // Save configuration
    await makeRequest('POST', `/api/widgets/${testConfig.userId}`, {
      widgets: persistenceTestWidgets
    });

    // Wait a moment to simulate persistence
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Retrieve configuration
    const retrieveResponse = await makeRequest('GET', `/api/widgets/${testConfig.userId}`);
    
    if (retrieveResponse.status === 200 && retrieveResponse.data.widgets) {
      const retrievedWidgets = retrieveResponse.data.widgets;
      if (retrievedWidgets.length === persistenceTestWidgets.length) {
        console.log('✅ Widget persistence successful');
        return true;
      } else {
        console.log('❌ Widget persistence failed - count mismatch');
        return false;
      }
    } else {
      console.log(`❌ Widget persistence failed (${retrieveResponse.status})`);
      return false;
    }
  } catch (error) {
    console.log('❌ Widget persistence error:', error.message);
    return false;
  }
}

async function runFullTest() {
  console.log('🧪 Starting Comprehensive Widget System Test Suite');
  console.log('='.repeat(60));

  const results = {
    authentication: false,
    dataEndpoints: false,
    configuration: false,
    dragAndDrop: false,
    sizeChanges: false,
    persistence: false
  };

  // Run all tests
  results.authentication = await testAuthentication();
  
  if (results.authentication) {
    results.dataEndpoints = await testWidgetDataEndpoints();
    results.configuration = await testWidgetConfiguration();
    results.dragAndDrop = await testDragAndDropFunctionality();
    results.sizeChanges = await testWidgetSizeChanges();
    results.persistence = await testPersistence();
  } else {
    console.log('\n❌ Skipping other tests due to authentication failure');
  }

  // Print summary
  console.log('\n📋 Test Results Summary');
  console.log('='.repeat(60));
  
  Object.entries(results).forEach(([test, passed]) => {
    const status = passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} - ${test.charAt(0).toUpperCase() + test.slice(1).replace(/([A-Z])/g, ' $1')}`);
  });

  const passedTests = Object.values(results).filter(result => result).length;
  const totalTests = Object.keys(results).length;

  console.log('\n🎯 Overall Results');
  console.log('='.repeat(60));
  console.log(`Tests Passed: ${passedTests}/${totalTests}`);
  console.log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

  if (passedTests === totalTests) {
    console.log('\n🎉 All widget system tests passed! The system is fully functional.');
  } else {
    console.log('\n⚠️  Some tests failed. Please check the issues above.');
  }

  return passedTests === totalTests;
}

// Run the test suite
runFullTest().catch(console.error);