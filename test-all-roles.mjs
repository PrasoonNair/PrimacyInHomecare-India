import fetch from 'node-fetch';
import fs from 'fs';

const BASE_URL = 'http://localhost:5000';

// All test credentials
const testCredentials = [
  { username: 'gm_admin', password: 'PIC_GM_2025!', role: 'general_manager', name: 'Priya Sharma' },
  { username: 'gm_mumbai', password: 'PIC_GM_Mumbai_2025!', role: 'general_manager', name: 'Rajesh Kumar' },
  { username: 'admin_mumbai', password: 'PIC_Admin_Mumbai_2025!', role: 'administrator', name: 'Anita Desai' },
  { username: 'admin_delhi', password: 'PIC_Admin_Delhi_2025!', role: 'administrator', name: 'Vikram Singh' },
  { username: 'admin_bangalore', password: 'PIC_Admin_Bangalore_2025!', role: 'administrator', name: 'Kavya Nair' },
  { username: 'impl_mumbai_01', password: 'PIC_Impl_Mumbai_01_2025!', role: 'implementor', name: 'Sneha Joshi' },
  { username: 'impl_mumbai_02', password: 'PIC_Impl_Mumbai_02_2025!', role: 'implementor', name: 'Rohit Mehta' },
  { username: 'impl_delhi_01', password: 'PIC_Impl_Delhi_01_2025!', role: 'implementor', name: 'Neha Gupta' },
  { username: 'care_mumbai_01', password: 'PIC_Care_Mumbai_01_2025!', role: 'care_team_member', name: 'Sunita Yadav' },
  { username: 'care_mumbai_02', password: 'PIC_Care_Mumbai_02_2025!', role: 'care_team_member', name: 'Ravi Sharma' },
  { username: 'care_delhi_01', password: 'PIC_Care_Delhi_01_2025!', role: 'care_team_member', name: 'Pooja Agarwal' },
  { username: 'hr_central', password: 'PIC_HR_Central_2025!', role: 'hr', name: 'Lakshmi Iyer' },
  { username: 'hr_mumbai', password: 'PIC_HR_Mumbai_2025!', role: 'hr', name: 'Amit Jain' },
  { username: 'finance_central', password: 'PIC_Finance_Central_2025!', role: 'finance', name: 'Deepak Agarwal' },
  { username: 'client_demo_01', password: 'PIC_Client_Demo_01_2025!', role: 'client', name: 'Ramesh Patel' },
  { username: 'client_demo_02', password: 'PIC_Client_Demo_02_2025!', role: 'client', name: 'Sushma Krishnan' },
  { username: 'family_demo_01', password: 'PIC_Family_Demo_01_2025!', role: 'family_member', name: 'Aditi Patel' },
  { username: 'family_demo_02', password: 'PIC_Family_Demo_02_2025!', role: 'family_member', name: 'Kiran Krishnan' }
];

// Role-specific API endpoints to test
const roleEndpoints = {
  general_manager: [
    '/api/dashboard/gm',
    '/api/staff',
    '/api/reports',
    '/api/analytics',
    '/api/forecast'
  ],
  administrator: [
    '/api/dashboard/admin',
    '/api/care-teams',
    '/api/tasks',
    '/api/shifts',
    '/api/operations'
  ],
  implementor: [
    '/api/dashboard/implementor',
    '/api/assessments',
    '/api/referrals',
    '/api/care-plans',
    '/api/clients'
  ],
  care_team_member: [
    '/api/dashboard/care-team',
    '/api/visits',
    '/api/schedule',
    '/api/documentation',
    '/api/today-schedule'
  ],
  hr: [
    '/api/dashboard/hr',
    '/api/staff/hr',
    '/api/recruitment',
    '/api/training'
  ],
  finance: [
    '/api/dashboard/finance',
    '/api/invoices',
    '/api/payments',
    '/api/financial-reports'
  ],
  client: [
    '/api/dashboard/client',
    '/api/my-care-plan',
    '/api/appointments',
    '/api/emotions'
  ],
  family_member: [
    '/api/dashboard/family',
    '/api/family-updates',
    '/api/care-team-info',
    '/api/family-reports'
  ]
};

