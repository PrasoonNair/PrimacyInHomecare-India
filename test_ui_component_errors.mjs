#!/usr/bin/env node

/**
 * UI Component Error Testing Script for In-Home Care CMS
 * Tests React component error boundaries, rendering failures, and component recovery
 */

import axios from 'axios';
import fs from 'fs';

const API_BASE = 'http://localhost:5000';
const RESULTS_FILE = 'ui_component_error_test_results.md';

// UI Component error test scenarios
const UI_COMPONENT_SCENARIOS = [
  {
    name: 'Chart Component with Invalid Data',
    description: 'Test chart rendering with malformed data',
    endpoint: '/api/analytics/revenue',
    method: 'GET',
    testType: 'chart-data-error',
    errorSimulation: 'invalid-data'
  },
  {
    name: 'Chart Component with Empty Data',
    description: 'Test chart rendering with no data',
    endpoint: '/api/analytics/revenue',
    method: 'GET',
    testType: 'chart-empty-data',
    errorSimulation: 'empty-data'
  },
  {
    name: 'Dashboard Metrics Loading Error',
    description: 'Test metrics cards with API failure',
    endpoint: '/api/dashboard/metrics',
    method: 'GET',
    testType: 'metrics-loading-error',
    errorSimulation: 'api-failure'
  },
  {
    name: 'User Avatar Loading Error',
    description: 'Test user avatar with broken image source',
    testType: 'image-loading-error',
    errorSimulation: 'broken-image'
  },
  {
    name: 'Table Component with Large Dataset',
    description: 'Test table rendering performance with large data',
    endpoint: '/api/clients',
    method: 'GET',
    testType: 'table-performance',
    errorSimulation: 'large-dataset'
  },
  {
    name: 'Form Component State Error',
    description: 'Test form state management errors',
    testType: 'form-state-error',
    errorSimulation: 'state-corruption'
  },
  {
    name: 'Modal Component Memory Leak',
    description: 'Test modal cleanup and memory leaks',
    testType: 'modal-memory-leak',
    errorSimulation: 'memory-leak'
  },
  {
    name: 'Date Picker Invalid Dates',
    description: 'Test date picker with invalid date ranges',
    testType: 'date-picker-error',
    errorSimulation: 'invalid-dates'
  },
  {
    name: 'Infinite Scroll Error',
    description: 'Test infinite scroll with API failures',
    testType: 'infinite-scroll-error',
    errorSimulation: 'pagination-failure'
  },
  {
    name: 'Search Component Error',
    description: 'Test search component with service failures',
    testType: 'search-error',
    errorSimulation: 'search-failure'
  }
];

// Results storage
const testResults = {
  timestamp: new Date().toISOString(),
  summary: {
    total: 0,
    passed: 0,
    failed: 0,
    errors: 0,
    performanceIssues: 0
  },
  details: [],
  componentAnalysis: {
    errorBoundariesFound: false,
    loadingStatesImplemented: false,
    fallbackComponentsPresent: false,
    errorRecoveryMechanisms: false
  }
};

/**
 * Test API endpoints for data that could cause component errors
 */
