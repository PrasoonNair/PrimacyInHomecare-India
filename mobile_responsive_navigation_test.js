import axios from 'axios';
import fs from 'fs';

class MobileResponsiveNavigationTestSuite {
  constructor() {
    this.baseURL = 'http://localhost:5000';
    this.results = {
      mobileMenu: {},
      responsiveBreakpoints: {},
      touchNavigation: {},
      viewportAdaptation: {},
      performanceOnMobile: {}
    };
    this.startTime = Date.now();
  }

  async runAllTests() {
    console.log('📱 Starting Mobile & Responsive Navigation Testing');
    console.log('='.repeat(55));

    try {
      await this.testMobileMenuFunctionality();
      await this.testResponsiveBreakpoints();
      await this.testTouchFriendlyNavigation();
      await this.testViewportAdaptation();
      await this.testPerformanceOnMobile();
      
      this.generateMobileReport();
    } catch (error) {
      console.error('❌ Mobile navigation test failed:', error.message);
    }
  }

  async testMobileMenuFunctionality() {
    console.log('📱 Testing Mobile Menu Functionality...');
    
    const mobileTestPages = [
      { path: '/', name: 'Main Dashboard Mobile Menu' },
      { path: '/client-management', name: 'Client Management Mobile Menu' },
      { path: '/staff-management', name: 'Staff Management Mobile Menu' },
      { path: '/business-intelligence', name: 'Business Intelligence Mobile Menu' }
    ];

    const mobileUserAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1';

    for (const page of mobileTestPages) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${page.path}`, {
          timeout: 8000,
          headers: {
            'User-Agent': mobileUserAgent,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
          }
        });
        const loadTime = Date.now() - startTime;

        // Check for mobile navigation elements
        const hasMobileMenuButton = response.data.includes('button-mobile-menu') ||
                                  response.data.includes('hamburger') ||
                                  response.data.includes('Menu');
        const hasResponsiveClasses = response.data.includes('lg:') ||
                                   response.data.includes('md:') ||
                                   response.data.includes('sm:');
        const hasMobileOptimization = response.data.includes('mobile') ||
                                    response.data.includes('touch') ||
                                    response.data.includes('responsive');
        const hasViewportMeta = response.data.includes('viewport') &&
                              response.data.includes('width=device-width');

        this.results.mobileMenu[page.name] = {
          status: hasMobileMenuButton && hasViewportMeta ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          hasMobileMenuButton,
          hasResponsiveClasses,
          hasMobileOptimization,
          hasViewportMeta,
          contentSize: response.data.length,
          timestamp: new Date().toISOString()
        };

        console.log(`  📱 ${page.name}: Mobile menu ${hasMobileMenuButton ? '✅' : '⚠️'} (${loadTime}ms)`);
      } catch (error) {
        this.results.mobileMenu[page.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${page.name}: ${error.message}`);
      }
    }
  }

  async testResponsiveBreakpoints() {
    console.log('📐 Testing Responsive Breakpoints...');
    
    const breakpointTests = [
      { 
        name: 'Mobile Portrait (320px)',
        userAgent: 'Mozilla/5.0 (iPhone SE; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
        viewport: '320x568'
      },
      { 
        name: 'Mobile Landscape (568px)',
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
        viewport: '568x320'
      },
      { 
        name: 'Tablet Portrait (768px)',
        userAgent: 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
        viewport: '768x1024'
      },
      { 
        name: 'Tablet Landscape (1024px)',
        userAgent: 'Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X) AppleWebKit/605.1.15',
        viewport: '1024x768'
      }
    ];

    const testPages = ['/', '/client-management', '/staff-management'];

    for (const breakpoint of breakpointTests) {
      try {
        const pageResults = [];
        
        for (const page of testPages) {
          const startTime = Date.now();
          const response = await axios.get(`${this.baseURL}${page}`, {
            timeout: 6000,
            headers: {
              'User-Agent': breakpoint.userAgent,
              'Accept': 'text/html'
            }
          });
          const loadTime = Date.now() - startTime;
          
          // Check for responsive design elements
          const hasFlexboxLayout = response.data.includes('flex') || response.data.includes('grid');
          const hasResponsiveImages = response.data.includes('responsive') || response.data.includes('w-full');
          const hasAdaptiveText = response.data.includes('text-sm') || response.data.includes('text-xs');
          const hasTouchTargets = response.data.includes('p-4') || response.data.includes('min-h-');

          pageResults.push({
            page,
            loadTime,
            hasFlexboxLayout,
            hasResponsiveImages,
            hasAdaptiveText,
            hasTouchTargets
          });
        }

        const avgLoadTime = Math.round(pageResults.reduce((sum, result) => sum + result.loadTime, 0) / pageResults.length);
        const responsiveScore = pageResults.reduce((score, result) => {
          return score + (result.hasFlexboxLayout ? 1 : 0) + (result.hasResponsiveImages ? 1 : 0) + 
                        (result.hasAdaptiveText ? 1 : 0) + (result.hasTouchTargets ? 1 : 0);
        }, 0);

        this.results.responsiveBreakpoints[breakpoint.name] = {
          status: responsiveScore >= pageResults.length * 2 ? 'PASS' : 'ATTENTION',
          avgLoadTime: `${avgLoadTime}ms`,
          responsiveScore: `${responsiveScore}/${pageResults.length * 4}`,
          pageResults,
          timestamp: new Date().toISOString()
        };

        console.log(`  📐 ${breakpoint.name}: Responsive score ${responsiveScore}/${pageResults.length * 4} (${avgLoadTime}ms avg)`);
      } catch (error) {
        this.results.responsiveBreakpoints[breakpoint.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${breakpoint.name}: ${error.message}`);
      }
    }
  }

  async testTouchFriendlyNavigation() {
    console.log('👆 Testing Touch-Friendly Navigation...');
    
    const touchTestPages = [
      { path: '/', elements: ['button', 'link', 'menu'] },
      { path: '/client-management', elements: ['add-client', 'search', 'filter'] },
      { path: '/forms-hub', elements: ['form-card', 'navigation', 'action'] }
    ];

    for (const page of touchTestPages) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${page.path}`, {
          timeout: 6000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15'
          }
        });
        const loadTime = Date.now() - startTime;

        // Check for touch-friendly elements
        const hasTouchTargets = response.data.includes('p-4') || 
                              response.data.includes('py-3') ||
                              response.data.includes('min-h-[44px]');
        const hasGestureSupport = response.data.includes('touch') ||
                                response.data.includes('swipe') ||
                                response.data.includes('gesture');
        const hasAccessibleButtons = response.data.includes('button') &&
                                   response.data.includes('data-testid');
        const hasSpacedElements = response.data.includes('space-y') ||
                                response.data.includes('gap-');

        this.results.touchNavigation[`Touch ${page.path}`] = {
          status: hasTouchTargets && hasAccessibleButtons ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          hasTouchTargets,
          hasGestureSupport,
          hasAccessibleButtons,
          hasSpacedElements,
          timestamp: new Date().toISOString()
        };

        console.log(`  👆 ${page.path}: Touch targets ${hasTouchTargets ? '✅' : '⚠️'} (${loadTime}ms)`);
      } catch (error) {
        this.results.touchNavigation[`Touch ${page.path}`] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${page.path}: ${error.message}`);
      }
    }
  }

  async testViewportAdaptation() {
    console.log('🖥️ Testing Viewport Adaptation...');
    
    const viewportTests = [
      { name: 'Small Mobile (375px)', width: '375' },
      { name: 'Large Mobile (414px)', width: '414' },
      { name: 'Tablet (768px)', width: '768' },
      { name: 'Desktop (1024px)', width: '1024' },
      { name: 'Large Desktop (1440px)', width: '1440' }
    ];

    for (const viewport of viewportTests) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}/`, {
          timeout: 5000,
          headers: {
            'Accept': 'text/html',
            'User-Agent': `Mozilla/5.0 (compatible; ViewportTest/${viewport.width}px)`
          }
        });
        const loadTime = Date.now() - startTime;

        // Check viewport adaptation
        const hasViewportMeta = response.data.includes('width=device-width');
        const hasFluidLayout = response.data.includes('container') ||
                             response.data.includes('max-w-');
        const hasAdaptiveComponents = response.data.includes('hidden lg:') ||
                                    response.data.includes('block md:');
        const hasResponsiveGrid = response.data.includes('grid-cols-') ||
                                response.data.includes('lg:grid-cols-');

        this.results.viewportAdaptation[viewport.name] = {
          status: hasViewportMeta && hasFluidLayout ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          hasViewportMeta,
          hasFluidLayout,
          hasAdaptiveComponents,
          hasResponsiveGrid,
          timestamp: new Date().toISOString()
        };

        console.log(`  🖥️ ${viewport.name}: Viewport adaptation ${hasViewportMeta ? '✅' : '⚠️'} (${loadTime}ms)`);
      } catch (error) {
        this.results.viewportAdaptation[viewport.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${viewport.name}: ${error.message}`);
      }
    }
  }

  async testPerformanceOnMobile() {
    console.log('⚡ Testing Performance on Mobile...');
    
    const mobilePerformanceTests = [
      { path: '/', name: 'Dashboard Mobile Performance' },
      { path: '/client-management', name: 'Client Management Mobile Performance' },
      { path: '/business-intelligence', name: 'Business Intelligence Mobile Performance' }
    ];

    const mobileUserAgent = 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15';

    for (const test of mobilePerformanceTests) {
      const measurements = [];
      
      // Run multiple tests for average
      for (let i = 0; i < 3; i++) {
        try {
          const startTime = Date.now();
          const response = await axios.get(`${this.baseURL}${test.path}`, {
            timeout: 15000,
            headers: {
              'User-Agent': mobileUserAgent,
              'Accept': 'text/html'
            }
          });
          const loadTime = Date.now() - startTime;
          measurements.push({
            loadTime,
            contentSize: response.data.length,
            hasLazyLoading: response.data.includes('lazy') || response.data.includes('Suspense'),
            hasOptimization: response.data.includes('optimize') || response.data.includes('compress')
          });
        } catch (error) {
          measurements.push({ error: error.message });
        }
      }

      const validMeasurements = measurements.filter(m => !m.error);
      const avgLoadTime = validMeasurements.length > 0 
        ? Math.round(validMeasurements.reduce((sum, m) => sum + m.loadTime, 0) / validMeasurements.length)
        : null;

      this.results.performanceOnMobile[test.name] = {
        status: avgLoadTime && avgLoadTime < 3000 ? 'PASS' : 'ATTENTION',
        avgLoadTime: avgLoadTime ? `${avgLoadTime}ms` : 'FAILED',
        measurements: measurements.map(m => m.loadTime ? `${m.loadTime}ms` : 'FAILED'),
        hasLazyLoading: validMeasurements.some(m => m.hasLazyLoading),
        avgContentSize: validMeasurements.length > 0 
          ? Math.round(validMeasurements.reduce((sum, m) => sum + m.contentSize, 0) / validMeasurements.length)
          : 0,
        timestamp: new Date().toISOString()
      };

      console.log(`  ⚡ ${test.name}: ${avgLoadTime ? avgLoadTime + 'ms avg' : 'FAILED'}`);
    }
  }

  generateMobileReport() {
    const totalTime = Date.now() - this.startTime;
    console.log('\n' + '='.repeat(55));
    console.log('📊 MOBILE & RESPONSIVE NAVIGATION REPORT');
    console.log('='.repeat(55));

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

    console.log(`\n📈 MOBILE NAVIGATION SUMMARY:`);
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests} (${Math.round(passedTests/totalTests*100)}%)`);
    console.log(`❌ Failed: ${failedTests} (${Math.round(failedTests/totalTests*100)}%)`);
    console.log(`⚠️  Attention: ${attentionTests} (${Math.round(attentionTests/totalTests*100)}%)`);
    console.log(`⏱️  Total Test Time: ${totalTime}ms`);

    // Detailed Results
    console.log(`\n📋 DETAILED MOBILE NAVIGATION RESULTS:`);
    
    for (const [categoryName, tests] of Object.entries(this.results)) {
      console.log(`\n🔍 ${categoryName.toUpperCase()}:`);
      for (const [testName, result] of Object.entries(tests)) {
        const statusIcon = result.status === 'PASS' ? '✅' : 
                          result.status === 'FAIL' ? '❌' : '⚠️';
        console.log(`  ${statusIcon} ${testName}: ${result.status}`);
        if (result.loadTime) console.log(`    ⏱️  Load Time: ${result.loadTime}`);
        if (result.avgLoadTime) console.log(`    ⏱️  Avg Load Time: ${result.avgLoadTime}`);
        if (result.responsiveScore) console.log(`    📐 Responsive Score: ${result.responsiveScore}`);
        if (result.hasMobileMenuButton !== undefined) console.log(`    📱 Mobile Menu: ${result.hasMobileMenuButton ? '✅' : '❌'}`);
        if (result.hasViewportMeta !== undefined) console.log(`    🖥️  Viewport Meta: ${result.hasViewportMeta ? '✅' : '❌'}`);
        if (result.error) console.log(`    🔍 Error: ${result.error}`);
      }
    }

    // Mobile-specific recommendations
    console.log(`\n💡 MOBILE NAVIGATION RECOMMENDATIONS:`);
    if (failedTests > 0) {
      console.log(`🔧 Fix ${failedTests} failing mobile navigation components`);
    }
    if (attentionTests > 0) {
      console.log(`📱 Optimize ${attentionTests} mobile components for better user experience`);
    }
    
    const mobileHealth = passedTests >= totalTests * 0.9 ? 'EXCELLENT' : 
                        passedTests >= totalTests * 0.8 ? 'GOOD' : 
                        passedTests >= totalTests * 0.7 ? 'FAIR' : 'NEEDS IMPROVEMENT';
    
    console.log(`🚀 Mobile Navigation Health: ${mobileHealth}`);

    // Save detailed mobile report
    const mobileReportData = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests,
        passedTests,
        failedTests,
        attentionTests,
        successRate: Math.round(passedTests/totalTests*100),
        totalTestTime: `${totalTime}ms`,
        mobileHealthRating: mobileHealth
      },
      results: this.results
    };

    fs.writeFileSync('MOBILE_NAVIGATION_REPORT.json', JSON.stringify(mobileReportData, null, 2));
    console.log(`\n💾 Mobile navigation report saved to: MOBILE_NAVIGATION_REPORT.json`);
  }
}

// Execute mobile navigation tests
const mobileTestSuite = new MobileResponsiveNavigationTestSuite();
mobileTestSuite.runAllTests().catch(console.error);

export default MobileResponsiveNavigationTestSuite;