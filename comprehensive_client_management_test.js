#!/usr/bin/env node
/**
 * Comprehensive Client Management System Testing Suite
 * Tests all aspects of client management for deployment readiness
 */

const puppeteer = require('puppeteer');
const fs = require('fs');

class ClientManagementTester {
  constructor() {
    this.browser = null;
    this.page = null;
    this.baseUrl = 'http://localhost:5000';
    this.testResults = [];
    this.startTime = Date.now();
  }

  log(message, status = 'INFO') {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${status}] ${message}`;
    console.log(logMessage);
    this.testResults.push({ timestamp, status, message });
  }

  async init() {
    this.log('Initializing browser for testing...');
    this.browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu'
      ]
    });
    this.page = await this.browser.newPage();
    
    // Set up error handling
    this.page.on('console', msg => {
      if (msg.type() === 'error') {
        this.log(`Console error: ${msg.text()}`, 'ERROR');
      }
    });
    
    this.page.on('pageerror', error => {
      this.log(`Page error: ${error.message}`, 'ERROR');
    });

    // Set viewport and user agent
    await this.page.setViewport({ width: 1200, height: 800 });
    await this.page.setUserAgent('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36');
  }

  async testApiEndpoints() {
    this.log('=== Testing API Endpoints ===');
    
    const tests = [
      {
        name: 'GET /api/clients',
        method: 'GET',
        url: '/api/clients',
        headers: { 'X-Demo-Role': 'district-manager' },
        expectedStatus: 200
      },
      {
        name: 'GET /api/dashboard/metrics',
        method: 'GET',
        url: '/api/dashboard/metrics',
        headers: { 'X-Demo-Role': 'district-manager' },
        expectedStatus: 200
      },
      {
        name: 'GET /api/forms',
        method: 'GET',
        url: '/api/forms',
        headers: { 'X-Demo-Role': 'district-manager' },
        expectedStatus: 200
      },
      {
        name: 'GET /api/auth/csrf-token',
        method: 'GET',
        url: '/api/auth/csrf-token',
        headers: { 'X-Demo-Role': 'district-manager' },
        expectedStatus: 200
      }
    ];

    for (const test of tests) {
      try {
        const response = await this.page.evaluate(async (testConfig) => {
          const res = await fetch(testConfig.url, {
            method: testConfig.method,
            headers: testConfig.headers,
            credentials: 'include'
          });
          return {
            status: res.status,
            data: await res.json()
          };
        }, test);

        if (response.status === test.expectedStatus) {
          this.log(`✅ ${test.name}: PASSED (Status: ${response.status})`, 'PASS');
        } else {
          this.log(`❌ ${test.name}: FAILED (Expected: ${test.expectedStatus}, Got: ${response.status})`, 'FAIL');
        }
      } catch (error) {
        this.log(`❌ ${test.name}: ERROR - ${error.message}`, 'ERROR');
      }
    }
  }

  async testClientManagementPage() {
    this.log('=== Testing Client Management Page ===');
    
    try {
      // Navigate to client management page
      this.log('Navigating to client management page...');
      await this.page.goto(`${this.baseUrl}/client-management`, { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });

      // Wait for page to load
      await this.page.waitForSelector('body', { timeout: 10000 });
      
      // Check if page loaded successfully
      const title = await this.page.title();
      this.log(`Page title: ${title}`);

      // Test page elements
      const pageElements = [
        { selector: '[data-testid="button-add-client"]', name: 'Add Client Button' },
        { selector: '[data-testid="input-search"]', name: 'Search Input' },
        { selector: '[data-testid="select-status-filter"]', name: 'Status Filter' },
        { selector: '.client-card, .client-row', name: 'Client Cards/Rows' }
      ];

      for (const element of pageElements) {
        try {
          const exists = await this.page.$(element.selector) !== null;
          if (exists) {
            this.log(`✅ ${element.name}: Found`, 'PASS');
          } else {
            this.log(`❌ ${element.name}: Not found (${element.selector})`, 'FAIL');
          }
        } catch (error) {
          this.log(`❌ ${element.name}: Error checking - ${error.message}`, 'ERROR');
        }
      }

      // Test search functionality
      await this.testSearchFunctionality();
      
      // Test view mode switching
      await this.testViewModeSwitching();

    } catch (error) {
      this.log(`❌ Client Management Page: Navigation failed - ${error.message}`, 'ERROR');
    }
  }

  async testSearchFunctionality() {
    this.log('Testing search functionality...');
    
    try {
      const searchInput = await this.page.$('[data-testid="input-search"], input[placeholder*="search"], input[placeholder*="Search"]');
      if (searchInput) {
        await searchInput.type('Lakshmi');
        await this.page.waitForTimeout(1000); // Wait for search to process
        this.log('✅ Search functionality: Basic typing works', 'PASS');
        
        // Clear search
        await searchInput.click({ clickCount: 3 });
        await searchInput.press('Backspace');
      } else {
        this.log('❌ Search functionality: Search input not found', 'FAIL');
      }
    } catch (error) {
      this.log(`❌ Search functionality: Error - ${error.message}`, 'ERROR');
    }
  }

  async testViewModeSwitching() {
    this.log('Testing view mode switching...');
    
    try {
      // Look for view toggle buttons
      const viewToggleSelectors = [
        '[data-testid="button-view-cards"]',
        '[data-testid="button-view-table"]',
        'button[title*="Card"], button[title*="Table"]',
        'button:has-text("Cards"), button:has-text("Table")'
      ];

      let toggleFound = false;
      for (const selector of viewToggleSelectors) {
        const toggle = await this.page.$(selector);
        if (toggle) {
          await toggle.click();
          await this.page.waitForTimeout(500);
          this.log('✅ View mode switching: Toggle clicked successfully', 'PASS');
          toggleFound = true;
          break;
        }
      }

      if (!toggleFound) {
        this.log('❌ View mode switching: No toggle buttons found', 'FAIL');
      }
    } catch (error) {
      this.log(`❌ View mode switching: Error - ${error.message}`, 'ERROR');
    }
  }

  async testNewClientModal() {
    this.log('=== Testing New Client Modal ===');
    
    try {
      // Find and click the add client button
      const addButtons = [
        '[data-testid="button-add-client"]',
        'button:has-text("Add Client")',
        'button:has-text("New Client")',
        'button[title*="Add"], button[title*="Create"]'
      ];

      let modalOpened = false;
      for (const selector of addButtons) {
        const button = await this.page.$(selector);
        if (button) {
          this.log(`Found add client button: ${selector}`);
          await button.click();
          await this.page.waitForTimeout(1000);
          
          // Check if modal opened
          const modal = await this.page.$('[data-testid="modal-new-client"], .dialog-content, .modal');
          if (modal) {
            this.log('✅ New Client Modal: Modal opened successfully', 'PASS');
            modalOpened = true;
            break;
          }
        }
      }

      if (!modalOpened) {
        this.log('❌ New Client Modal: Could not open modal', 'FAIL');
        return;
      }

      // Test form fields
      await this.testClientFormFields();
      
      // Test form validation
      await this.testClientFormValidation();

    } catch (error) {
      this.log(`❌ New Client Modal: Error - ${error.message}`, 'ERROR');
    }
  }

  async testClientFormFields() {
    this.log('Testing client form fields...');
    
    const formFields = [
      { testId: 'input-full-name', placeholder: 'full name', required: true },
      { testId: 'input-phone', placeholder: 'phone', required: true },
      { testId: 'input-email', placeholder: 'email', required: false },
      { testId: 'input-address', placeholder: 'address', required: true },
      { testId: 'input-postcode', placeholder: 'postcode', required: true }
    ];

    for (const field of formFields) {
      try {
        const input = await this.page.$(`[data-testid="${field.testId}"], input[placeholder*="${field.placeholder}"]`);
        if (input) {
          // Test typing in the field
          await input.type(`Test ${field.placeholder}`);
          this.log(`✅ Form Field ${field.testId}: Input works`, 'PASS');
          
          // Clear the field
          await input.click({ clickCount: 3 });
          await input.press('Backspace');
        } else {
          this.log(`❌ Form Field ${field.testId}: Not found`, 'FAIL');
        }
      } catch (error) {
        this.log(`❌ Form Field ${field.testId}: Error - ${error.message}`, 'ERROR');
      }
    }
  }

  async testClientFormValidation() {
    this.log('Testing client form validation...');
    
    try {
      // Try to submit empty form
      const submitButton = await this.page.$('[data-testid="button-submit"], button[type="submit"], button:has-text("Create"), button:has-text("Save")');
      if (submitButton) {
        await submitButton.click();
        await this.page.waitForTimeout(1000);
        
        // Check for validation errors
        const errorMessages = await this.page.$$('.text-red-500, .text-destructive, .error-message');
        if (errorMessages.length > 0) {
          this.log('✅ Form Validation: Validation errors shown for empty form', 'PASS');
        } else {
          this.log('❌ Form Validation: No validation errors shown', 'FAIL');
        }
      } else {
        this.log('❌ Form Validation: Submit button not found', 'FAIL');
      }

      // Test valid form submission
      await this.testValidFormSubmission();

    } catch (error) {
      this.log(`❌ Form Validation: Error - ${error.message}`, 'ERROR');
    }
  }

  async testValidFormSubmission() {
    this.log('Testing valid form submission...');
    
    try {
      // Fill form with valid data
      const testData = {
        'input-full-name': 'Test Client Browser',
        'input-phone': '9876543210',
        'input-email': 'test@example.com',
        'input-address': 'Test Address Mumbai',
        'input-postcode': '400001',
        'input-emergency-contact': 'Test Emergency',
        'input-emergency-phone': '9876543211'
      };

      for (const [testId, value] of Object.entries(testData)) {
        const input = await this.page.$(`[data-testid="${testId}"]`);
        if (input) {
          await input.click({ clickCount: 3 });
          await input.type(value);
        }
      }

      // Submit form
      const submitButton = await this.page.$('[data-testid="button-submit"], button[type="submit"]');
      if (submitButton) {
        await submitButton.click();
        await this.page.waitForTimeout(2000);
        
        // Check for success message or modal close
        const successIndicators = await this.page.$$('.toast-success, .alert-success, [data-testid="success-message"]');
        const modalStillOpen = await this.page.$('[data-testid="modal-new-client"]');
        
        if (successIndicators.length > 0 || !modalStillOpen) {
          this.log('✅ Valid Form Submission: Form submitted successfully', 'PASS');
        } else {
          this.log('❌ Valid Form Submission: No success indication', 'FAIL');
        }
      }
    } catch (error) {
      this.log(`❌ Valid Form Submission: Error - ${error.message}`, 'ERROR');
    }
  }

  async testClientTableComponent() {
    this.log('=== Testing Client Table Component ===');
    
    try {
      // Navigate back to client management if not there
      await this.page.goto(`${this.baseUrl}/client-management`, { waitUntil: 'networkidle2' });
      await this.page.waitForTimeout(2000);

      // Test table view
      const tableElements = [
        'table',
        '[data-testid="client-table"]',
        '.client-table',
        'tbody tr'
      ];

      let tableFound = false;
      for (const selector of tableElements) {
        const element = await this.page.$(selector);
        if (element) {
          this.log(`✅ Client Table: Found table element (${selector})`, 'PASS');
          tableFound = true;
          break;
        }
      }

      if (!tableFound) {
        this.log('❌ Client Table: No table elements found', 'FAIL');
      }

      // Test client actions
      await this.testClientActions();

    } catch (error) {
      this.log(`❌ Client Table Component: Error - ${error.message}`, 'ERROR');
    }
  }

  async testClientActions() {
    this.log('Testing client actions...');
    
    try {
      const actionButtons = await this.page.$$('[data-testid*="button-"], .btn, button');
      if (actionButtons.length > 0) {
        this.log(`✅ Client Actions: Found ${actionButtons.length} action buttons`, 'PASS');
        
        // Test clicking first action button (if safe)
        const firstButton = actionButtons[0];
        const buttonText = await firstButton.evaluate(el => el.textContent);
        this.log(`Testing action button: ${buttonText}`);
        
        // Only click if it's a safe action (view, edit, not delete)
        if (buttonText && !buttonText.toLowerCase().includes('delete')) {
          await firstButton.click();
          await this.page.waitForTimeout(1000);
          this.log('✅ Client Actions: Action button click works', 'PASS');
        }
      } else {
        this.log('❌ Client Actions: No action buttons found', 'FAIL');
      }
    } catch (error) {
      this.log(`❌ Client Actions: Error - ${error.message}`, 'ERROR');
    }
  }

  async testClientRegistrationForm() {
    this.log('=== Testing Client Registration Form ===');
    
    try {
      // Navigate to client registration form
      await this.page.goto(`${this.baseUrl}/forms/client-registration`, { 
        waitUntil: 'networkidle2',
        timeout: 30000 
      });

      await this.page.waitForTimeout(2000);

      // Check if registration form loaded
      const formElements = [
        'form',
        '[data-testid="form-client-registration"]',
        'input[data-testid="input-client-name"]',
        'input[data-testid="input-enquirer-name"]'
      ];

      let formFound = false;
      for (const selector of formElements) {
        const element = await this.page.$(selector);
        if (element) {
          this.log(`✅ Client Registration Form: Found form element (${selector})`, 'PASS');
          formFound = true;
          break;
        }
      }

      if (!formFound) {
        this.log('❌ Client Registration Form: Form not found or not accessible', 'FAIL');
      }

    } catch (error) {
      this.log(`❌ Client Registration Form: Error - ${error.message}`, 'ERROR');
    }
  }

  async testDataValidation() {
    this.log('=== Testing Data Validation ===');
    
    try {
      // Navigate back to client management
      await this.page.goto(`${this.baseUrl}/client-management`, { waitUntil: 'networkidle2' });
      
      // Test phone number validation
      await this.testPhoneValidation();
      
      // Test required field validation
      await this.testRequiredFieldValidation();

    } catch (error) {
      this.log(`❌ Data Validation: Error - ${error.message}`, 'ERROR');
    }
  }

  async testPhoneValidation() {
    this.log('Testing phone number validation...');
    
    try {
      // Open new client modal
      const addButton = await this.page.$('[data-testid="button-add-client"], button:has-text("Add Client")');
      if (addButton) {
        await addButton.click();
        await this.page.waitForTimeout(1000);

        const phoneInput = await this.page.$('[data-testid="input-phone"], input[placeholder*="phone"]');
        if (phoneInput) {
          // Test invalid phone number
          await phoneInput.type('123');
          await this.page.waitForTimeout(500);
          
          // Try to submit to trigger validation
          const submitButton = await this.page.$('[data-testid="button-submit"], button[type="submit"]');
          if (submitButton) {
            await submitButton.click();
            await this.page.waitForTimeout(1000);
            
            // Check for phone validation error
            const phoneError = await this.page.$('text="phone", text="invalid", .error-message');
            if (phoneError) {
              this.log('✅ Phone Validation: Invalid phone number rejected', 'PASS');
            } else {
              this.log('❌ Phone Validation: Invalid phone number not caught', 'FAIL');
            }
          }
        }
      }
    } catch (error) {
      this.log(`❌ Phone Validation: Error - ${error.message}`, 'ERROR');
    }
  }

  async testRequiredFieldValidation() {
    this.log('Testing required field validation...');
    
    try {
      // Clear all fields and try to submit
      const requiredFields = ['input-full-name', 'input-phone', 'input-address', 'input-postcode'];
      
      for (const fieldId of requiredFields) {
        const input = await this.page.$(`[data-testid="${fieldId}"]`);
        if (input) {
          await input.click({ clickCount: 3 });
          await input.press('Backspace');
        }
      }

      const submitButton = await this.page.$('[data-testid="button-submit"], button[type="submit"]');
      if (submitButton) {
        await submitButton.click();
        await this.page.waitForTimeout(1000);
        
        const errorMessages = await this.page.$$('.text-red-500, .text-destructive, .error-message');
        if (errorMessages.length > 0) {
          this.log(`✅ Required Field Validation: ${errorMessages.length} validation errors shown`, 'PASS');
        } else {
          this.log('❌ Required Field Validation: No validation errors shown', 'FAIL');
        }
      }
    } catch (error) {
      this.log(`❌ Required Field Validation: Error - ${error.message}`, 'ERROR');
    }
  }

  async testResponsiveDesign() {
    this.log('=== Testing Responsive Design ===');
    
    try {
      const viewports = [
        { width: 1920, height: 1080, name: 'Desktop Large' },
        { width: 1366, height: 768, name: 'Desktop Standard' },
        { width: 768, height: 1024, name: 'Tablet' },
        { width: 375, height: 667, name: 'Mobile' }
      ];

      for (const viewport of viewports) {
        await this.page.setViewport(viewport);
        await this.page.reload({ waitUntil: 'networkidle2' });
        await this.page.waitForTimeout(1000);

        // Check if page renders properly
        const body = await this.page.$('body');
        if (body) {
          const isVisible = await body.isIntersectingViewport();
          if (isVisible) {
            this.log(`✅ Responsive Design ${viewport.name}: Page renders correctly`, 'PASS');
          } else {
            this.log(`❌ Responsive Design ${viewport.name}: Page rendering issues`, 'FAIL');
          }
        }
      }

      // Reset viewport
      await this.page.setViewport({ width: 1200, height: 800 });
    } catch (error) {
      this.log(`❌ Responsive Design: Error - ${error.message}`, 'ERROR');
    }
  }

  async generateReport() {
    const endTime = Date.now();
    const duration = (endTime - this.startTime) / 1000;
    
    const summary = {
      totalTests: this.testResults.length,
      passed: this.testResults.filter(r => r.status === 'PASS').length,
      failed: this.testResults.filter(r => r.status === 'FAIL').length,
      errors: this.testResults.filter(r => r.status === 'ERROR').length,
      duration: `${duration}s`,
      timestamp: new Date().toISOString()
    };

    const report = {
      summary,
      details: this.testResults,
      recommendations: this.generateRecommendations()
    };

    // Write report to file
    fs.writeFileSync('CLIENT_MANAGEMENT_TEST_REPORT.json', JSON.stringify(report, null, 2));
    
    this.log('=== TEST SUMMARY ===');
    this.log(`Total Tests: ${summary.totalTests}`);
    this.log(`Passed: ${summary.passed}`);
    this.log(`Failed: ${summary.failed}`);
    this.log(`Errors: ${summary.errors}`);
    this.log(`Duration: ${summary.duration}`);
    this.log(`Success Rate: ${((summary.passed / summary.totalTests) * 100).toFixed(1)}%`);

    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    const failedTests = this.testResults.filter(r => r.status === 'FAIL');
    const errorTests = this.testResults.filter(r => r.status === 'ERROR');

    if (failedTests.length > 0) {
      recommendations.push(`Address ${failedTests.length} failed test cases to improve system reliability`);
    }

    if (errorTests.length > 0) {
      recommendations.push(`Fix ${errorTests.length} error conditions that could impact user experience`);
    }

    if (failedTests.some(t => t.message.includes('validation'))) {
      recommendations.push('Strengthen form validation to prevent invalid data submission');
    }

    if (failedTests.some(t => t.message.includes('modal'))) {
      recommendations.push('Improve modal functionality for better user interaction');
    }

    if (errorTests.some(t => t.message.includes('API'))) {
      recommendations.push('Investigate API connectivity and error handling');
    }

    return recommendations;
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
    }
  }

  async runAllTests() {
    try {
      await this.init();
      
      this.log('🚀 Starting comprehensive client management system testing...');
      
      await this.testApiEndpoints();
      await this.testClientManagementPage();
      await this.testNewClientModal();
      await this.testClientTableComponent();
      await this.testClientRegistrationForm();
      await this.testDataValidation();
      await this.testResponsiveDesign();
      
      const report = await this.generateReport();
      
      this.log('✅ Testing completed! Report saved to CLIENT_MANAGEMENT_TEST_REPORT.json');
      
      return report;
    } catch (error) {
      this.log(`❌ Testing failed: ${error.message}`, 'ERROR');
      throw error;
    } finally {
      await this.cleanup();
    }
  }
}

// Run tests if this script is executed directly
if (require.main === module) {
  const tester = new ClientManagementTester();
  tester.runAllTests()
    .then(report => {
      console.log('\n🎉 Client Management System Testing Complete!');
      process.exit(report.summary.failed === 0 ? 0 : 1);
    })
    .catch(error => {
      console.error('\n💥 Testing failed:', error.message);
      process.exit(1);
    });
}

module.exports = ClientManagementTester;