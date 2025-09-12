#!/usr/bin/env node

/**
 * Advanced Cookie Authentication Test
 * Focuses on testing HTTP-only cookie handling and session management
 */

import fs from 'fs';

const BASE_URL = 'http://localhost:5000';

// Custom cookie jar to handle HTTP-only cookies properly
class CookieJar {
  constructor() {
    this.cookies = new Map();
  }

  addFromResponse(response) {
    const setCookieHeader = response.headers.get('set-cookie');
    if (setCookieHeader) {
      const cookies = Array.isArray(setCookieHeader) ? setCookieHeader : [setCookieHeader];
      cookies.forEach(cookie => {
        const [nameValue] = cookie.split(';');
        const [name, value] = nameValue.split('=');
        if (name && value) {
          this.cookies.set(name.trim(), value.trim());
          console.log(`🍪 Cookie set: ${name.trim()}=${value.trim()}`);
        }
      });
    }
  }

  getCookieHeader() {
    const cookieStrings = [];
    for (const [name, value] of this.cookies) {
      cookieStrings.push(`${name}=${value}`);
    }
    return cookieStrings.join('; ');
  }

  clear() {
    this.cookies.clear();
  }

  has(name) {
    return this.cookies.has(name);
  }
}

async function makeRequest(method, endpoint, data = null, cookieJar = null, extraHeaders = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    'User-Agent': 'Advanced-Auth-Test/1.0',
    ...extraHeaders
  };

  if (cookieJar && cookieJar.cookies.size > 0) {
    headers['Cookie'] = cookieJar.getCookieHeader();
  }

  const requestOptions = {
    method,
    headers,
    credentials: 'include'
  };

  if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
    requestOptions.body = JSON.stringify(data);
  }

  console.log(`🌐 ${method} ${endpoint} - Headers: ${JSON.stringify(headers, null, 2)}`);
  
  const response = await fetch(url, requestOptions);
  const responseText = await response.text();
  
  // Store cookies from response
  if (cookieJar) {
    cookieJar.addFromResponse(response);
  }
  
  let responseData;
  try {
    responseData = JSON.parse(responseText);
  } catch {
    responseData = responseText;
  }

  console.log(`📡 Response ${response.status}: ${JSON.stringify(responseData, null, 2)}`);
  
  return {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
    data: responseData
  };
}

async function testAdvancedAuthentication() {
  console.log('🧪 Advanced Cookie Authentication Test');
  console.log('=' .repeat(50));

  const cookieJar = new CookieJar();
  
  // Test 1: Login with cookie tracking
  console.log('\n🔑 Test 1: Login with district-manager role');
  const loginResponse = await makeRequest('POST', '/api/auth/login', {
    username: 'district-manager@demo.com',
    password: 'demo-password',
    role: 'district-manager'
  }, cookieJar);

  if (loginResponse.status !== 200) {
    console.log('❌ Login failed, aborting tests');
    return;
  }

  console.log('✅ Login successful');
  console.log(`🍪 Cookies collected: ${cookieJar.cookies.size}`);
  console.log(`📝 User: ${loginResponse.data.user?.fullName}`);
  console.log(`🔒 CSRF Token: ${loginResponse.data.csrfToken ? 'Present' : 'Missing'}`);

  // Test 2: Test protected route with cookies
  console.log('\n🛡️ Test 2: Access protected route with cookies');
  const protectedResponse = await makeRequest('GET', '/api/dashboard/metrics', null, cookieJar);
  
  if (protectedResponse.status === 200) {
    console.log('✅ Protected route access successful');
  } else {
    console.log(`❌ Protected route failed: ${protectedResponse.status} - ${protectedResponse.data.error}`);
  }

  // Test 3: Test another protected endpoint
  console.log('\n🔍 Test 3: Access /api/clients with cookies');
  const clientsResponse = await makeRequest('GET', '/api/clients', null, cookieJar);
  
  if (clientsResponse.status === 200) {
    console.log('✅ Clients endpoint access successful');
  } else {
    console.log(`❌ Clients endpoint failed: ${clientsResponse.status} - ${clientsResponse.data.error}`);
  }

  // Test 4: Test /api/auth/me to check session
  console.log('\n👤 Test 4: Check current user session');
  const meResponse = await makeRequest('GET', '/api/auth/me', null, cookieJar);
  
  if (meResponse.status === 200) {
    console.log('✅ Session check successful');
    console.log(`👤 Current user: ${meResponse.data.fullName}`);
  } else {
    console.log(`❌ Session check failed: ${meResponse.status} - ${meResponse.data.error}`);
  }

  // Test 5: Test with CSRF token
  if (loginResponse.data.csrfToken) {
    console.log('\n🛡️ Test 5: Test CSRF protected endpoint');
    const csrfResponse = await makeRequest('POST', '/api/auth/switch-role', {
      roleCode: 'branch-manager'
    }, cookieJar, {
      'X-CSRF-Token': loginResponse.data.csrfToken
    });
    
    if (csrfResponse.status === 200) {
      console.log('✅ CSRF protected request successful');
    } else {
      console.log(`❌ CSRF protected request failed: ${csrfResponse.status} - ${csrfResponse.data.error}`);
    }
  }

  // Test 6: Test without cookies
  console.log('\n🚫 Test 6: Access protected route without cookies');
  const noCookieResponse = await makeRequest('GET', '/api/dashboard/metrics', null, null);
  
  if (noCookieResponse.status === 401) {
    console.log('✅ Correctly rejected request without cookies');
  } else {
    console.log(`❌ Unexpected response without cookies: ${noCookieResponse.status}`);
  }

  // Test 7: Clear cookies and test
  console.log('\n🧹 Test 7: Clear cookies and test access');
  cookieJar.clear();
  const clearedCookieResponse = await makeRequest('GET', '/api/dashboard/metrics', null, cookieJar);
  
  if (clearedCookieResponse.status === 401) {
    console.log('✅ Correctly rejected request with cleared cookies');
  } else {
    console.log(`❌ Unexpected response with cleared cookies: ${clearedCookieResponse.status}`);
  }

  console.log('\n' + '=' .repeat(50));
  console.log('🏁 Advanced Cookie Authentication Test Complete');
}

// Run the test
if (import.meta.url === `file://${process.argv[1]}`) {
  testAdvancedAuthentication()
    .then(() => {
      console.log('\n✅ Advanced authentication testing completed.');
    })
    .catch((error) => {
      console.error('\n💥 Fatal error during testing:', error);
    });
}