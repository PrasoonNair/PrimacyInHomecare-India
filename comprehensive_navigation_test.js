import axios from 'axios';
import fs from 'fs';

class NavigationTestSuite {
  constructor() {
    this.baseURL = 'http://localhost:5000';
    this.results = {
      coreNavigation: {},
      deepLinks: {},
      authentication: {},
      modalNavigation: {},
      errorHandling: {},
      performance: {},
      accessibility: {},
      integration: {}
    };
    this.startTime = Date.now();
  }

  async runAllTests() {
    console.log('🚀 Starting Comprehensive Navigation Testing Suite');
    console.log('='.repeat(60));

    try {
      await this.testCorePageNavigation();
      await this.testDeepLinkFunctionality();
      await this.testAuthenticationFlows();
      await this.testErrorPageNavigation();
      await this.testPerformanceNavigation();
      await this.testAccessibilityNavigation();
      await this.testIntegrationNavigation();
      
      this.generateReport();
    } catch (error) {
      console.error('❌ Test suite failed:', error.message);
    }
  }

  async testCorePageNavigation() {
    console.log('📄 Testing Core Page Navigation...');
    
    const corePages = [
      { path: '/', name: 'Main Dashboard' },
      { path: '/client-management', name: 'Client Management' },
      { path: '/staff-management', name: 'Staff Management' },
      { path: '/business-intelligence', name: 'Business Intelligence' },
      { path: '/forms-hub', name: 'Forms Hub' },
      { path: '/assessments', name: 'Assessments' },
      { path: '/finance', name: 'Finance Dashboard' },
      { path: '/recruitment', name: 'Recruitment' },
      { path: '/sales', name: 'Sales Dashboard' },
      { path: '/marketing', name: 'Marketing Dashboard' },
      { path: '/productivity', name: 'Productivity Dashboard' },
      { path: '/workflow-automation', name: 'Workflow Automation' },
      { path: '/compliance-management', name: 'Compliance Management' },
      { path: '/gst-management', name: 'GST Management' },
      { path: '/payment-gateway', name: 'Payment Gateway' },
      { path: '/healthcare-network', name: 'Healthcare Network' }
    ];

    for (const page of corePages) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${page.path}`, {
          timeout: 10000,
          headers: { 'Accept': 'text/html' }
        });
        const loadTime = Date.now() - startTime;

        this.results.coreNavigation[page.name] = {
          status: response.status === 200 ? 'PASS' : 'FAIL',
          loadTime: `${loadTime}ms`,
          contentLength: response.data.length,
          hasTitle: response.data.includes('<title>'),
          hasReactRoot: response.data.includes('root'),
          timestamp: new Date().toISOString()
        };

        console.log(`  ✅ ${page.name}: ${response.status} (${loadTime}ms)`);
      } catch (error) {
        this.results.coreNavigation[page.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${page.name}: ${error.message}`);
      }
    }
  }

  async testDeepLinkFunctionality() {
    console.log('🔗 Testing Deep Link Functionality...');
    
    const deepLinks = [
      { path: '/dashboards/super-admin', name: 'Super Admin Dashboard' },
      { path: '/dashboards/district-manager', name: 'District Manager Dashboard' },
      { path: '/dashboards/nurse', name: 'Nurse Dashboard' },
      { path: '/dashboards/carer', name: 'Carer Dashboard' },
      { path: '/forms/client-registration', name: 'Client Registration Form' },
      { path: '/forms/geriatric-assessment', name: 'Geriatric Assessment Form' },
      { path: '/forms/care-plan', name: 'Care Plan Form' },
      { path: '/forms/incident-report', name: 'Incident Report Form' },
      { path: '/sales/leads', name: 'Sales Lead Inbox' },
      { path: '/admin/emails', name: 'Email Management' },
      { path: '/recruitment/requisitions', name: 'Recruitment Requisitions' }
    ];

    for (const link of deepLinks) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${link.path}`, {
          timeout: 8000,
          headers: { 'Accept': 'text/html' }
        });
        const loadTime = Date.now() - startTime;

        this.results.deepLinks[link.name] = {
          status: response.status === 200 ? 'PASS' : 'FAIL',
          loadTime: `${loadTime}ms`,
          directAccess: true,
          timestamp: new Date().toISOString()
        };

        console.log(`  ✅ ${link.name}: Direct access successful (${loadTime}ms)`);
      } catch (error) {
        this.results.deepLinks[link.name] = {
          status: 'FAIL',
          error: error.message,
          directAccess: false,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${link.name}: ${error.message}`);
      }
    }
  }

  async testAuthenticationFlows() {
    console.log('🔐 Testing Authentication Flow Navigation...');
    
    try {
      // Test protected routes access
      const protectedRoutes = ['/admin/emails', '/finance', '/compliance-management'];
      
      for (const route of protectedRoutes) {
        try {
          const response = await axios.get(`${this.baseURL}${route}`, {
            timeout: 5000
          });
          
          this.results.authentication[`Protected Route: ${route}`] = {
            status: 'PASS',
            accessible: true,
            authRequired: response.data.includes('login') || response.data.includes('auth'),
            timestamp: new Date().toISOString()
          };
          
          console.log(`  ✅ Protected route ${route}: Accessible`);
        } catch (error) {
          this.results.authentication[`Protected Route: ${route}`] = {
            status: 'FAIL',
            error: error.message,
            timestamp: new Date().toISOString()
          };
          console.log(`  ❌ Protected route ${route}: ${error.message}`);
        }
      }
    } catch (error) {
      console.log(`  ❌ Authentication flow test failed: ${error.message}`);
    }
  }

  async testErrorPageNavigation() {
    console.log('🚫 Testing Error Page Navigation...');
    
    const invalidRoutes = [
      '/non-existent-page',
      '/invalid/route/123',
      '/admin/fake-section',
      '/client-management/invalid-id',
      '/staff-management/999999'
    ];

    for (const route of invalidRoutes) {
      try {
        const response = await axios.get(`${this.baseURL}${route}`, {
          timeout: 5000,
          validateStatus: () => true // Don't throw on 404
        });

        this.results.errorHandling[`Invalid Route: ${route}`] = {
          status: response.status === 404 ? 'PASS' : 'ATTENTION',
          httpStatus: response.status,
          hasErrorPage: response.data.includes('404') || response.data.includes('Not Found'),
          timestamp: new Date().toISOString()
        };

        console.log(`  ✅ Invalid route ${route}: ${response.status} response`);
      } catch (error) {
        this.results.errorHandling[`Invalid Route: ${route}`] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ Invalid route ${route}: ${error.message}`);
      }
    }
  }

  async testPerformanceNavigation() {
    console.log('⚡ Testing Performance Navigation...');
    
    const performanceRoutes = [
      '/',
      '/client-management', 
      '/staff-management',
      '/business-intelligence',
      '/dashboards/super-admin'
    ];

    for (const route of performanceRoutes) {
      const measurements = [];
      
      // Test multiple loads to get average
      for (let i = 0; i < 3; i++) {
        try {
          const startTime = Date.now();
          const response = await axios.get(`${this.baseURL}${route}`, {
            timeout: 10000
          });
          const loadTime = Date.now() - startTime;
          measurements.push(loadTime);
        } catch (error) {
          measurements.push(null);
        }
      }

      const validMeasurements = measurements.filter(m => m !== null);
      const avgLoadTime = validMeasurements.length > 0 
        ? Math.round(validMeasurements.reduce((a, b) => a + b) / validMeasurements.length)
        : null;

      this.results.performance[`Route: ${route}`] = {
        status: avgLoadTime && avgLoadTime < 2000 ? 'PASS' : 'ATTENTION',
        averageLoadTime: avgLoadTime ? `${avgLoadTime}ms` : 'FAILED',
        measurements: measurements.map(m => m ? `${m}ms` : 'FAILED'),
        timestamp: new Date().toISOString()
      };

      console.log(`  ⚡ ${route}: Average load time ${avgLoadTime ? avgLoadTime + 'ms' : 'FAILED'}`);
    }
  }

  async testAccessibilityNavigation() {
    console.log('♿ Testing Accessibility Navigation...');
    
    const accessibilityChecks = [
      { path: '/', name: 'Main Dashboard' },
      { path: '/client-management', name: 'Client Management' },
      { path: '/forms-hub', name: 'Forms Hub' }
    ];

    for (const check of accessibilityChecks) {
      try {
        const response = await axios.get(`${this.baseURL}${check.path}`, {
          timeout: 5000
        });

        const hasLandmarks = response.data.includes('role="main"') || 
                           response.data.includes('role="navigation"') ||
                           response.data.includes('<main') ||
                           response.data.includes('<nav');
        
        const hasHeadings = response.data.includes('<h1') || response.data.includes('<h2');
        const hasAltText = !response.data.includes('<img') || response.data.includes('alt=');
        const hasTestIds = response.data.includes('data-testid');

        this.results.accessibility[check.name] = {
          status: hasLandmarks && hasHeadings ? 'PASS' : 'ATTENTION',
          hasLandmarks,
          hasHeadings,
          hasAltText,
          hasTestIds,
          timestamp: new Date().toISOString()
        };

        console.log(`  ♿ ${check.name}: ${hasLandmarks ? '✅' : '⚠️'} Landmarks, ${hasHeadings ? '✅' : '⚠️'} Headings`);
      } catch (error) {
        this.results.accessibility[check.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${check.name}: ${error.message}`);
      }
    }
  }

  async testIntegrationNavigation() {
    console.log('🔌 Testing Integration Navigation...');
    
    try {
      // Test API endpoints that support navigation
      const apiEndpoints = [
        '/api/dashboard/metrics',
        '/api/analytics/system-health',
        '/api/analytics/utilization'
      ];

      for (const endpoint of apiEndpoints) {
        try {
          const startTime = Date.now();
          const response = await axios.get(`${this.baseURL}${endpoint}`, {
            timeout: 5000
          });
          const loadTime = Date.now() - startTime;

          this.results.integration[`API: ${endpoint}`] = {
            status: response.status === 200 ? 'PASS' : 'FAIL',
            loadTime: `${loadTime}ms`,
            hasData: response.data && Object.keys(response.data).length > 0,
            timestamp: new Date().toISOString()
          };

          console.log(`  🔌 API ${endpoint}: ${response.status} (${loadTime}ms)`);
        } catch (error) {
          this.results.integration[`API: ${endpoint}`] = {
            status: 'FAIL',
            error: error.message,
            timestamp: new Date().toISOString()
          };
          console.log(`  ❌ API ${endpoint}: ${error.message}`);
        }
      }
    } catch (error) {
      console.log(`  ❌ Integration navigation test failed: ${error.message}`);
    }
  }

  generateReport() {
    const totalTime = Date.now() - this.startTime;
    console.log('\n' + '='.repeat(60));
    console.log('📊 COMPREHENSIVE NAVIGATION TEST REPORT');
    console.log('='.repeat(60));

    // Summary Statistics
    let totalTests = 0;
    let passedTests = 0;
    let failedTests = 0;
    let attentionTests = 0;

    for (const category of Object.values(this.results)) {
      for (const test of Object.values(category)) {
        totalTests++;
        if (test.status === 'PASS') passedTests++;
        else if (test.status === 'FAIL') failedTests++;
        else attentionTests++;
      }
    }

    console.log(`\n📈 SUMMARY STATISTICS:`);
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests} (${Math.round(passedTests/totalTests*100)}%)`);
    console.log(`❌ Failed: ${failedTests} (${Math.round(failedTests/totalTests*100)}%)`);
    console.log(`⚠️  Attention: ${attentionTests} (${Math.round(attentionTests/totalTests*100)}%)`);
    console.log(`⏱️  Total Test Time: ${totalTime}ms`);

    // Detailed Results
    console.log(`\n📋 DETAILED RESULTS BY CATEGORY:`);
    
    for (const [categoryName, tests] of Object.entries(this.results)) {
      console.log(`\n🔍 ${categoryName.toUpperCase()}:`);
      for (const [testName, result] of Object.entries(tests)) {
        const statusIcon = result.status === 'PASS' ? '✅' : 
                          result.status === 'FAIL' ? '❌' : '⚠️';
        console.log(`  ${statusIcon} ${testName}: ${result.status}`);
        if (result.loadTime) console.log(`    ⏱️  Load Time: ${result.loadTime}`);
        if (result.error) console.log(`    🔍 Error: ${result.error}`);
      }
    }

    // Write results to file
    const reportData = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests,
        passedTests,
        failedTests,
        attentionTests,
        successRate: Math.round(passedTests/totalTests*100),
        totalTestTime: `${totalTime}ms`
      },
      results: this.results
    };

    fs.writeFileSync('NAVIGATION_TEST_REPORT.json', JSON.stringify(reportData, null, 2));
    console.log(`\n💾 Detailed report saved to: NAVIGATION_TEST_REPORT.json`);

    // Recommendations
    console.log(`\n💡 RECOMMENDATIONS:`);
    if (failedTests > 0) {
      console.log(`🔧 Fix ${failedTests} failing navigation routes`);
    }
    if (attentionTests > 0) {
      console.log(`🔍 Review ${attentionTests} routes requiring attention`);
    }
    console.log(`🚀 Overall Navigation Health: ${passedTests >= totalTests * 0.9 ? 'EXCELLENT' : 
                                               passedTests >= totalTests * 0.8 ? 'GOOD' : 
                                               passedTests >= totalTests * 0.7 ? 'FAIR' : 'NEEDS IMPROVEMENT'}`);
  }
}

// Auto-run if called directly
const testSuite = new NavigationTestSuite();
testSuite.runAllTests().catch(console.error);

export default NavigationTestSuite;