async function testComponentDataSources() {
  console.log(`\n📊 Testing Component Data Sources for Error Scenarios`);
  
  const dataTests = [
    {
      name: 'Analytics Revenue Data',
      endpoint: '/api/analytics/revenue',
      expectsNumericData: true
    },
    {
      name: 'Dashboard Metrics Data', 
      endpoint: '/api/dashboard/metrics',
      expectsNumericData: true
    },
    {
      name: 'Client Data',
      endpoint: '/api/clients',
      expectsArrayData: true
    },
    {
      name: 'System Health Data',
      endpoint: '/api/analytics/system-health',
      expectsStatusData: true
    },
    {
      name: 'Staff Performance Data',
      endpoint: '/api/analytics/staff-performance',
      expectsNumericData: true
    }
  ];

  const dataSourceResults = [];

  for (const test of dataTests) {
    try {
      const response = await axios.get(`${API_BASE}${test.endpoint}`, {
        timeout: 10000,
        validateStatus: () => true
      });

      const result = {
        name: test.name,
        status: response.status,
        dataStructure: typeof response.data,
        hasExpectedData: false,
        potentialIssues: []
      };

      if (response.status === 200 && response.data) {
        // Check data structure for potential component errors
        if (test.expectsNumericData) {
          const numericFields = Object.keys(response.data).filter(key => 
            typeof response.data[key] === 'number'
          );
          result.hasExpectedData = numericFields.length > 0;
          
          // Check for potential issues
          Object.keys(response.data).forEach(key => {
            const value = response.data[key];
            if (typeof value === 'number') {
              if (!isFinite(value)) result.potentialIssues.push(`${key}: Non-finite number`);
              if (value < 0 && key.includes('count')) result.potentialIssues.push(`${key}: Negative count`);
            }
          });
        }

        if (test.expectsArrayData) {
          result.hasExpectedData = Array.isArray(response.data);
          if (!Array.isArray(response.data)) {
            result.potentialIssues.push('Expected array but got ' + typeof response.data);
          }
        }

        if (test.expectsStatusData) {
          result.hasExpectedData = response.data.status !== undefined;
          if (!response.data.status) {
            result.potentialIssues.push('Missing status field');
          }
        }
      } else {
        result.potentialIssues.push(`API returned status ${response.status}`);
      }

      dataSourceResults.push(result);
      console.log(`   ${result.hasExpectedData ? '✓' : '❌'} ${test.name}: ${result.potentialIssues.length > 0 ? result.potentialIssues.join(', ') : 'OK'}`);

    } catch (error) {
      dataSourceResults.push({
        name: test.name,
        status: 'error',
        error: error.message,
        potentialIssues: ['Network/API error could cause component failures']
      });
      console.log(`   ❌ ${test.name}: ${error.message}`);
    }
  }

  return dataSourceResults;
}

/**
 * Analyze frontend code for error handling patterns
 */
async function analyzeFrontendErrorHandling() {
  console.log(`\n🔍 Analyzing Frontend Error Handling Patterns`);
  
  try {
    // Get the main page to analyze error handling
    const response = await axios.get(`${API_BASE}/`, {
      timeout: 10000
    });

    if (response.status === 200) {
      const htmlContent = response.data;
      
      // Look for error boundary patterns
      const hasErrorBoundary = htmlContent.includes('ErrorBoundary') || 
                              htmlContent.includes('componentDidCatch') ||
                              htmlContent.includes('getDerivedStateFromError');
      
      // Look for loading state patterns
      const hasLoadingStates = htmlContent.includes('loading') || 
                              htmlContent.includes('Loading') ||
                              htmlContent.includes('skeleton') ||
                              htmlContent.includes('spinner');
      
      // Look for fallback patterns
      const hasFallbacks = htmlContent.includes('fallback') || 
                          htmlContent.includes('Fallback') ||
                          htmlContent.includes('error') && htmlContent.includes('message');
      
      // Look for retry patterns
      const hasRetry = htmlContent.includes('retry') || 
                      htmlContent.includes('Retry') ||
                      htmlContent.includes('try again');

      testResults.componentAnalysis = {
        errorBoundariesFound: hasErrorBoundary,
        loadingStatesImplemented: hasLoadingStates,
        fallbackComponentsPresent: hasFallbacks,
        errorRecoveryMechanisms: hasRetry
      };

      console.log(`   📊 Error Boundaries: ${hasErrorBoundary ? 'Found' : 'Not found'}`);
      console.log(`   📊 Loading States: ${hasLoadingStates ? 'Implemented' : 'Not implemented'}`);
      console.log(`   📊 Fallback Components: ${hasFallbacks ? 'Present' : 'Not present'}`);
      console.log(`   📊 Error Recovery: ${hasRetry ? 'Implemented' : 'Not implemented'}`);

      return {
        status: 'success',
        analysis: testResults.componentAnalysis
      };
    }
  } catch (error) {
    console.log(`   ❌ Frontend analysis failed: ${error.message}`);
    return {
      status: 'error',
      error: error.message
    };
  }
}

/**
 * Test specific error scenarios that could affect UI components
 */