async function testLogin(credentials) {
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        username: credentials.username,
        password: credentials.password,
        role: credentials.role  // Add role field required by the auth system
      })
    });

    const data = await response.json();
    const cookies = response.headers.get('set-cookie');
    
    return {
      success: response.ok,
      status: response.status,
      data,
      cookies,
      username: credentials.username,
      role: credentials.role
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      username: credentials.username
    };
  }
}

async function testRoleEndpoints(role, cookies) {
  const endpoints = roleEndpoints[role] || [];
  const results = [];
  
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        headers: {
          'Cookie': cookies || ''
        }
      });
      
      results.push({
        endpoint,
        status: response.status,
        success: response.ok
      });
    } catch (error) {
      results.push({
        endpoint,
        error: error.message,
        success: false
      });
    }
  }
  
  return results;
}

async function runFullTest() {
  console.log('🔍 Starting Comprehensive Functionality Analysis\n');
  console.log('=' .repeat(60));
  
  const testResults = {
    totalUsers: testCredentials.length,
    successfulLogins: 0,
    failedLogins: 0,
    endpointTests: {},
    rolesSummary: {}
  };
  
  // Test each credential
  for (const cred of testCredentials) {
    console.log(`\n📝 Testing: ${cred.username} (${cred.role})`);
    console.log('-'.repeat(40));
    
    // Test login
    const loginResult = await testLogin(cred);
    
    if (loginResult.success) {
      console.log(`✅ Login successful`);
      testResults.successfulLogins++;
      
      // Test role-specific endpoints
      if (loginResult.cookies) {
        const endpointResults = await testRoleEndpoints(cred.role, loginResult.cookies);
        testResults.endpointTests[cred.username] = endpointResults;
        
        const successCount = endpointResults.filter(r => r.success).length;
        console.log(`📊 Endpoint Tests: ${successCount}/${endpointResults.length} passed`);
        
        // Update role summary
        if (!testResults.rolesSummary[cred.role]) {
          testResults.rolesSummary[cred.role] = {
            tested: 0,
            successful: 0,
            endpoints: {}
          };
        }
        testResults.rolesSummary[cred.role].tested++;
        if (successCount === endpointResults.length) {
          testResults.rolesSummary[cred.role].successful++;
        }
        
        // Log individual endpoint results
        endpointResults.forEach(result => {
          const icon = result.success ? '✅' : '❌';
          console.log(`  ${icon} ${result.endpoint} (${result.status || 'error'})`);
        });
      }
    } else {
      console.log(`❌ Login failed: ${loginResult.status || loginResult.error}`);
      testResults.failedLogins++;
    }
    
    // Small delay between tests
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  
  // Print summary
  console.log('\n' + '='.repeat(60));
  console.log('📊 FINAL TEST SUMMARY');
  console.log('='.repeat(60));
  
  console.log(`\n🔐 Login Results:`);
  console.log(`  ✅ Successful: ${testResults.successfulLogins}/${testResults.totalUsers}`);
  console.log(`  ❌ Failed: ${testResults.failedLogins}/${testResults.totalUsers}`);
  
  console.log(`\n👥 Role-Specific Results:`);
  Object.entries(testResults.rolesSummary).forEach(([role, data]) => {
    console.log(`\n  ${role.toUpperCase()}:`);
    console.log(`    Users Tested: ${data.tested}`);
    console.log(`    Fully Functional: ${data.successful}`);
  });
  
  // Save results to file
  fs.writeFileSync('test-results.json', JSON.stringify(testResults, null, 2));
  console.log('\n💾 Detailed results saved to test-results.json');
  
  // Overall health check
  const overallHealth = (testResults.successfulLogins / testResults.totalUsers) * 100;
  console.log(`\n🏥 Overall System Health: ${overallHealth.toFixed(1)}%`);
  
  if (overallHealth === 100) {
    console.log('✅ System is FULLY OPERATIONAL - Ready for deployment!');
  } else if (overallHealth >= 80) {
    console.log('⚠️  System is MOSTLY OPERATIONAL - Review failed components');
  } else {
    console.log('❌ System has CRITICAL ISSUES - Fix before deployment');
  }
}

// Run the test
console.log('🚀 MyCareTeam Platform - Full Functionality Test\n');
runFullTest().catch(console.error);