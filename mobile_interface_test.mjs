import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';

async function testMobileInterface() {
  console.log('📱 Testing Mobile Interface Functionality');
  console.log('=' .repeat(45));

  // Login as care team member (mobile-optimized role)
  const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'care_mumbai_01',
      password: 'PIC_Care_Mumbai_01_2025!',
      role: 'care_team_member'
    }),
  });

  const loginResult = await loginResponse.json();
  const cookies = loginResponse.headers.raw()['set-cookie']?.join('; ');

  if (!loginResult.success) {
    console.log('❌ Login failed');
    return;
  }

  console.log('✅ Login successful');

  // Test mobile-specific features
  const mobileTests = [
    {
      name: 'Shift Calendar Page',
      endpoint: '/care-team-shifts',
      expected: 'Mobile-optimized shift calendar'
    },
    {
      name: 'GPS Location Check',
      endpoint: '/api/location/verify',
      method: 'POST',
      body: { lat: 19.0760, lng: 72.8777 },
      expected: 'Location verification'
    },
    {
      name: 'Quick Actions Panel',
      endpoint: '/api/shifts/quick-actions',
      expected: 'Quick action buttons'
    },
    {
      name: 'Performance Metrics',
      endpoint: '/api/performance/weekly',
      expected: 'Performance tracking'
    }
  ];

  let passedTests = 0;
  const totalTests = mobileTests.length;

  for (const test of mobileTests) {
    try {
      const options = {
        method: test.method || 'GET',
        headers: {
          'Cookie': cookies,
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X)'
        }
      };

      if (test.body) {
        options.body = JSON.stringify(test.body);
      }

      const response = await fetch(`${BASE_URL}${test.endpoint}`, options);
      
      if (response.status === 200) {
        console.log(`  ✅ ${test.name}: Working (${response.status})`);
        passedTests++;
      } else {
        console.log(`  ⚠️  ${test.name}: ${response.status} status`);
      }
    } catch (error) {
      console.log(`  ❌ ${test.name}: ${error.message}`);
    }
  }

  console.log('\n📊 Mobile Interface Results:');
  console.log(`Tests passed: ${passedTests}/${totalTests}`);
  console.log(`Success rate: ${((passedTests/totalTests)*100).toFixed(1)}%`);
}

testMobileInterface().catch(console.error);
