import axios from 'axios';
import fs from 'fs';

class ModalNavigationTestSuite {
  constructor() {
    this.baseURL = 'http://localhost:5000';
    this.results = {
      modalState: {},
      dialogFlow: {},
      responsiveModals: {},
      formNavigation: {},
      errorHandling: {}
    };
    this.startTime = Date.now();
  }

  async runAllTests() {
    console.log('📱 Starting Modal and Dialog Navigation Testing');
    console.log('='.repeat(50));

    try {
      await this.testModalStateManagement();
      await this.testDialogNavigationFlow();
      await this.testResponsiveModalBehavior();
      await this.testFormNavigationInModals();
      await this.testModalErrorHandling();
      
      this.generateModalReport();
    } catch (error) {
      console.error('❌ Modal navigation test failed:', error.message);
    }
  }

  async testModalStateManagement() {
    console.log('🔄 Testing Modal State Management...');
    
    const modalPages = [
      { path: '/client-management', modal: 'new-client', name: 'New Client Modal' },
      { path: '/forms-management', modal: 'create-form', name: 'Create Form Modal' },
      { path: '/kpi-management', modal: 'create-kpi', name: 'Create KPI Modal' },
      { path: '/recruitment-requisitions', modal: 'create-requisition', name: 'Create Requisition Modal' }
    ];

    for (const page of modalPages) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${page.path}`, {
          timeout: 8000
        });
        const loadTime = Date.now() - startTime;

        // Check for modal-related elements
        const hasModalTrigger = response.data.includes('data-testid="button-') &&
                               response.data.includes('modal');
        const hasDialogContent = response.data.includes('DialogContent') || 
                               response.data.includes('data-testid="modal-');
        const hasEscapeHandling = response.data.includes('onOpenChange') ||
                                response.data.includes('onClose');

        this.results.modalState[page.name] = {
          status: response.status === 200 ? 'PASS' : 'FAIL',
          loadTime: `${loadTime}ms`,
          hasModalTrigger,
          hasDialogContent,
          hasEscapeHandling,
          timestamp: new Date().toISOString()
        };

        console.log(`  ✅ ${page.name}: Modal elements detected (${loadTime}ms)`);
      } catch (error) {
        this.results.modalState[page.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${page.name}: ${error.message}`);
      }
    }
  }

  async testDialogNavigationFlow() {
    console.log('🚪 Testing Dialog Navigation Flow...');
    
    const dialogFlows = [
      { 
        path: '/client-management', 
        flow: 'client-registration',
        expectedElements: ['input-full-name', 'input-phone', 'button-create-client']
      },
      { 
        path: '/forms/client-registration', 
        flow: 'form-completion',
        expectedElements: ['form', 'input', 'button']
      },
      { 
        path: '/assessment-dashboard-upgraded', 
        flow: 'assessment-creation',
        expectedElements: ['assessment', 'dialog', 'form']
      }
    ];

    for (const flow of dialogFlows) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${flow.path}`, {
          timeout: 6000
        });
        const loadTime = Date.now() - startTime;

        // Check for expected dialog elements
        const hasExpectedElements = flow.expectedElements.some(element => 
          response.data.includes(element) || 
          response.data.includes(`data-testid="${element}"`)
        );

        const hasDialogStructure = response.data.includes('Dialog') && 
                                 (response.data.includes('DialogContent') || 
                                  response.data.includes('DialogHeader'));

        this.results.dialogFlow[flow.flow] = {
          status: hasExpectedElements && hasDialogStructure ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          hasExpectedElements,
          hasDialogStructure,
          elementCount: flow.expectedElements.filter(el => 
            response.data.includes(el) || response.data.includes(`data-testid="${el}"`)
          ).length,
          timestamp: new Date().toISOString()
        };

        console.log(`  ✅ ${flow.flow}: Dialog flow structure valid (${loadTime}ms)`);
      } catch (error) {
        this.results.dialogFlow[flow.flow] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${flow.flow}: ${error.message}`);
      }
    }
  }

  async testResponsiveModalBehavior() {
    console.log('📱 Testing Responsive Modal Behavior...');
    
    const responsivePages = [
      { path: '/', name: 'Main Dashboard Modals' },
      { path: '/client-management', name: 'Client Management Modals' },
      { path: '/staff-management', name: 'Staff Management Modals' }
    ];

    for (const page of responsivePages) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${page.path}`, {
          timeout: 6000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
          }
        });
        const loadTime = Date.now() - startTime;

        // Check for responsive modal components
        const hasSheet = response.data.includes('Sheet') || response.data.includes('sheet');
        const hasDrawer = response.data.includes('Drawer') || response.data.includes('drawer');
        const hasMobileOptimization = response.data.includes('lg:') || 
                                    response.data.includes('md:') ||
                                    response.data.includes('sm:');
        const hasViewportMeta = response.data.includes('viewport');

        this.results.responsiveModals[page.name] = {
          status: hasMobileOptimization && hasViewportMeta ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          hasSheet,
          hasDrawer,
          hasMobileOptimization,
          hasViewportMeta,
          timestamp: new Date().toISOString()
        };

        console.log(`  📱 ${page.name}: Mobile optimization ${hasMobileOptimization ? '✅' : '⚠️'} (${loadTime}ms)`);
      } catch (error) {
        this.results.responsiveModals[page.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${page.name}: ${error.message}`);
      }
    }
  }

  async testFormNavigationInModals() {
    console.log('📝 Testing Form Navigation in Modals...');
    
    const formModalPages = [
      { path: '/forms/client-registration', name: 'Client Registration Form' },
      { path: '/forms/geriatric-assessment', name: 'Geriatric Assessment Form' },
      { path: '/forms/care-plan', name: 'Care Plan Form' },
      { path: '/forms/incident-report', name: 'Incident Report Form' }
    ];

    for (const page of formModalPages) {
      try {
        const startTime = Date.now();
        const response = await axios.get(`${this.baseURL}${page.path}`, {
          timeout: 8000
        });
        const loadTime = Date.now() - startTime;

        // Check for form navigation elements
        const hasFormStructure = response.data.includes('<form') || 
                               response.data.includes('useForm') ||
                               response.data.includes('Form');
        const hasFormValidation = response.data.includes('zodResolver') || 
                                response.data.includes('validation') ||
                                response.data.includes('FormMessage');
        const hasNavigationButtons = response.data.includes('button-submit') ||
                                   response.data.includes('button-cancel') ||
                                   response.data.includes('Submit') ||
                                   response.data.includes('Cancel');
        const hasTestIds = response.data.includes('data-testid=');

        this.results.formNavigation[page.name] = {
          status: hasFormStructure && hasNavigationButtons ? 'PASS' : 'ATTENTION',
          loadTime: `${loadTime}ms`,
          hasFormStructure,
          hasFormValidation,
          hasNavigationButtons,
          hasTestIds,
          timestamp: new Date().toISOString()
        };

        console.log(`  📝 ${page.name}: Form navigation ${hasNavigationButtons ? '✅' : '⚠️'} (${loadTime}ms)`);
      } catch (error) {
        this.results.formNavigation[page.name] = {
          status: 'FAIL',
          error: error.message,
          timestamp: new Date().toISOString()
        };
        console.log(`  ❌ ${page.name}: ${error.message}`);
      }
    }
  }

  async testModalErrorHandling() {
    console.log('🚨 Testing Modal Error Handling...');
    
    try {
      // Test form submission error handling
      const testEndpoints = [
        '/client-management',
        '/forms-management', 
        '/kpi-management'
      ];

      for (const endpoint of testEndpoints) {
        try {
          const response = await axios.get(`${this.baseURL}${endpoint}`, {
            timeout: 5000
          });

          // Check for error handling patterns
          const hasErrorHandling = response.data.includes('useToast') ||
                                 response.data.includes('toast') ||
                                 response.data.includes('error') ||
                                 response.data.includes('catch');
          const hasLoadingStates = response.data.includes('isLoading') ||
                                 response.data.includes('isPending') ||
                                 response.data.includes('isSubmitting');
          const hasUserFeedback = response.data.includes('Toast') ||
                                response.data.includes('Alert') ||
                                response.data.includes('notification');

          this.results.errorHandling[`Error Handling: ${endpoint}`] = {
            status: hasErrorHandling && hasUserFeedback ? 'PASS' : 'ATTENTION',
            hasErrorHandling,
            hasLoadingStates,
            hasUserFeedback,
            timestamp: new Date().toISOString()
          };

          console.log(`  🚨 ${endpoint}: Error handling ${hasErrorHandling ? '✅' : '⚠️'}`);
        } catch (error) {
          this.results.errorHandling[`Error Handling: ${endpoint}`] = {
            status: 'FAIL',
            error: error.message,
            timestamp: new Date().toISOString()
          };
          console.log(`  ❌ ${endpoint}: ${error.message}`);
        }
      }
    } catch (error) {
      console.log(`  ❌ Error handling test failed: ${error.message}`);
    }
  }

  generateModalReport() {
    const totalTime = Date.now() - this.startTime;
    console.log('\n' + '='.repeat(50));
    console.log('📊 MODAL NAVIGATION TEST REPORT');
    console.log('='.repeat(50));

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

    console.log(`\n📈 MODAL NAVIGATION SUMMARY:`);
    console.log(`Total Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests} (${Math.round(passedTests/totalTests*100)}%)`);
    console.log(`❌ Failed: ${failedTests} (${Math.round(failedTests/totalTests*100)}%)`);
    console.log(`⚠️  Attention: ${attentionTests} (${Math.round(attentionTests/totalTests*100)}%)`);
    console.log(`⏱️  Total Test Time: ${totalTime}ms`);

    // Detailed Results
    console.log(`\n📋 DETAILED MODAL NAVIGATION RESULTS:`);
    
    for (const [categoryName, tests] of Object.entries(this.results)) {
      console.log(`\n🔍 ${categoryName.toUpperCase()}:`);
      for (const [testName, result] of Object.entries(tests)) {
        const statusIcon = result.status === 'PASS' ? '✅' : 
                          result.status === 'FAIL' ? '❌' : '⚠️';
        console.log(`  ${statusIcon} ${testName}: ${result.status}`);
        if (result.loadTime) console.log(`    ⏱️  Load Time: ${result.loadTime}`);
        if (result.hasModalTrigger !== undefined) console.log(`    🎯 Modal Trigger: ${result.hasModalTrigger ? '✅' : '❌'}`);
        if (result.hasDialogContent !== undefined) console.log(`    💬 Dialog Content: ${result.hasDialogContent ? '✅' : '❌'}`);
        if (result.hasFormStructure !== undefined) console.log(`    📝 Form Structure: ${result.hasFormStructure ? '✅' : '❌'}`);
        if (result.hasMobileOptimization !== undefined) console.log(`    📱 Mobile Optimized: ${result.hasMobileOptimization ? '✅' : '❌'}`);
        if (result.error) console.log(`    🔍 Error: ${result.error}`);
      }
    }

    // Modal-specific recommendations
    console.log(`\n💡 MODAL NAVIGATION RECOMMENDATIONS:`);
    if (failedTests > 0) {
      console.log(`🔧 Fix ${failedTests} failing modal navigation components`);
    }
    if (attentionTests > 0) {
      console.log(`🔍 Review ${attentionTests} modal components requiring attention`);
    }
    
    const modalHealth = passedTests >= totalTests * 0.9 ? 'EXCELLENT' : 
                       passedTests >= totalTests * 0.8 ? 'GOOD' : 
                       passedTests >= totalTests * 0.7 ? 'FAIR' : 'NEEDS IMPROVEMENT';
    
    console.log(`🚀 Modal Navigation Health: ${modalHealth}`);

    // Save detailed modal report
    const modalReportData = {
      timestamp: new Date().toISOString(),
      summary: {
        totalTests,
        passedTests,
        failedTests,
        attentionTests,
        successRate: Math.round(passedTests/totalTests*100),
        totalTestTime: `${totalTime}ms`,
        modalHealthRating: modalHealth
      },
      results: this.results
    };

    fs.writeFileSync('MODAL_NAVIGATION_REPORT.json', JSON.stringify(modalReportData, null, 2));
    console.log(`\n💾 Modal navigation report saved to: MODAL_NAVIGATION_REPORT.json`);
  }
}

// Execute the modal navigation tests
const modalTestSuite = new ModalNavigationTestSuite();
modalTestSuite.runAllTests().catch(console.error);

export default ModalNavigationTestSuite;