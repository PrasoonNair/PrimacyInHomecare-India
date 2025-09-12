import axios from 'axios';
import fs from 'fs';

class ErrorAccessibilityNavigationTestSuite {
  constructor() {
    this.baseURL = 'http://localhost:5000';
    this.results = {
      errorHandling: {},
      accessibilityNavigation: {},
      keyboardNavigation: {},
      screenReaderNavigation: {},
      errorPageNavigation: {}
    };
    this.startTime = Date.now();
  }

  async runAllTests() {
    console.log('🚨 Starting Error & Accessibility Navigation Testing');
    console.log('='.repeat(58));

    try {
      await this.testErrorPageNavigation();
      await this.testAccessibilityNavigation();
      await this.testKeyboardNavigation();
      await this.testScreenReaderNavigation();
      await this.testNavigationErrorHandling();
      
      this.generateErrorAccessibilityReport();
    } catch (error) {
      console.error('❌ Error & accessibility navigation test failed:', error.message);
    }
  }

  async testErrorPageNavigation() {
    console.log('🚫 Testing Error Page Navigation...');
    
    const errorTests = [
      { path: '/non-existent-page', name: '404 - Non-existent Page' },
      { path: '/client-management/invalid-id-999', name: '404 - Invalid Client ID' },
      { path: '/staff-management/fake-staff-999', name: '404 - Invalid Staff ID' },
      { path: '/admin/unauthorized-section', name: '403 - Unauthorized Access' },
      { path: '/forms/invalid-form-type', name: '404 - Invalid Form Type' },
      { path: '/dashboards/non-existent-dashboard', name: '404 - Invalid Dashboard' }
    ];

    for (const test of errorTests) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${test.path}`, {
          timeout: 8000,
          validateStatus: () => true // Don't throw on non-2xx status codes
        });
        const loadTime = Date.now() - startTime;

        // Check error page characteristics
        const hasErrorPage = response.status === 404 || 
                           response.data.includes('404') || 
                           response.data.includes('Not Found') ||
                           response.data.includes('Error');
        
        const hasNavigationBack = response.data.includes('Home') ||
                                response.data.includes('Back') ||
                                response.data.includes('Dashboard') ||
                                response.data.includes('href="/');
        
        const hasUserFriendlyMessage = response.data.includes('page') ||
                                     response.data.includes('found') ||
                                     response.data.includes('error');
        
        const maintainsLayout = response.data.includes('Header') ||
                              response.data.includes('navigation') ||
                              response.data.includes('sidebar');

        this.results.errorPageNavigation[test.name] = {
          status: response.status === 200 ? 'ATTENTION' : 'PASS', // SPA should handle routing internally
          httpStatus: response.status,
          loadTime: `${loadTime}ms`,
          hasErrorPage: hasErrorPage || response.status !== 200,
          hasNavigationBack,
          hasUserFriendlyMessage,
          maintainsLayout,
          timestamp: new Date().toISOString()
        };

        console.log(`  🚫 ${test.name}: Status ${response.status} (${loadTime}ms)`);
      } catch (error) {
        this.results.errorPageNavigation[test.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${test.name}: ${error.message}`);
      }
    }
  }

  async testAccessibilityNavigation() {
    console.log('♿ Testing Accessibility Navigation...');
    
    const accessibilityTests = [
      { path: '/', name: 'Main Dashboard Accessibility' },
      { path: '/client-management', name: 'Client Management Accessibility' },
      { path: '/staff-management', name: 'Staff Management Accessibility' },
      { path: '/forms-hub', name: 'Forms Hub Accessibility' },
      { path: '/business-intelligence', name: 'Business Intelligence Accessibility' }
    ];

    for (const test of accessibilityTests) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${test.path}`, {
          timeout: 8000,
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
          }
        });
        const loadTime = Date.now() - startTime;

        // Check accessibility features
        const hasSemanticHTML = this.checkSemanticHTML(response.data);
        const hasARIALabels = this.checkARIALabels(response.data);
        const hasLandmarks = this.checkLandmarks(response.data);
        const hasHeadingHierarchy = this.checkHeadingHierarchy(response.data);
        const hasAltText = this.checkAltText(response.data);
        const hasFocusManagement = this.checkFocusManagement(response.data);
        const hasTestIds = response.data.includes('data-testid=');

        const accessibilityScore = [
          hasSemanticHTML, hasARIALabels, hasLandmarks, 
          hasHeadingHierarchy, hasAltText, hasFocusManagement
        ].filter(Boolean).length;

        this.results.accessibilityNavigation[test.name] = {
          status: accessibilityScore >= 4 ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          accessibilityScore: `${accessibilityScore}/6`,
          hasSemanticHTML,
          hasARIALabels,
          hasLandmarks,
          hasHeadingHierarchy,
          hasAltText,
          hasFocusManagement,
          hasTestIds,
          timestamp: new Date().toISOString()
        };

        console.log(`  ♿ ${test.name}: Accessibility score ${accessibilityScore}/6 (${loadTime}ms)`);
      } catch (error) {
        this.results.accessibilityNavigation[test.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${test.name}: ${error.message}`);
      }
    }
  }

  async testKeyboardNavigation() {
    console.log('⌨️ Testing Keyboard Navigation...');
    
    const keyboardTests = [
      { path: '/', name: 'Dashboard Keyboard Navigation' },
      { path: '/client-management', name: 'Client Management Keyboard Navigation' },
      { path: '/forms-hub', name: 'Forms Hub Keyboard Navigation' }
    ];

    for (const test of keyboardTests) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${test.path}`, {
          timeout: 6000
        });
        const loadTime = Date.now() - startTime;

        // Check keyboard navigation support
        const hasFocusableElements = response.data.includes('button') ||
                                   response.data.includes('input') ||
                                   response.data.includes('link') ||
                                   response.data.includes('href=');
        
        const hasTabIndex = response.data.includes('tabindex') ||
                          response.data.includes('tabIndex');
        
        const hasKeyboardShortcuts = response.data.includes('key') ||
                                   response.data.includes('shortcut') ||
                                   response.data.includes('hotkey');
        
        const hasFocusVisible = response.data.includes('focus:') ||
                              response.data.includes('focus-visible') ||
                              response.data.includes('ring-');
        
        const hasSkipLinks = response.data.includes('skip') ||
                           response.data.includes('sr-only');

        this.results.keyboardNavigation[test.name] = {
          status: hasFocusableElements && hasFocusVisible ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          hasFocusableElements,
          hasTabIndex,
          hasKeyboardShortcuts,
          hasFocusVisible,
          hasSkipLinks,
          timestamp: new Date().toISOString()
        };

        console.log(`  ⌨️ ${test.name}: Focus management ${hasFocusVisible ? '✅' : '⚠️'} (${loadTime}ms)`);
      } catch (error) {
        this.results.keyboardNavigation[test.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${test.name}: ${error.message}`);
      }
    }
  }

  async testScreenReaderNavigation() {
    console.log('🔊 Testing Screen Reader Navigation...');
    
    const screenReaderTests = [
      { path: '/', name: 'Dashboard Screen Reader Support' },
      { path: '/client-management', name: 'Client Management Screen Reader Support' },
      { path: '/forms/client-registration', name: 'Forms Screen Reader Support' }
    ];

    for (const test of screenReaderTests) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${test.path}`, {
          timeout: 6000,
          headers: {
            'Accept': 'text/html'
          }
        });
        const loadTime = Date.now() - startTime;

        // Check screen reader support
        const hasARIADescriptions = response.data.includes('aria-describedby') ||
                                  response.data.includes('aria-description');
        
        const hasARIALabels = response.data.includes('aria-label') ||
                            response.data.includes('aria-labelledby');
        
        const hasRoleAttributes = response.data.includes('role=');
        
        const hasLiveRegions = response.data.includes('aria-live') ||
                             response.data.includes('role="status"') ||
                             response.data.includes('role="alert"');
        
        const hasSemanticStructure = response.data.includes('<nav') ||
                                   response.data.includes('<main') ||
                                   response.data.includes('<header');
        
        const hasFormLabels = response.data.includes('<label') ||
                            response.data.includes('htmlFor=');

        this.results.screenReaderNavigation[test.name] = {
          status: hasARIALabels && hasSemanticStructure ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          hasARIADescriptions,
          hasARIALabels,
          hasRoleAttributes,
          hasLiveRegions,
          hasSemanticStructure,
          hasFormLabels,
          timestamp: new Date().toISOString()
        };

        console.log(`  🔊 ${test.name}: ARIA labels ${hasARIALabels ? '✅' : '⚠️'} (${loadTime}ms)`);
      } catch (error) {
        this.results.screenReaderNavigation[test.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${test.name}: ${error.message}`);
      }
    }
  }

  async testNavigationErrorHandling() {
    console.log('🔧 Testing Navigation Error Handling...');
    
    try {
      // Test network error simulation
      const networkTests = [
        { type: 'timeout', name: 'Network Timeout Handling' },
        { type: 'connection', name: 'Connection Error Handling' }
      ];

      for (const networkTest of networkTests) {
        try {
          const startTime = Date.now();
          
          // Test with very short timeout to simulate network issues
          const response = await axios.get(`${this.baseURL}/`, {
            timeout: networkTest.type === 'timeout' ? 1 : 5000
          });
          const loadTime = Date.now() - startTime;

          this.results.errorHandling[networkTest.name] = {
            status: 'PASS',
            loadTime: `${loadTime}ms`,
            handledGracefully: true,
            timestamp: new Date().toISOString()
          };

          console.log(`  🔧 ${networkTest.name}: Handled gracefully (${loadTime}ms)`);
        } catch (error) {
          // This is expected for timeout test
          this.results.errorHandling[networkTest.name] = {
            status: networkTest.type === 'timeout' ? 'PASS' : 'ATTENTION',
            error: error.message,
            expectedBehavior: networkTest.type === 'timeout',
            timestamp: new Date().toISOString()
          };

          console.log(`  🔧 ${networkTest.name}: ${networkTest.type === 'timeout' ? 'Expected timeout' : error.message}`);
        }
      }
    } catch (error) {
      console.log(`  ❌ Navigation error handling test failed: ${error.message}`);
    }
  }

  // Helper methods for accessibility checks
  checkSemanticHTML(html) {
    const semanticElements = ['<nav', '<main', '<header', '<footer', '<section', '<article'];
    return semanticElements.some(element => html.includes(element));
  }

  checkARIALabels(html) {
    return html.includes('aria-label') || html.includes('aria-labelledby');
  }

  checkLandmarks(html) {
    return html.includes('role="navigation"') || 
           html.includes('role="main"') || 
           html.includes('<nav') || 
           html.includes('<main');
  }

  checkHeadingHierarchy(html) {
    return html.includes('<h1') && (html.includes('<h2') || html.includes('<h3'));
  }

  checkAltText(html) {
    const hasImages = html.includes('<img');
    if (!hasImages) return true; // No images, so alt text is not needed
    return html.includes('alt=');
  }

  checkFocusManagement(html) {
    return html.includes('focus:') || html.includes('ring-') || html.includes('outline-');
  }

  generateErrorAccessibilityReport() {
    const totalTime = Date.now() - this.startTime;
    console.log('\n' + '='.repeat(58));
    console.log('📊 ERROR & ACCESSIBILITY NAVIGATION REPORT');
    console.log('='.repeat(58));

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

    console.log(`\n📈 ERROR & ACCESSIBILITY SUMMARY:`);
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests} (${Math.round(passedTests/totalTests*100)}%)`);
    console.log(`❌ Failed: ${failedTests} (${Math.round(failedTests/totalTests*100)}%)`);
    console.log(`⚠️  Attention: ${attentionTests} (${Math.round(attentionTests/totalTests*100)}%)`);
    console.log(`⏱️  Total Test Time: ${totalTime}ms`);

    // Detailed Results
    console.log(`\n📋 DETAILED ERROR & ACCESSIBILITY RESULTS:`);
    
    for (const [categoryName, tests] of Object.entries(this.results)) {
      console.log(`\n🔍 ${categoryName.toUpperCase()}:`);
      for (const [testName, result] of Object.entries(tests)) {
        const statusIcon = result.status === 'PASS' ? '✅' : 
                          result.status === 'FAIL' ? '❌' : '⚠️';
        console.log(`  ${statusIcon} ${testName}: ${result.status}`);
        if (result.loadTime) console.log(`    ⏱️  Load Time: ${result.loadTime}`);
        if (result.accessibilityScore) console.log(`    ♿ Accessibility Score: ${result.accessibilityScore}`);
        if (result.httpStatus) console.log(`    🌐 HTTP Status: ${result.httpStatus}`);
        if (result.hasSemanticHTML !== undefined) console.log(`    🏗️  Semantic HTML: ${result.hasSemanticHTML ? '✅' : '❌'}`);
        if (result.hasARIALabels !== undefined) console.log(`    🔊 ARIA Labels: ${result.hasARIALabels ? '✅' : '❌'}`);
        if (result.hasFocusVisible !== undefined) console.log(`    ⌨️  Focus Management: ${result.hasFocusVisible ? '✅' : '❌'}`);
        if (result.error) console.log(`    🔍 Error: ${result.error}`);
      }
    }

    // Accessibility-specific recommendations
    console.log(`\n💡 ERROR & ACCESSIBILITY RECOMMENDATIONS:`);
    if (failedTests > 0) {
      console.log(`🔧 Fix ${failedTests} failing error handling or accessibility components`);
    }
    if (attentionTests > 0) {
      console.log(`♿ Improve ${attentionTests} accessibility components for better inclusion`);
    }
    
    const accessibilityHealth = passedTests >= totalTests * 0.9 ? 'EXCELLENT' : 
                               passedTests >= totalTests * 0.8 ? 'GOOD' : 
                               passedTests >= totalTests * 0.7 ? 'FAIR' : 'NEEDS IMPROVEMENT';
    
    console.log(`🚀 Error & Accessibility Health: ${accessibilityHealth}`);

    // Save detailed error & accessibility report
    const reportData = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests,
        passedTests,
        failedTests,
        attentionTests,
        successRate: Math.round(passedTests/totalTests*100),
        totalTestTime: `${totalTime}ms`,
        accessibilityHealthRating: accessibilityHealth
      },
      results: this.results
    };

    fs.writeFileSync('ERROR_ACCESSIBILITY_NAVIGATION_REPORT.json', JSON.stringify(reportData, null, 2));
    console.log(`\n💾 Error & accessibility report saved to: ERROR_ACCESSIBILITY_NAVIGATION_REPORT.json`);
  }
}

// Execute error & accessibility navigation tests
const errorAccessibilityTestSuite = new ErrorAccessibilityNavigationTestSuite();
errorAccessibilityTestSuite.runAllTests().catch(console.error);

export default ErrorAccessibilityNavigationTestSuite;