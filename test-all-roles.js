const fetch = require('node-fetch');
const cookieJar = {};

const BASE_URL = 'http://localhost:5000';

const testCredentials = [
  { role: 'General Manager', username: 'gm_admin', password: 'PIC_GM_2025!' },
  { role: 'Administrator', username: 'admin_mumbai', password: 'PIC_Admin_Mumbai_2025!' },
  { role: 'Implementor', username: 'impl_mumbai_01', password: 'PIC_Impl_Mumbai_01_2025!' },
  { role: 'Care Team Member', username: 'care_mumbai_01', password: 'PIC_Care_Mumbai_01_2025!' },
  { role: 'HR', username: 'hr_central', password: 'PIC_HR_Central_2025!' },
  { role: 'Finance', username: 'finance_central', password: 'PIC_Finance_Central_2025!' },
  { role: 'Client', username: 'client_demo_01', password: 'PIC_Client_Demo_01_2025!' },
  { role: 'Family Member', username: 'family_demo_01', password: 'PIC_Family_Demo_01_2025!' }
];

async function testLogin(username, password, role) {
  console.log(`\n=== Testing ${role} Login ===`);
  console.log(`Username: ${username}`);
  
  try {
    // Login
    const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
      redirect: 'manual'
    });

    const setCookies = loginResponse.headers.raw()['set-cookie'];
    if (setCookies) {
      cookieJar[role] = setCookies[0].split(';')[0];
    }

    // Check authentication
    const authResponse = await fetch(`${BASE_URL}/api/auth/user`, {
      headers: {
        'Cookie': cookieJar[role] || ''
      }
    });

    const userData = await authResponse.json();
    
    if (authResponse.ok) {
      console.log(`✅ Login successful for ${role}`);
      console.log(`   User: ${userData.firstName} ${userData.lastName}`);
      console.log(`   Role: ${userData.role}`);
      console.log(`   Email: ${userData.email}`);
      
      // Test role-specific endpoints
      await testRoleEndpoints(userData.role, cookieJar[role]);
      
      return true;
    } else {
      console.log(`❌ Login failed for ${role}: ${userData.message}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ Error testing ${role}: ${error.message}`);
    return false;
  }
}

async function testRoleEndpoints(role, cookie) {
  console.log(`   Testing ${role} specific endpoints...`);
  
  const roleEndpoints = {
    'general_manager': ['/api/admin/districts', '/api/admin/users', '/api/emotions/stats'],
    'administrator': ['/api/admin/districts', '/api/admin/users', '/api/assessments'],
    'implementor': ['/api/assessments', '/api/referrals'],
    'care_team_member': ['/api/visits', '/api/clients'],
    'hr': ['/api/staff', '/api/admin/users'],
    'finance': ['/api/invoices'],
    'client': ['/api/care-plans', '/api/emotions'],
    'family_member': ['/api/clients', '/api/visits']
  };

  const endpoints = roleEndpoints[role] || [];
  
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
          'Cookie': cookie
        }
      });
      
      if (response.ok) {
        console.log(`   ✅ ${endpoint} - accessible`);
      } else {
        console.log(`   ⚠️  ${endpoint} - ${response.status}`);
      }
    } catch (error) {
      console.log(`   ❌ ${endpoint} - error: ${error.message}`);
    }
  }
}

async function runTests() {
  console.log('🚀 Starting comprehensive role testing...\n');
  
  const results = [];
  
  for (const cred of testCredentials) {
    const success = await testLogin(cred.username, cred.password, cred.role);
    results.push({ role: cred.role, success });
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log('\n\n📊 Test Summary:');
  console.log('================');
  results.forEach(r => {
    console.log(`${r.success ? '✅' : '❌'} ${r.role}`);
  });
  
  const successCount = results.filter(r => r.success).length;
  console.log(`\nTotal: ${successCount}/${results.length} roles working`);
}

runTests().catch(console.error);