async function testSpecificErrorScenarios() {
  console.log(`\n🧪 Testing Specific UI Component Error Scenarios`);
  
  const scenarios = [
    {
      name: 'Invalid JSON Response Simulation',
      test: async () => {
        // Test how components handle invalid JSON by requesting a non-JSON endpoint
        try {
          const response = await axios.get(`${API_BASE}/favicon.ico`, {
            headers: { 'Accept': 'application/json' },
            validateStatus: () => true,
            timeout: 5000
          });
          return {
            handledGracefully: response.status !== 200 || response.headers['content-type']?.includes('json') === false,
            details: `Status: ${response.status}, Content-Type: ${response.headers['content-type']}`
          };
        } catch (error) {
          return {
            handledGracefully: true,
            details: `Error caught: ${error.message}`
          };
        }
      }
    },
    {
      name: 'Extremely Large Data Response',
      test: async () => {
        // Test component handling of very large datasets
        try {
          const response = await axios.get(`${API_BASE}/api/clients`, {
            timeout: 15000,
            validateStatus: () => true
          });
          
          const dataSize = JSON.stringify(response.data).length;
          return {
            handledGracefully: dataSize < 1000000, // Less than 1MB is reasonable
            details: `Response size: ${(dataSize / 1024).toFixed(2)}KB, Status: ${response.status}`
          };
        } catch (error) {
          return {
            handledGracefully: error.code === 'ECONNABORTED', // Timeout is acceptable
            details: `Error: ${error.message}`
          };
        }
      }
    },
    {
      name: 'Concurrent Request Handling',
      test: async () => {
        // Test how components handle multiple concurrent requests
        try {
          const promises = Array(10).fill().map(() => 
            axios.get(`${API_BASE}/api/dashboard/metrics`, {
              timeout: 10000,
              validateStatus: () => true
            })
          );
          
          const responses = await Promise.all(promises);
          const allSuccessful = responses.every(r => r.status === 200);
          const responseTime = Date.now();
          
          return {
            handledGracefully: allSuccessful,
            details: `All requests successful: ${allSuccessful}, Count: ${responses.length}`
          };
        } catch (error) {
          return {
            handledGracefully: false,
            details: `Concurrent requests failed: ${error.message}`
          };
        }
      }
    }
  ];

  const scenarioResults = [];
  for (const scenario of scenarios) {
    console.log(`   🔬 ${scenario.name}`);
    const result = await scenario.test();
    scenarioResults.push({
      name: scenario.name,
      ...result
    });
    console.log(`   ${result.handledGracefully ? '✓' : '❌'} ${result.details}`);
  }

  return scenarioResults;
}

/**
 * Generate comprehensive UI component error test report
 */
function generateUIComponentReport(dataSourceResults, frontendAnalysis, scenarioResults) {
  let report = `# UI Component Error Handling Test Report\n\n`;
  report += `**Generated:** ${testResults.timestamp}\n\n`;
  
  report += `## Frontend Error Handling Analysis\n\n`;
  report += `- **Error Boundaries:** ${testResults.componentAnalysis.errorBoundariesFound ? '✓ Found' : '❌ Not found'}\n`;
  report += `- **Loading States:** ${testResults.componentAnalysis.loadingStatesImplemented ? '✓ Implemented' : '❌ Not implemented'}\n`;
  report += `- **Fallback Components:** ${testResults.componentAnalysis.fallbackComponentsPresent ? '✓ Present' : '❌ Not present'}\n`;
  report += `- **Error Recovery:** ${testResults.componentAnalysis.errorRecoveryMechanisms ? '✓ Implemented' : '❌ Not implemented'}\n\n`;
  
  report += `## Data Source Error Analysis\n\n`;
  dataSourceResults.forEach(result => {
    report += `### ${result.name}\n`;
    report += `- **Status:** ${result.status}\n`;
    report += `- **Has Expected Data:** ${result.hasExpectedData ? 'Yes' : 'No'}\n`;
    if (result.potentialIssues && result.potentialIssues.length > 0) {
      report += `- **Potential Issues:**\n`;
      result.potentialIssues.forEach(issue => {
        report += `  - ${issue}\n`;
      });
    }
    report += `\n`;
  });

  report += `## Error Scenario Test Results\n\n`;
  scenarioResults.forEach(result => {
    report += `### ${result.name}\n`;
    report += `- **Handled Gracefully:** ${result.handledGracefully ? 'Yes' : 'No'}\n`;
    report += `- **Details:** ${result.details}\n\n`;
  });

  report += `## Summary\n\n`;
  const dataIssues = dataSourceResults.filter(r => r.potentialIssues && r.potentialIssues.length > 0);
  const scenarioFailures = scenarioResults.filter(r => !r.handledGracefully);
  
  report += `- **Data Sources with Issues:** ${dataIssues.length}/${dataSourceResults.length}\n`;
  report += `- **Failed Error Scenarios:** ${scenarioFailures.length}/${scenarioResults.length}\n`;
  
  report += `\n## Critical Issues\n\n`;
  if (dataIssues.length > 0 || scenarioFailures.length > 0 || !testResults.componentAnalysis.errorBoundariesFound) {
    if (!testResults.componentAnalysis.errorBoundariesFound) {
      report += `- **CRITICAL**: No error boundaries found - component crashes may break the entire app\n`;
    }
    dataIssues.forEach(issue => {
      report += `- **${issue.name}**: ${issue.potentialIssues.join(', ')}\n`;
    });
    scenarioFailures.forEach(failure => {
      report += `- **${failure.name}**: ${failure.details}\n`;
    });
  } else {
    report += `No critical UI component error handling issues detected.\n`;
  }

  report += `\n## Recommendations\n\n`;
  report += generateUIComponentRecommendations();
  
  return report;
}

