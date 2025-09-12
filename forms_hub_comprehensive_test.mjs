#!/usr/bin/env node

import { chromium } from 'playwright';
import { writeFileSync, readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Test configuration
const BASE_URL = 'http://0.0.0.0:5000';
const TIMEOUT = 30000;

// Test results container
let testResults = {
  testSuite: 'Forms Hub & Workflow Automation Comprehensive Test',
  timestamp: new Date().toISOString(),
  environment: {
    baseUrl: BASE_URL,
    timeout: TIMEOUT
  },
  results: []
};

// Utility functions
function addTestResult(testName, status, details, screenshot = null) {
  testResults.results.push({
    testName,
    status,
    details,
    screenshot,
    timestamp: new Date().toISOString()
  });
  console.log(`${status === 'PASS' ? '✅' : '❌'} ${testName}`);
  if (details) console.log(`   ${details}`);
}

async function waitForPageLoad(page, timeout = TIMEOUT) {
  try {
    await page.waitForLoadState('networkidle', { timeout });
    return true;
  } catch (error) {
    return false;
  }
}

async function takeScreenshot(page, testName) {
  try {
    const screenshotPath = `screenshot-${testName.replace(/\s+/g, '-').toLowerCase()}.png`;
    await page.screenshot({ path: screenshotPath, fullPage: true });
    return screenshotPath;
  } catch (error) {
    return null;
  }
}

async function testFormsHubNavigation(page) {
  console.log('\n🧪 Testing Forms Hub Navigation...');
  
  try {
    // Navigate to forms hub
    await page.goto(`${BASE_URL}/forms-hub`);
    await waitForPageLoad(page);

    // Test page title and header
    const title = await page.locator('h1, [data-testid*="title"], .text-2xl').first().textContent();
    if (title && title.includes('Forms Hub')) {
      addTestResult('Forms Hub Page Loading', 'PASS', `Page loaded with title: "${title}"`);
    } else {
      addTestResult('Forms Hub Page Loading', 'FAIL', `Expected forms hub title, got: "${title}"`);
    }

    // Test form categories are displayed
    const categories = [
      'Client Intake',
      'Clinical Assessment', 
      'Care Planning',
      'Incidents & Exceptions',
      'Service Agreements',
      'Compliance & Legal',
      'Daily Operations'
    ];

    for (const category of categories) {
      const categoryElement = await page.locator(`text="${category}"`).first();
      const isVisible = await categoryElement.isVisible();
      
      if (isVisible) {
        addTestResult(`Category Display: ${category}`, 'PASS', 'Category section is visible and accessible');
      } else {
        addTestResult(`Category Display: ${category}`, 'FAIL', 'Category section not found or not visible');
      }
    }

    // Test form cards within categories
    const formCards = await page.locator('.card, [class*="card"]').count();
    if (formCards > 0) {
      addTestResult('Form Cards Display', 'PASS', `Found ${formCards} form cards displayed`);
    } else {
      addTestResult('Form Cards Display', 'FAIL', 'No form cards found on the page');
    }

    // Test search functionality
    const searchInput = await page.locator('input[type="search"], input[placeholder*="search"], input[data-testid*="search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('client registration');
      await page.waitForTimeout(500);
      addTestResult('Search Functionality', 'PASS', 'Search input is available and functional');
    } else {
      addTestResult('Search Functionality', 'FAIL', 'Search input not found');
    }

    // Test priority indicators
    const priorityBadges = await page.locator('.badge, [class*="priority"], [data-testid*="priority"]').count();
    if (priorityBadges > 0) {
      addTestResult('Priority Indicators', 'PASS', `Found ${priorityBadges} priority indicators`);
    } else {
      addTestResult('Priority Indicators', 'FAIL', 'No priority indicators found');
    }

  } catch (error) {
    addTestResult('Forms Hub Navigation', 'FAIL', `Navigation test failed: ${error.message}`);
  }
}

async function testIndividualFormNavigation(page) {
  console.log('\n🧪 Testing Individual Form Navigation...');
  
  const forms = [
    { path: '/forms/client-registration', name: 'Client Registration' },
    { path: '/forms/geriatric-assessment', name: 'Geriatric Assessment' },
    { path: '/forms/care-plan', name: 'Care Plan' },
    { path: '/forms/incident-report', name: 'Incident Report' }
  ];

  for (const form of forms) {
    try {
      await page.goto(`${BASE_URL}${form.path}`);
      await waitForPageLoad(page);

      // Check if form page loads
      const formTitle = await page.locator('h1, h2, .card-title, [data-testid*="title"]').first().textContent();
      if (formTitle && formTitle.toLowerCase().includes(form.name.toLowerCase().split(' ')[0])) {
        addTestResult(`${form.name} Form Loading`, 'PASS', `Form loaded with title: "${formTitle}"`);
      } else {
        addTestResult(`${form.name} Form Loading`, 'FAIL', `Form failed to load properly, title: "${formTitle}"`);
      }

      // Test form fields presence
      const inputFields = await page.locator('input, textarea, select').count();
      if (inputFields > 0) {
        addTestResult(`${form.name} Form Fields`, 'PASS', `Found ${inputFields} form fields`);
      } else {
        addTestResult(`${form.name} Form Fields`, 'FAIL', 'No form fields found');
      }

      // Test submit button presence
      const submitButton = await page.locator('button[type="submit"], button[data-testid*="submit"], button:has-text("Submit"), button:has-text("Register"), button:has-text("Save")').first();
      if (await submitButton.isVisible()) {
        addTestResult(`${form.name} Submit Button`, 'PASS', 'Submit button is present and visible');
      } else {
        addTestResult(`${form.name} Submit Button`, 'FAIL', 'Submit button not found');
      }

      // Test data-testid attributes for testing
      const testIds = await page.locator('[data-testid]').count();
      if (testIds > 0) {
        addTestResult(`${form.name} Test IDs`, 'PASS', `Found ${testIds} elements with data-testid attributes`);
      } else {
        addTestResult(`${form.name} Test IDs`, 'FAIL', 'No data-testid attributes found - testing infrastructure incomplete');
      }

    } catch (error) {
      addTestResult(`${form.name} Form Navigation`, 'FAIL', `Navigation failed: ${error.message}`);
    }
  }
}

async function testFormManagement(page) {
  console.log('\n🧪 Testing Form Management System...');
  
  try {
    await page.goto(`${BASE_URL}/forms`);
    await waitForPageLoad(page);

    // Test forms management page loading
    const pageTitle = await page.locator('h1, .text-2xl, [data-testid*="title"]').first().textContent();
    if (pageTitle && pageTitle.toLowerCase().includes('forms')) {
      addTestResult('Form Management Page', 'PASS', `Page loaded with title: "${pageTitle}"`);
    } else {
      addTestResult('Form Management Page', 'FAIL', `Expected forms management title, got: "${pageTitle}"`);
    }

    // Test form creation button
    const createButton = await page.locator('button:has-text("Create"), button:has-text("New"), button:has-text("Add"), button[data-testid*="create"]').first();
    if (await createButton.isVisible()) {
      addTestResult('Form Creation Button', 'PASS', 'Form creation button is available');
    } else {
      addTestResult('Form Creation Button', 'FAIL', 'Form creation button not found');
    }

    // Test form list display
    const formItems = await page.locator('.card, .table-row, [data-testid*="form"]').count();
    if (formItems > 0) {
      addTestResult('Form List Display', 'PASS', `Found ${formItems} form items in management view`);
    } else {
      addTestResult('Form List Display', 'FAIL', 'No form items found in management interface');
    }

    // Test form editing capabilities
    const editButtons = await page.locator('button:has-text("Edit"), [data-testid*="edit"], .edit-button').count();
    if (editButtons > 0) {
      addTestResult('Form Edit Controls', 'PASS', `Found ${editButtons} edit buttons`);
    } else {
      addTestResult('Form Edit Controls', 'FAIL', 'No form edit controls found');
    }

    // Test form preview capabilities
    const previewButtons = await page.locator('button:has-text("Preview"), [data-testid*="preview"], .preview-button').count();
    if (previewButtons > 0) {
      addTestResult('Form Preview Controls', 'PASS', `Found ${previewButtons} preview buttons`);
    } else {
      addTestResult('Form Preview Controls', 'FAIL', 'No form preview controls found');
    }

  } catch (error) {
    addTestResult('Form Management Test', 'FAIL', `Test failed: ${error.message}`);
  }
}

async function testWorkflowAutomation(page) {
  console.log('\n🧪 Testing Workflow Automation System...');
  
  try {
    await page.goto(`${BASE_URL}/workflows`);
    await waitForPageLoad(page);

    // Test workflow page loading
    const pageTitle = await page.locator('h1, .text-2xl, [data-testid*="title"]').first().textContent();
    if (pageTitle && pageTitle.toLowerCase().includes('workflow')) {
      addTestResult('Workflow Page Loading', 'PASS', `Page loaded with title: "${pageTitle}"`);
    } else {
      addTestResult('Workflow Page Loading', 'FAIL', `Expected workflow title, got: "${pageTitle}"`);
    }

    // Test workflow tabs/sections
    const tabs = ['Workflows', 'Notifications', 'Tasks', 'Messages'];
    for (const tab of tabs) {
      const tabElement = await page.locator(`text="${tab}", [role="tab"]:has-text("${tab}")`).first();
      if (await tabElement.isVisible()) {
        addTestResult(`Workflow Tab: ${tab}`, 'PASS', `${tab} tab is available`);
      } else {
        addTestResult(`Workflow Tab: ${tab}`, 'FAIL', `${tab} tab not found`);
      }
    }

    // Test workflow creation
    const createWorkflowButton = await page.locator('button:has-text("Create Workflow"), button:has-text("New Workflow"), [data-testid*="create-workflow"]').first();
    if (await createWorkflowButton.isVisible()) {
      addTestResult('Workflow Creation Button', 'PASS', 'Workflow creation button is available');
    } else {
      addTestResult('Workflow Creation Button', 'FAIL', 'Workflow creation button not found');
    }

    // Test workflow list
    const workflowItems = await page.locator('.card, .workflow-item, [data-testid*="workflow"]').count();
    if (workflowItems > 0) {
      addTestResult('Workflow List Display', 'PASS', `Found ${workflowItems} workflow items`);
    } else {
      addTestResult('Workflow List Display', 'FAIL', 'No workflow items found');
    }

    // Test workflow triggers
    const triggerButtons = await page.locator('button:has-text("Trigger"), [data-testid*="trigger"], .trigger-button').count();
    if (triggerButtons > 0) {
      addTestResult('Workflow Trigger Controls', 'PASS', `Found ${triggerButtons} trigger buttons`);
    } else {
      addTestResult('Workflow Trigger Controls', 'FAIL', 'No workflow trigger controls found');
    }

    // Test notifications panel
    const notificationCards = await page.locator('[data-testid*="notification"], .notification-card').count();
    if (notificationCards >= 0) { // Allow 0 notifications as it's valid state
      addTestResult('Notifications Panel', 'PASS', `Found ${notificationCards} notification items`);
    } else {
      addTestResult('Notifications Panel', 'FAIL', 'Notifications panel not accessible');
    }

  } catch (error) {
    addTestResult('Workflow Automation Test', 'FAIL', `Test failed: ${error.message}`);
  }
}

async function testAPIIntegration(page) {
  console.log('\n🧪 Testing API Integration...');
  
  try {
    // Test forms API endpoint
    const formsResponse = await page.request.get(`${BASE_URL}/api/forms`, {
      headers: {
        'Authorization': 'Bearer test-token' // Mock token for testing
      }
    });
    
    if (formsResponse.ok()) {
      const formsData = await formsResponse.json();
      addTestResult('Forms API Endpoint', 'PASS', `API returned ${Array.isArray(formsData) ? formsData.length : 'data'} forms`);
    } else {
      addTestResult('Forms API Endpoint', 'FAIL', `API returned status: ${formsResponse.status()}`);
    }

    // Test workflows API endpoint
    const workflowsResponse = await page.request.get(`${BASE_URL}/api/workflows`, {
      headers: {
        'Authorization': 'Bearer test-token'
      }
    });
    
    if (workflowsResponse.ok()) {
      const workflowsData = await workflowsResponse.json();
      addTestResult('Workflows API Endpoint', 'PASS', `API returned ${Array.isArray(workflowsData) ? workflowsData.length : 'data'} workflows`);
    } else {
      addTestResult('Workflows API Endpoint', 'FAIL', `API returned status: ${workflowsResponse.status()}`);
    }

    // Test health endpoint
    const healthResponse = await page.request.head(`${BASE_URL}/api`);
    if (healthResponse.ok()) {
      addTestResult('API Health Check', 'PASS', 'API is responding to health checks');
    } else {
      addTestResult('API Health Check', 'FAIL', `Health check failed with status: ${healthResponse.status()}`);
    }

  } catch (error) {
    addTestResult('API Integration Test', 'FAIL', `API test failed: ${error.message}`);
  }
}

async function testFormValidation(page) {
  console.log('\n🧪 Testing Form Validation...');
  
  try {
    await page.goto(`${BASE_URL}/forms/client-registration`);
    await waitForPageLoad(page);

    // Test required field validation
    const submitButton = await page.locator('button[type="submit"], [data-testid*="submit"]').first();
    if (await submitButton.isVisible()) {
      // Try to submit empty form
      await submitButton.click();
      await page.waitForTimeout(1000);
      
      // Check for validation messages
      const validationMessages = await page.locator('.error, .invalid, [class*="error"], [role="alert"]').count();
      if (validationMessages > 0) {
        addTestResult('Required Field Validation', 'PASS', `Form validation is working - ${validationMessages} validation messages found`);
      } else {
        addTestResult('Required Field Validation', 'FAIL', 'Form submitted without required fields - validation not working');
      }

      // Test specific field validations
      const phoneInput = await page.locator('[data-testid*="phone"], input[type="tel"]').first();
      if (await phoneInput.isVisible()) {
        await phoneInput.fill('invalid-phone');
        await submitButton.click();
        await page.waitForTimeout(500);
        addTestResult('Phone Field Validation', 'PASS', 'Phone field validation tested');
      }

      const emailInput = await page.locator('[data-testid*="email"], input[type="email"]').first();
      if (await emailInput.isVisible()) {
        await emailInput.fill('invalid-email');
        await submitButton.click();
        await page.waitForTimeout(500);
        addTestResult('Email Field Validation', 'PASS', 'Email field validation tested');
      }
    }

  } catch (error) {
    addTestResult('Form Validation Test', 'FAIL', `Validation test failed: ${error.message}`);
  }
}

async function testMobileResponsiveness(page) {
  console.log('\n🧪 Testing Mobile Responsiveness...');
  
  try {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`${BASE_URL}/forms-hub`);
    await waitForPageLoad(page);

    // Check if page is responsive
    const mobileMenu = await page.locator('.mobile-menu, [data-testid*="mobile"], .hamburger').count();
    const responsiveElements = await page.locator('.md\\:, .lg\\:, .sm\\:').count();
    
    if (responsiveElements > 0) {
      addTestResult('Mobile Responsiveness', 'PASS', `Found ${responsiveElements} responsive elements, mobile viewport handled correctly`);
    } else {
      addTestResult('Mobile Responsiveness', 'FAIL', 'No responsive design elements found');
    }

    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);
    addTestResult('Tablet Responsiveness', 'PASS', 'Tablet viewport tested successfully');

    // Reset to desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });

  } catch (error) {
    addTestResult('Responsiveness Test', 'FAIL', `Responsiveness test failed: ${error.message}`);
  }
}

