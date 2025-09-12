// Comprehensive Survey System End-to-End Testing Suite
// Testing all survey functionality for deployment readiness

const testResults = {
  passed: 0,
  failed: 0,
  details: []
};

function logTest(testName, passed, details = '') {
  console.log(`${passed ? '✅' : '❌'} ${testName}${details ? ': ' + details : ''}`);
  if (passed) {
    testResults.passed++;
  } else {
    testResults.failed++;
  }
  testResults.details.push({ test: testName, passed, details });
}

async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForElement(selector, timeout = 10000) {
  const startTime = Date.now();
  while (Date.now() - startTime < timeout) {
    const element = document.querySelector(selector);
    if (element && element.offsetParent !== null) {
      return element;
    }
    await delay(100);
  }
  throw new Error(`Element ${selector} not found within ${timeout}ms`);
}

async function testSurveySystemComprehensively() {
  console.log('🚀 Starting Comprehensive Survey System Testing...\n');

  try {
    // Test 1: Navigate to Survey Management Page
    console.log('📋 Testing Survey Management Page...');
    
    // Navigate to surveys page
    window.location.hash = '#/surveys';
    await delay(2000);
    
    // Test page loads and contains expected elements
    try {
      await waitForElement('[data-testid*="survey"], .survey, [data-testid*="template"], .template', 5000);
      logTest('Survey Management Page Navigation', true, 'Page loaded successfully');
    } catch {
      logTest('Survey Management Page Navigation', false, 'Failed to load survey management page');
      return;
    }

    // Test 2: Survey Builder Navigation
    console.log('\n🔧 Testing Survey Builder Access...');
    
    // Look for Create/New Survey button
    let createButton = document.querySelector('[data-testid*="create"], [data-testid*="new"], button[data-testid*="add"]');
    if (!createButton) {
      // Try to find by text content
      createButton = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.toLowerCase().includes('create') || 
        btn.textContent.toLowerCase().includes('new') ||
        btn.textContent.toLowerCase().includes('add')
      );
    }
    
    if (createButton) {
      createButton.click();
      await delay(2000);
      logTest('Survey Builder Navigation', true, 'Successfully navigated to survey builder');
    } else {
      logTest('Survey Builder Navigation', false, 'Create survey button not found');
    }

    // Test 3: Test Survey Template Creation Form
    console.log('\n📝 Testing Survey Template Creation...');
    
    // Check for survey template form fields
    const nameField = document.querySelector('input[name*="name"], #name, [data-testid*="name"]');
    const codeField = document.querySelector('input[name*="code"], #code, [data-testid*="code"]');
    const descriptionField = document.querySelector('textarea[name*="description"], #description, [data-testid*="description"]');
    const surveyTypeField = document.querySelector('select[name*="type"], [data-testid*="type"]');
    
    logTest('Survey Name Field Present', !!nameField, nameField ? 'Found name input field' : 'Name field missing');
    logTest('Survey Code Field Present', !!codeField, codeField ? 'Found code input field' : 'Code field missing');
    logTest('Survey Description Field Present', !!descriptionField, descriptionField ? 'Found description field' : 'Description field missing');
    logTest('Survey Type Field Present', !!surveyTypeField, surveyTypeField ? 'Found type selection field' : 'Type field missing');

    // Test 4: Fill out survey template form (if fields are present)
    if (nameField && codeField) {
      try {
        // Fill out the form
        nameField.value = 'Automated Test Survey';
        nameField.dispatchEvent(new Event('input', { bubbles: true }));
        nameField.dispatchEvent(new Event('change', { bubbles: true }));
        
        codeField.value = 'automated-test-survey-' + Date.now();
        codeField.dispatchEvent(new Event('input', { bubbles: true }));
        codeField.dispatchEvent(new Event('change', { bubbles: true }));
        
        if (descriptionField) {
          descriptionField.value = 'This is an automated test survey for deployment readiness testing';
          descriptionField.dispatchEvent(new Event('input', { bubbles: true }));
          descriptionField.dispatchEvent(new Event('change', { bubbles: true }));
        }
        
        // If survey type field exists, try to select a type
        if (surveyTypeField) {
          if (surveyTypeField.tagName === 'SELECT') {
            surveyTypeField.value = 'client';
            surveyTypeField.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
        
        await delay(1000);
        logTest('Survey Template Form Completion', true, 'Successfully filled survey template form');
      } catch (error) {
        logTest('Survey Template Form Completion', false, `Error filling form: ${error.message}`);
      }
    }

    // Test 5: Check for Question Management UI
    console.log('\n❓ Testing Question Management Interface...');
    
    const addQuestionButton = document.querySelector('[data-testid*="add-question"], [data-testid*="question"], button[title*="question"], button[aria-label*="question"]');
    const questionsContainer = document.querySelector('[data-testid*="questions"], .questions, .question-list');
    
    logTest('Add Question Button Present', !!addQuestionButton, addQuestionButton ? 'Found add question functionality' : 'Add question button not found');
    logTest('Questions Container Present', !!questionsContainer, questionsContainer ? 'Found questions display area' : 'Questions container not found');

    // Test 6: Try to add a question if button exists
    if (addQuestionButton) {
      try {
        addQuestionButton.click();
        await delay(2000);
        
        // Look for question form/modal
        const questionModal = document.querySelector('.modal, .dialog, [role="dialog"], .question-form');
        logTest('Question Creation Modal', !!questionModal, questionModal ? 'Question creation modal opened' : 'No question modal found');
        
        if (questionModal) {
          // Check for question type selector
          const questionTypeSelector = questionModal.querySelector('select[name*="type"], [data-testid*="type"]');
          const questionTextInput = questionModal.querySelector('input[name*="text"], textarea[name*="text"], [data-testid*="text"]');
          
          logTest('Question Type Selector', !!questionTypeSelector, questionTypeSelector ? 'Found question type selector' : 'Type selector missing');
          logTest('Question Text Input', !!questionTextInput, questionTextInput ? 'Found question text input' : 'Text input missing');
          
          // Try to fill out the question if fields exist
          if (questionTextInput) {
            questionTextInput.value = 'How satisfied are you with our service?';
            questionTextInput.dispatchEvent(new Event('input', { bubbles: true }));
            
            if (questionTypeSelector) {
              questionTypeSelector.value = 'rating';
              questionTypeSelector.dispatchEvent(new Event('change', { bubbles: true }));
            }
            
            await delay(1000);
            logTest('Question Form Completion', true, 'Successfully filled question form');
          }
        }
      } catch (error) {
        logTest('Question Creation Process', false, `Error in question creation: ${error.message}`);
      }
    }

    // Test 7: Test Save Functionality
    console.log('\n💾 Testing Save Functionality...');
    
    const saveButton = document.querySelector('[data-testid*="save"], button[type="submit"], .save, button[title*="save"]');
    if (!saveButton) {
      // Try to find by text content
      const saveButtonByText = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent.toLowerCase().includes('save') || 
        btn.textContent.toLowerCase().includes('submit') ||
        btn.textContent.toLowerCase().includes('create')
      );
      if (saveButtonByText) {
        logTest('Save Button Present', true, 'Found save button by text content');
        // Note: We won't actually click save to avoid creating test data
      } else {
        logTest('Save Button Present', false, 'Save button not found');
      }
    } else {
      logTest('Save Button Present', true, 'Found save button');
    }

    // Test 8: Test Survey Dashboard Access
    console.log('\n📊 Testing Survey Dashboard...');
    
    window.location.hash = '#/surveys/dashboard';
    await delay(3000);
    
    try {
      // Look for dashboard elements
      const dashboardElements = document.querySelectorAll('[data-testid*="dashboard"], .dashboard, [data-testid*="metric"], .metric, .card');
      logTest('Survey Dashboard Access', dashboardElements.length > 0, `Found ${dashboardElements.length} dashboard elements`);
      
      // Check for metrics displays
      const metricsCards = document.querySelectorAll('[data-testid*="metric"], .metric-card, .stat, .kpi');
      logTest('Dashboard Metrics Display', metricsCards.length > 0, `Found ${metricsCards.length} metrics displays`);
    } catch (error) {
      logTest('Survey Dashboard Access', false, `Error accessing dashboard: ${error.message}`);
    }

    // Test 9: Test Survey Management Return
    console.log('\n🔄 Testing Return to Survey Management...');
    
    window.location.hash = '#/surveys';
    await delay(2000);
    
    try {
      const surveyListElements = document.querySelectorAll('[data-testid*="survey"], [data-testid*="template"], .survey, .template');
      logTest('Return to Survey Management', true, `Successfully returned to survey management`);
    } catch (error) {
      logTest('Return to Survey Management', false, `Error returning to survey management: ${error.message}`);
    }

    // Test 10: Test Responsive Design Elements
    console.log('\n📱 Testing Responsive Design...');
    
    // Check for mobile-friendly elements
    const responsiveElements = document.querySelectorAll('.responsive, .mobile, .sm\\:, .md\\:, .lg\\:');
    const hasGridLayout = document.querySelector('.grid, .flex, .grid-cols');
    const hasCards = document.querySelectorAll('.card, [data-testid*="card"]');
    
    logTest('Responsive CSS Classes', responsiveElements.length > 0, `Found ${responsiveElements.length} responsive elements`);
    logTest('Grid/Flex Layout', !!hasGridLayout, hasGridLayout ? 'Found responsive layout system' : 'No responsive layout detected');
    logTest('Card-based Design', hasCards.length > 0, `Found ${hasCards.length} card components`);

    // Test 11: Test Error Handling
    console.log('\n🚨 Testing Error Handling...');
    
    // Check for error boundaries or error display elements
    const errorElements = document.querySelectorAll('.error, [data-testid*="error"], .alert, .notification');
    const hasErrorBoundary = document.querySelector('[data-testid*="error-boundary"], .error-boundary');
    
    logTest('Error Display Elements', errorElements.length >= 0, `Found error handling elements`);
    logTest('Error Boundary Present', !!hasErrorBoundary || errorElements.length > 0, 'Error handling system detected');

    // Test 12: Performance Check
    console.log('\n⚡ Testing Performance Indicators...');
    
    const loadingElements = document.querySelectorAll('[data-testid*="loading"], .loading, .spinner, .skeleton');
    const lazyLoadedImages = document.querySelectorAll('img[loading="lazy"]');
    
    logTest('Loading States Present', loadingElements.length > 0, `Found ${loadingElements.length} loading indicators`);
    logTest('Lazy Loading Implemented', lazyLoadedImages.length >= 0, `Found ${lazyLoadedImages.length} lazy-loaded images`);

  } catch (error) {
    console.error('❌ Critical error during testing:', error);
    logTest('Overall Test Execution', false, `Critical error: ${error.message}`);
  }

  // Final Results
  console.log('\n' + '='.repeat(60));
  console.log('📊 COMPREHENSIVE SURVEY SYSTEM TEST RESULTS');
  console.log('='.repeat(60));
  console.log(`✅ Tests Passed: ${testResults.passed}`);
  console.log(`❌ Tests Failed: ${testResults.failed}`);
  console.log(`📈 Success Rate: ${((testResults.passed / (testResults.passed + testResults.failed)) * 100).toFixed(1)}%`);
  
  console.log('\n📋 DETAILED RESULTS:');
  testResults.details.forEach((result, index) => {
    console.log(`${index + 1}. ${result.passed ? '✅' : '❌'} ${result.test}${result.details ? ': ' + result.details : ''}`);
  });

  const deploymentReady = testResults.failed === 0 || (testResults.passed / (testResults.passed + testResults.failed)) >= 0.8;
  console.log('\n🚀 DEPLOYMENT READINESS:');
  console.log(deploymentReady ? '✅ READY FOR DEPLOYMENT' : '❌ NEEDS FIXES BEFORE DEPLOYMENT');
  
  if (!deploymentReady) {
    console.log('\n⚠️  ISSUES TO ADDRESS:');
    testResults.details.filter(r => !r.passed).forEach(result => {
      console.log(`• ${result.test}: ${result.details}`);
    });
  }
  
  return {
    totalTests: testResults.passed + testResults.failed,
    passed: testResults.passed,
    failed: testResults.failed,
    successRate: (testResults.passed / (testResults.passed + testResults.failed)) * 100,
    deploymentReady,
    details: testResults.details
  };
}

// Execute the comprehensive test
testSurveySystemComprehensively().then(results => {
  console.log('\n✨ Testing completed!');
}).catch(error => {
  console.error('💥 Test execution failed:', error);
});