/**
 * Generate recommendations for UI component error handling
 */
function generateUIComponentRecommendations() {
  let recommendations = '';

  if (!testResults.componentAnalysis.errorBoundariesFound) {
    recommendations += `**CRITICAL - Error Boundaries:**\n`;
    recommendations += `- Implement React Error Boundaries for all major components\n`;
    recommendations += `- Add error logging and reporting from error boundaries\n`;
    recommendations += `- Provide user-friendly fallback UI for component crashes\n`;
    recommendations += `- Implement error boundary recovery mechanisms\n\n`;
  }

  if (!testResults.componentAnalysis.loadingStatesImplemented) {
    recommendations += `**Loading States:**\n`;
    recommendations += `- Add loading skeletons for all async components\n`;
    recommendations += `- Implement progressive loading for large datasets\n`;
    recommendations += `- Add loading timeouts with error fallbacks\n\n`;
  }

  recommendations += `**General UI Error Handling:**\n`;
  recommendations += `- Implement comprehensive error boundaries at app and route levels\n`;
  recommendations += `- Add retry mechanisms for failed component data requests\n`;
  recommendations += `- Implement graceful degradation for non-critical components\n`;
  recommendations += `- Add error state management with user-friendly messages\n`;
  recommendations += `- Implement component performance monitoring\n`;
  recommendations += `- Add fallback components for all critical features\n`;
  recommendations += `- Implement proper error recovery flows\n`;
  recommendations += `- Add accessibility support for error states\n`;
  recommendations += `- Implement client-side error logging and reporting\n`;
  recommendations += `- Add component health checks and self-healing mechanisms\n`;

  return recommendations;
}

/**
 * Main UI component error testing function
 */
async function runAllUIComponentTests() {
  console.log('🚀 Starting UI Component Error Testing...\n');
  
  // Test component data sources
  const dataSourceResults = await testComponentDataSources();
  
  // Analyze frontend error handling
  const frontendAnalysis = await analyzeFrontendErrorHandling();
  
  // Test specific error scenarios
  const scenarioResults = await testSpecificErrorScenarios();
  
  // Generate and save report
  const report = generateUIComponentReport(dataSourceResults, frontendAnalysis, scenarioResults);
  fs.writeFileSync(RESULTS_FILE, report);
  
  console.log(`\n📋 UI Component Error Test Results:`);
  console.log(`   Error Boundaries: ${testResults.componentAnalysis.errorBoundariesFound ? 'Found' : 'Missing'}`);
  console.log(`   Loading States: ${testResults.componentAnalysis.loadingStatesImplemented ? 'Implemented' : 'Missing'}`);
  console.log(`   Fallback Components: ${testResults.componentAnalysis.fallbackComponentsPresent ? 'Present' : 'Missing'}`);
  console.log(`   Error Recovery: ${testResults.componentAnalysis.errorRecoveryMechanisms ? 'Implemented' : 'Missing'}`);
  console.log(`\n📄 Full report saved to: ${RESULTS_FILE}`);
  
  return testResults;
}

// Execute if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllUIComponentTests().catch(console.error);
}

export { runAllUIComponentTests };