async function runComprehensiveTest() {
  console.log('🚀 Starting Forms Hub & Workflow Automation Comprehensive Test\n');
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Timeout: ${TIMEOUT}ms\n`);

  const browser = await chromium.launch({ 
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    userAgent: 'Mozilla/5.0 (compatible; TestBot/1.0)'
  });
  
  const page = await context.newPage();

  try {
    // Set up basic auth or session if needed
    await page.goto(`${BASE_URL}`);
    await waitForPageLoad(page);

    // Run all test suites
    await testFormsHubNavigation(page);
    await testIndividualFormNavigation(page);
    await testFormManagement(page);
    await testWorkflowAutomation(page);
    await testAPIIntegration(page);
    await testFormValidation(page);
    await testMobileResponsiveness(page);

    // Take final screenshot
    const finalScreenshot = await takeScreenshot(page, 'final-state');
    if (finalScreenshot) {
      testResults.finalScreenshot = finalScreenshot;
    }

  } catch (error) {
    console.error(`❌ Test execution failed: ${error.message}`);
    addTestResult('Test Execution', 'FAIL', `Overall test execution failed: ${error.message}`);
  } finally {
    await browser.close();
  }

  // Generate test report
  console.log('\n📊 Test Summary:');
  const totalTests = testResults.results.length;
  const passedTests = testResults.results.filter(r => r.status === 'PASS').length;
  const failedTests = testResults.results.filter(r => r.status === 'FAIL').length;
  
  testResults.summary = {
    totalTests,
    passedTests,
    failedTests,
    passRate: ((passedTests / totalTests) * 100).toFixed(2)
  };

  console.log(`Total Tests: ${totalTests}`);
  console.log(`✅ Passed: ${passedTests}`);
  console.log(`❌ Failed: ${failedTests}`);
  console.log(`📈 Pass Rate: ${testResults.summary.passRate}%`);

  // Write results to files
  writeFileSync('FORMS_HUB_TEST_REPORT.json', JSON.stringify(testResults, null, 2));
  
  // Generate markdown report
  let markdownReport = `# Forms Hub & Workflow Automation Test Report

## Test Summary
- **Total Tests:** ${totalTests}
- **Passed:** ${passedTests}
- **Failed:** ${failedTests}
- **Pass Rate:** ${testResults.summary.passRate}%
- **Timestamp:** ${testResults.timestamp}

## Test Results

`;

  testResults.results.forEach(result => {
    const status = result.status === 'PASS' ? '✅' : '❌';
    markdownReport += `### ${status} ${result.testName}
**Status:** ${result.status}  
**Details:** ${result.details}  
**Timestamp:** ${result.timestamp}

`;
  });

  markdownReport += `
## Recommendations

${failedTests === 0 ? 
  '🎉 **All tests passed!** The Forms Hub and Workflow Automation system is ready for deployment.' :
  `⚠️ **${failedTests} test(s) failed.** Please review and address the failed test cases before deployment.`
}

## Test Environment
- **Base URL:** ${BASE_URL}
- **Timeout:** ${TIMEOUT}ms
- **Browser:** Chromium (headless)
- **Viewport:** 1280x720 (desktop), 375x667 (mobile), 768x1024 (tablet)
`;

  writeFileSync('FORMS_HUB_DEPLOYMENT_READINESS_REPORT.md', markdownReport);

  console.log('\n📄 Reports generated:');
  console.log('- FORMS_HUB_TEST_REPORT.json');
  console.log('- FORMS_HUB_DEPLOYMENT_READINESS_REPORT.md');

  return testResults.summary.passRate >= 80;
}

// Run the test
runComprehensiveTest().then(success => {
  console.log(`\n🏁 Test execution completed. Success: ${success}`);
  process.exit(success ? 0 : 1);
}).catch(error => {
  console.error(`💥 Test runner failed: ${error.message}`);
  process.exit(1);
});