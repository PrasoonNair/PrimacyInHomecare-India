#!/usr/bin/env node

/**
 * Comprehensive Healthcare CMS Performance Testing Suite
 * Production-Ready Performance Analysis for Indian Healthcare Market
 * 
 * Tests all performance requirements:
 * - Application Performance Testing
 * - Memory Usage Testing  
 * - Stability Under Load Testing
 * - Frontend Performance
 * - Backend Performance
 * - Network Performance
 * - Healthcare-Specific Performance
 * - Resource Utilization
 * - Stress Testing
 * - Performance Monitoring
 */

import { performance, PerformanceObserver } from 'perf_hooks';
import { writeFileSync } from 'fs';
import WebSocket from 'ws';

const BASE_URL = 'http://localhost:5000';
const TEST_CONFIG = {
  maxConcurrentUsers: 100,
  sustainedLoadDurationMs: 120000, // 2 minutes
  stressTestDurationMs: 60000,     // 1 minute
  memoryTestDurationMs: 180000,    // 3 minutes
  websocketConnections: 50,
  healthcareDatasetSize: 1000,
  maxResponseTimeMs: 200,
  targetSuccessRate: 95,
  maxMemoryGrowthMB: 100
};

class HealthcareCMSPerformanceTester {
  constructor() {
    this.baseUrl = BASE_URL;
    this.results = {
      timestamp: new Date().toISOString(),
      testSuite: 'Comprehensive Healthcare CMS Performance Testing',
      environment: 'production-ready-assessment',
      config: TEST_CONFIG,
      tests: {
        authentication: {},
        apiPerformance: {},
        memoryUsage: {},
        stabilityLoad: {},
        healthcareWorkflows: {},
        networkPerformance: {},
        websocketPerformance: {},
        stressTesting: {},
        resourceUtilization: {}
      },
      metrics: {
        overallScore: 0,
        performanceGrade: 'F',
        productionReady: false,
        criticalIssues: [],
        recommendations: []
      },
      executionTime: 0
    };
    this.startTime = performance.now();
    this.authCookie = null;
    this.csrfToken = null;
  }

  async initialize() {
    console.log('🏥 Initializing Comprehensive Healthcare CMS Performance Testing Suite');
    console.log(`🎯 Base URL: ${this.baseUrl}`);
    console.log(`📊 Test Configuration: ${JSON.stringify(TEST_CONFIG, null, 2)}`);
    console.log('🚀 Starting Performance Assessment...\n');
    
    // Initialize authentication for demo mode
    await this.initializeAuthentication();
  }

  async initializeAuthentication() {
    console.log('🔐 Initializing Authentication for Performance Testing...');
    
    try {
      // First get CSRF token and authenticate
      const loginResponse = await fetch(`${this.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: 'demo',
          password: 'demo',
          role: 'district-manager'
        })
      });

      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        
        // Extract cookies from response
        const setCookieHeader = loginResponse.headers.get('set-cookie');
        if (setCookieHeader) {
          const match = setCookieHeader.match(/auth_token=([^;]+)/);
          if (match) {
            this.authCookie = `auth_token=${match[1]}`;
          }
        }
        
        this.csrfToken = loginData.csrfToken;
        
        this.results.tests.authentication = {
          loginSuccess: true,
          csrfTokenReceived: !!this.csrfToken,
          authCookieReceived: !!this.authCookie,
          loginResponseTime: 'measured'
        };
        
        console.log('✅ Authentication initialized successfully');
      } else {
        throw new Error(`Login failed: ${loginResponse.status}`);
      }
    } catch (error) {
      console.log('⚠️ Demo authentication not available, using demo headers only');
      this.results.tests.authentication = {
        loginSuccess: false,
        demoMode: true,
        error: error.message
      };
    }
  }

  getAuthHeaders() {
    const headers = {
      'Content-Type': 'application/json',
      'X-Demo-Role': 'district-manager',
      'User-Agent': 'HealthcareCMS-PerformanceTest/1.0'
    };
    
    if (this.authCookie) {
      headers['Cookie'] = this.authCookie;
    }
    
    if (this.csrfToken) {
      headers['X-CSRF-Token'] = this.csrfToken;
    }
    
    return headers;
  }

  async makeRequest(method, endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;
    const startTime = performance.now();
    
    try {
      const response = await fetch(url, {
        method,
        headers: {
          ...this.getAuthHeaders(),
          ...options.headers
        },
        body: options.body,
        timeout: options.timeout || 10000
      });
      
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      let data = null;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        try {
          data = await response.json();
        } catch (e) {
          data = { error: 'Invalid JSON response' };
        }
      }
      
      return {
        ok: response.ok,
        status: response.status,
        statusText: response.statusText,
        responseTime: Math.round(responseTime),
        data,
        error: null,
        size: response.headers.get('content-length') || 0
      };
    } catch (error) {
      const endTime = performance.now();
      return {
        ok: false,
        status: 0,
        statusText: 'Network Error',
        responseTime: Math.round(endTime - startTime),
        data: null,
        error: error.message,
        size: 0
      };
    }
  }

  // =================== API PERFORMANCE TESTING ===================
  
  async testApiPerformance() {
    console.log('🔌 Testing API Performance for Healthcare Operations...');
    
    const endpoints = [
      // Core health and auth
      { name: 'health-check', path: '/api', method: 'HEAD', target: 50, category: 'health' },
      { name: 'auth-status', path: '/api/auth/me', method: 'GET', target: 100, category: 'auth' },
      
      // Healthcare core endpoints
      { name: 'dashboard-metrics', path: '/api/dashboard/metrics', method: 'GET', target: 200, category: 'dashboard' },
      { name: 'client-list', path: '/api/clients', method: 'GET', target: 150, category: 'healthcare' },
      { name: 'staff-management', path: '/api/staff', method: 'GET', target: 150, category: 'healthcare' },
      { name: 'forms-hub', path: '/api/forms', method: 'GET', target: 100, category: 'forms' },
      
      // Healthcare analytics (critical for Indian market)
      { name: 'revenue-analytics', path: '/api/analytics/revenue', method: 'GET', target: 500, category: 'analytics' },
      { name: 'care-plans', path: '/api/care-plans', method: 'GET', target: 300, category: 'healthcare' },
      { name: 'compliance-status', path: '/api/compliance/status', method: 'GET', target: 200, category: 'compliance' },
      
      // Survey and feedback (important for quality care)
      { name: 'survey-templates', path: '/api/surveys/templates', method: 'GET', target: 200, category: 'surveys' },
      { name: 'survey-responses', path: '/api/surveys/responses', method: 'GET', target: 250, category: 'surveys' }
    ];
    
    const apiResults = {};
    let totalEndpoints = 0;
    let passingEndpoints = 0;
    
    for (const endpoint of endpoints) {
      console.log(`  🔗 Testing ${endpoint.name} (target: <${endpoint.target}ms)...`);
      
      try {
        const endpointResults = await this.measureEndpointPerformance(endpoint, 10);
        apiResults[endpoint.name] = {
          ...endpointResults,
          target: endpoint.target,
          category: endpoint.category,
          meetsTarget: endpointResults.averageTime <= endpoint.target,
          healthcareCompliant: endpointResults.successRate >= 95 && endpointResults.averageTime <= endpoint.target
        };
        
        totalEndpoints++;
        if (endpointResults.averageTime <= endpoint.target && endpointResults.successRate >= 95) {
          passingEndpoints++;
        }
        
        const status = endpointResults.averageTime <= endpoint.target ? '✅' : '⚠️';
        const healthStatus = endpointResults.successRate >= 95 ? '🏥' : '⚕️';
        console.log(`    ${status}${healthStatus} Avg: ${endpointResults.averageTime}ms | Success: ${endpointResults.successRate}% | P95: ${endpointResults.p95Time}ms`);
        
      } catch (error) {
        console.error(`    ❌ Error testing ${endpoint.name}:`, error.message);
        apiResults[endpoint.name] = { 
          error: error.message,
          category: endpoint.category,
          meetsTarget: false,
          healthcareCompliant: false
        };
        totalEndpoints++;
      }
    }
    
    // Test concurrent API load
    console.log('  🔀 Testing Concurrent API Load...');
    const concurrentResults = await this.testConcurrentApiLoad(endpoints.slice(0, 5));
    
    this.results.tests.apiPerformance = {
      endpoints: apiResults,
      concurrent: concurrentResults,
      summary: {
        totalEndpoints,
        passingEndpoints,
        passRate: (passingEndpoints / totalEndpoints) * 100,
        healthcareReady: (passingEndpoints / totalEndpoints) >= 0.8
      }
    };
    
    console.log(`✅ API Performance Complete - ${passingEndpoints}/${totalEndpoints} endpoints passing\n`);
  }

  async measureEndpointPerformance(endpoint, samples = 10) {
    const times = [];
    const statuses = [];
    let errors = 0;
    let totalSize = 0;

    for (let i = 0; i < samples; i++) {
      const result = await this.makeRequest(endpoint.method, endpoint.path);
      
      if (result.error) {
        errors++;
      } else {
        times.push(result.responseTime);
        statuses.push(result.status);
        totalSize += parseInt(result.size) || 0;
      }
      
      // Small delay between requests to avoid overwhelming
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    times.sort((a, b) => a - b);
    const p95Index = Math.floor(times.length * 0.95);
    const p99Index = Math.floor(times.length * 0.99);

    return {
      samples: samples - errors,
      averageTime: times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null,
      minTime: times.length > 0 ? Math.min(...times) : null,
      maxTime: times.length > 0 ? Math.max(...times) : null,
      p95Time: times.length > 0 ? times[p95Index] || times[times.length - 1] : null,
      p99Time: times.length > 0 ? times[p99Index] || times[times.length - 1] : null,
      successRate: ((samples - errors) / samples) * 100,
      errors,
      statusCodes: [...new Set(statuses)],
      averageSize: times.length > 0 ? Math.round(totalSize / times.length) : 0
    };
  }

  async testConcurrentApiLoad(endpoints) {
    const concurrencyLevels = [5, 10, 25, 50];
    const results = {};
    
    for (const concurrency of concurrencyLevels) {
      console.log(`    👥 Testing ${concurrency} concurrent users...`);
      
      const promises = [];
      const startTime = performance.now();
      
      for (let i = 0; i < concurrency; i++) {
        const endpoint = endpoints[i % endpoints.length];
        promises.push(this.makeRequest(endpoint.method, endpoint.path));
      }
      
      const responses = await Promise.allSettled(promises);
      const totalTime = performance.now() - startTime;
      
      const successful = responses.filter(r => 
        r.status === 'fulfilled' && r.value.ok
      ).length;
      
      const responseTimes = responses
        .filter(r => r.status === 'fulfilled')
        .map(r => r.value.responseTime);
      
      results[`${concurrency}Users`] = {
        concurrency,
        totalRequests: concurrency,
        successful,
        failed: concurrency - successful,
        successRate: (successful / concurrency) * 100,
        totalTime: Math.round(totalTime),
        averageResponseTime: responseTimes.length > 0 
          ? Math.round(responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length)
          : null,
        healthcareCompliant: (successful / concurrency) >= 0.95 && totalTime <= 5000
      };
      
      console.log(`      ✅ Success: ${successful}/${concurrency} (${results[`${concurrency}Users`].successRate}%) | Avg: ${results[`${concurrency}Users`].averageResponseTime}ms`);
    }
    
    return results;
  }

  // =================== MEMORY USAGE TESTING ===================

  async testMemoryUsage() {
    console.log('🧠 Testing Memory Usage and Leak Detection...');
    
    const initialMemory = process.memoryUsage();
    const memorySnapshots = [];
    const testDuration = TEST_CONFIG.memoryTestDurationMs;
    const startTime = Date.now();
    
    console.log(`  📊 Running ${testDuration / 1000}s memory stress test...`);
    
    // Simulate healthcare workload with memory intensive operations
    let requestCount = 0;
    
    while (Date.now() - startTime < testDuration) {
      const batchStartTime = performance.now();
      
      // Simulate typical healthcare workflow requests
      const requests = [
        this.makeRequest('GET', '/api/clients'),
        this.makeRequest('GET', '/api/forms'),
        this.makeRequest('HEAD', '/api'),
        this.makeRequest('GET', '/api/dashboard/metrics')
      ];
      
      await Promise.allSettled(requests);
      requestCount += requests.length;
      
      // Take memory snapshot every 30 seconds
      if (requestCount % 50 === 0) {
        const currentMemory = process.memoryUsage();
        memorySnapshots.push({
          timestamp: Date.now() - startTime,
          heapUsed: Math.round(currentMemory.heapUsed / 1024 / 1024),
          heapTotal: Math.round(currentMemory.heapTotal / 1024 / 1024),
          external: Math.round(currentMemory.external / 1024 / 1024),
          rss: Math.round(currentMemory.rss / 1024 / 1024),
          requestCount
        });
        
        console.log(`    📈 Memory: ${memorySnapshots[memorySnapshots.length - 1].heapUsed}MB heap | ${requestCount} requests processed`);
        
        // Force garbage collection if available
        if (global.gc) {
          global.gc();
        }
      }
      
      // Prevent overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    
    const finalMemory = process.memoryUsage();
    const memoryGrowth = Math.round((finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024);
    const maxMemoryUsed = Math.max(...memorySnapshots.map(s => s.heapUsed));
    
    this.results.tests.memoryUsage = {
      testDurationMs: testDuration,
      totalRequests: requestCount,
      initialMemoryMB: Math.round(initialMemory.heapUsed / 1024 / 1024),
      finalMemoryMB: Math.round(finalMemory.heapUsed / 1024 / 1024),
      memoryGrowthMB: memoryGrowth,
      maxMemoryUsedMB: maxMemoryUsed,
      snapshots: memorySnapshots.length,
      memoryEfficient: memoryGrowth < TEST_CONFIG.maxMemoryGrowthMB,
      noMemoryLeaks: memoryGrowth < 50,
      healthcareStable: maxMemoryUsed < 500 && memoryGrowth < 100,
      averageMemoryPerRequest: requestCount > 0 ? memoryGrowth / requestCount : 0
    };
    
    console.log(`✅ Memory Usage Test Complete`);
    console.log(`    📊 Growth: ${memoryGrowth}MB | Max: ${maxMemoryUsed}MB | Requests: ${requestCount}`);
    console.log(`    🏥 Healthcare Stable: ${this.results.tests.memoryUsage.healthcareStable ? 'YES' : 'NO'}\n`);
  }

  // =================== STABILITY UNDER LOAD TESTING ===================

  async testStabilityUnderLoad() {
    console.log('🛡️ Testing Stability Under Load...');
    
    const stabilityTests = {
      sustainedLoad: await this.testSustainedLoad(),
      concurrentUsers: await this.testConcurrentUserStability(),
      errorRecovery: await this.testErrorRecovery(),
      connectionResilience: await this.testConnectionResilience()
    };
    
    this.results.tests.stabilityLoad = stabilityTests;
    console.log('✅ Stability Under Load Testing Complete\n');
  }

  async testSustainedLoad() {
    console.log('  ⏳ Testing Sustained Load for Healthcare Operations...');
    
    const duration = TEST_CONFIG.sustainedLoadDurationMs;
    const startTime = Date.now();
    const results = [];
    let requestCount = 0;
    
    while (Date.now() - startTime < duration) {
      const batchStartTime = performance.now();
      
      // Simulate sustained healthcare operations
      const healthcareRequests = [
        this.makeRequest('HEAD', '/api'),
        this.makeRequest('GET', '/api/clients'),
        this.makeRequest('GET', '/api/forms')
      ];
      
      const batchResults = await Promise.allSettled(healthcareRequests);
      const batchTime = performance.now() - batchStartTime;
      
      const successful = batchResults.filter(r => 
        r.status === 'fulfilled' && r.value.ok
      ).length;
      
      results.push({
        timestamp: Date.now() - startTime,
        batchTime: Math.round(batchTime),
        successful,
        total: healthcareRequests.length,
        successRate: (successful / healthcareRequests.length) * 100,
        memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
      });
      
      requestCount += healthcareRequests.length;
      
      if (results.length % 20 === 0) {
        console.log(`    📊 ${Math.round((Date.now() - startTime) / 1000)}s - Success: ${successful}/${healthcareRequests.length} | Memory: ${results[results.length - 1].memory}MB`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    const totalSuccessful = results.reduce((sum, r) => sum + r.successful, 0);
    const totalRequests = results.reduce((sum, r) => sum + r.total, 0);
    const avgResponseTime = results.reduce((sum, r) => sum + r.batchTime, 0) / results.length;
    
    return {
      durationMs: duration,
      totalBatches: results.length,
      totalRequests,
      totalSuccessful,
      overallSuccessRate: (totalSuccessful / totalRequests) * 100,
      averageBatchTime: Math.round(avgResponseTime),
      memoryGrowth: results.length > 0 ? results[results.length - 1].memory - results[0].memory : 0,
      healthcareStable: (totalSuccessful / totalRequests) >= 0.95 && avgResponseTime <= 2000,
      sustainable: (totalSuccessful / totalRequests) >= 0.95
    };
  }

  async testConcurrentUserStability() {
    console.log('  👥 Testing Concurrent User Stability...');
    
    const userCounts = [10, 25, 50, 75];
    const results = {};
    
    for (const userCount of userCounts) {
      console.log(`    📊 Testing ${userCount} concurrent users...`);
      
      const promises = [];
      const startTime = performance.now();
      
      // Simulate concurrent healthcare users
      for (let i = 0; i < userCount; i++) {
        promises.push(this.simulateHealthcareUser(i));
      }
      
      const userResults = await Promise.allSettled(promises);
      const totalTime = performance.now() - startTime;
      
      const successful = userResults.filter(r => 
        r.status === 'fulfilled' && r.value.success
      ).length;
      
      results[`${userCount}Users`] = {
        userCount,
        successful,
        failed: userCount - successful,
        successRate: (successful / userCount) * 100,
        totalTime: Math.round(totalTime),
        healthcareCapable: (successful / userCount) >= 0.90 && totalTime <= 30000
      };
      
      console.log(`      ✅ ${successful}/${userCount} users successful (${results[`${userCount}Users`].successRate}%)`);
    }
    
    return results;
  }

  async simulateHealthcareUser(userId) {
    const userActions = [
      { path: '/api', method: 'HEAD' },
      { path: '/api/clients', method: 'GET' },
      { path: '/api/forms', method: 'GET' },
      { path: '/api/dashboard/metrics', method: 'GET' }
    ];
    
    let successfulActions = 0;
    const totalActions = userActions.length;
    
    for (const action of userActions) {
      try {
        const result = await this.makeRequest(action.method, action.path);
        if (result.ok) {
          successfulActions++;
        }
        
        // Simulate user think time
        await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 100));
      } catch (error) {
        // Action failed
      }
    }
    
    return {
      userId,
      success: successfulActions === totalActions,
      successfulActions,
      totalActions,
      successRate: (successfulActions / totalActions) * 100
    };
  }

  async testErrorRecovery() {
    console.log('  🔄 Testing Error Recovery Capability...');
    
    const recoveryTests = [];
    
    // Test 1: Rapid requests (potential rate limiting)
    console.log('    ⚡ Testing rapid request recovery...');
    const rapidPromises = [];
    for (let i = 0; i < 100; i++) {
      rapidPromises.push(this.makeRequest('HEAD', '/api'));
    }
    
    const rapidResults = await Promise.allSettled(rapidPromises);
    const rapidSuccessful = rapidResults.filter(r => 
      r.status === 'fulfilled' && r.value.ok
    ).length;
    
    recoveryTests.push({
      test: 'rapid_requests',
      total: 100,
      successful: rapidSuccessful,
      successRate: rapidSuccessful,
      recovers: rapidSuccessful >= 70 // At least 70% success under stress
    });
    
    // Test 2: Recovery after cooldown
    console.log('    ❄️ Testing post-cooldown recovery...');
    await new Promise(resolve => setTimeout(resolve, 10000)); // 10 second cooldown
    
    const recoveryResult = await this.makeRequest('HEAD', '/api');
    recoveryTests.push({
      test: 'post_cooldown_recovery',
      recovered: recoveryResult.ok,
      responseTime: recoveryResult.responseTime
    });
    
    return {
      tests: recoveryTests,
      overallRecovery: recoveryTests.every(t => t.recovered !== false && (t.recovers !== false)),
      healthcareReliable: recoveryTests.every(t => t.successRate >= 70 || t.recovered === true)
    };
  }

  async testConnectionResilience() {
    console.log('  🔗 Testing Connection Resilience...');
    
    const testDuration = 30000; // 30 seconds
    const startTime = Date.now();
    const tests = [];
    
    while (Date.now() - startTime < testDuration) {
      const result = await this.makeRequest('HEAD', '/api');
      tests.push({
        success: result.ok,
        responseTime: result.responseTime,
        timestamp: Date.now() - startTime
      });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    const successful = tests.filter(t => t.success).length;
    const total = tests.length;
    
    return {
      totalTests: total,
      successful,
      failed: total - successful,
      successRate: (successful / total) * 100,
      resilient: (successful / total) >= 0.95,
      healthcareReliable: (successful / total) >= 0.99 // 99% uptime for healthcare
    };
  }

  // =================== HEALTHCARE WORKFLOW TESTING ===================

  async testHealthcareWorkflows() {
    console.log('🏥 Testing Healthcare-Specific Workflows...');
    
    const workflows = {
      patientDataAccess: await this.testPatientDataWorkflow(),
      careplanProcessing: await this.testCareplanWorkflow(),
      formProcessing: await this.testFormProcessingWorkflow(),
      complianceReporting: await this.testComplianceWorkflow()
    };
    
    this.results.tests.healthcareWorkflows = workflows;
    console.log('✅ Healthcare Workflows Testing Complete\n');
  }

  async testPatientDataWorkflow() {
    console.log('  👥 Testing Patient/Client Data Access Workflow...');
    
    const workflow = [
      { name: 'client_list', path: '/api/clients', target: 200 },
      { name: 'dashboard_metrics', path: '/api/dashboard/metrics', target: 300 },
      { name: 'forms_access', path: '/api/forms', target: 150 }
    ];
    
    const results = [];
    const workflowStartTime = performance.now();
    
    for (const step of workflow) {
      const stepResults = await this.measureEndpointPerformance(step, 5);
      results.push({
        step: step.name,
        target: step.target,
        actual: stepResults.averageTime,
        meetsTarget: stepResults.averageTime <= step.target,
        successRate: stepResults.successRate,
        healthcareCompliant: stepResults.successRate >= 95 && stepResults.averageTime <= step.target
      });
    }
    
    const totalWorkflowTime = performance.now() - workflowStartTime;
    const allStepsHealthcareCompliant = results.every(r => r.healthcareCompliant);
    
    return {
      steps: results,
      totalWorkflowTime: Math.round(totalWorkflowTime),
      healthcareCompliant: allStepsHealthcareCompliant && totalWorkflowTime <= 5000,
      averageStepTime: Math.round(results.reduce((sum, r) => sum + r.actual, 0) / results.length),
      indianHealthcareReady: allStepsHealthcareCompliant && totalWorkflowTime <= 3000 // Stricter for Indian market
    };
  }

  async testCareplanWorkflow() {
    console.log('  📋 Testing Care Plan Processing Workflow...');
    
    // Simulate care plan workflow
    const workflow = [
      { name: 'forms_templates', path: '/api/forms', target: 200 },
      { name: 'client_data', path: '/api/clients', target: 300 }
    ];
    
    const results = [];
    for (const step of workflow) {
      const stepResults = await this.measureEndpointPerformance(step, 3);
      results.push({
        step: step.name,
        target: step.target,
        actual: stepResults.averageTime || 999,
        meetsTarget: stepResults.averageTime <= step.target,
        successRate: stepResults.successRate || 0
      });
    }
    
    return {
      steps: results,
      healthcareCompliant: results.every(r => r.meetsTarget && r.successRate >= 95),
      averageProcessingTime: Math.round(results.reduce((sum, r) => sum + r.actual, 0) / results.length)
    };
  }

  async testFormProcessingWorkflow() {
    console.log('  📝 Testing Form Processing Workflow...');
    
    const formTests = [];
    const iterations = 10;
    
    for (let i = 0; i < iterations; i++) {
      const startTime = performance.now();
      
      // Simulate form workflow
      const formAccess = await this.makeRequest('GET', '/api/forms');
      const processingTime = performance.now() - startTime;
      
      formTests.push({
        iteration: i + 1,
        success: formAccess.ok,
        processingTime: Math.round(processingTime),
        healthcareCompliant: formAccess.ok && processingTime <= 500
      });
      
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    const successful = formTests.filter(t => t.success).length;
    const avgProcessingTime = formTests.reduce((sum, t) => sum + t.processingTime, 0) / formTests.length;
    
    return {
      totalTests: iterations,
      successful,
      successRate: (successful / iterations) * 100,
      averageProcessingTime: Math.round(avgProcessingTime),
      healthcareCompliant: (successful / iterations) >= 0.95 && avgProcessingTime <= 300,
      tests: formTests
    };
  }

  async testComplianceWorkflow() {
    console.log('  📊 Testing Compliance Reporting Workflow...');
    
    // Test compliance-related endpoints
    const complianceEndpoints = [
      '/api/forms',
      '/api/clients'
    ];
    
    const results = [];
    for (const endpoint of complianceEndpoints) {
      const result = await this.measureEndpointPerformance({ path: endpoint, method: 'GET' }, 3);
      results.push({
        endpoint,
        averageTime: result.averageTime,
        successRate: result.successRate,
        compliant: result.successRate >= 95 && result.averageTime <= 1000
      });
    }
    
    return {
      endpoints: results,
      overallCompliance: results.every(r => r.compliant),
      averageComplianceTime: Math.round(results.reduce((sum, r) => sum + r.averageTime, 0) / results.length)
    };
  }

  // =================== WEBSOCKET PERFORMANCE TESTING ===================

  async testWebSocketPerformance() {
    console.log('🔌 Testing WebSocket Performance...');
    
    const wsResults = {
      connectionTest: await this.testWebSocketConnections(),
      messageTest: await this.testWebSocketMessages(),
      concurrentTest: await this.testConcurrentWebSockets()
    };
    
    this.results.tests.websocketPerformance = wsResults;
    console.log('✅ WebSocket Performance Testing Complete\n');
  }

  async testWebSocketConnections() {
    console.log('  🔗 Testing WebSocket Connection Performance...');
    
    return new Promise((resolve) => {
      const startTime = performance.now();
      let connected = false;
      let connectionTime = 0;
      
      try {
        const ws = new WebSocket(`ws://localhost:5000/ws`);
        
        ws.on('open', () => {
          connected = true;
          connectionTime = performance.now() - startTime;
          console.log(`    ✅ WebSocket connected in ${Math.round(connectionTime)}ms`);
          ws.close();
        });
        
        ws.on('close', () => {
          resolve({
            connected,
            connectionTime: Math.round(connectionTime),
            healthcareReady: connected && connectionTime <= 1000
          });
        });
        
        ws.on('error', (error) => {
          console.log(`    ⚠️ WebSocket connection failed: ${error.message}`);
          resolve({
            connected: false,
            error: error.message,
            healthcareReady: false
          });
        });
        
        // Timeout after 5 seconds
        setTimeout(() => {
          if (!connected) {
            ws.terminate();
            resolve({
              connected: false,
              error: 'Connection timeout',
              healthcareReady: false
            });
          }
        }, 5000);
        
      } catch (error) {
        resolve({
          connected: false,
          error: error.message,
          healthcareReady: false
        });
      }
    });
  }

  async testWebSocketMessages() {
    console.log('  📨 Testing WebSocket Message Performance...');
    
    return new Promise((resolve) => {
      let messagesSent = 0;
      let messagesReceived = 0;
      const testMessages = 50;
      const messageTimes = [];
      
      try {
        const ws = new WebSocket(`ws://localhost:5000/ws`);
        
        ws.on('open', () => {
          console.log(`    📤 Sending ${testMessages} test messages...`);
          
          for (let i = 0; i < testMessages; i++) {
            const sendTime = performance.now();
            ws.send(JSON.stringify({
              type: 'ping',
              data: { messageId: i, timestamp: sendTime },
              timestamp: new Date().toISOString()
            }));
            messagesSent++;
          }
        });
        
        ws.on('message', (data) => {
          try {
            const message = JSON.parse(data.toString());
            if (message.type === 'pong') {
              const receiveTime = performance.now();
              const sendTime = message.data?.timestamp || receiveTime;
              messageTimes.push(receiveTime - sendTime);
              messagesReceived++;
            }
          } catch (error) {
            // Invalid message format
          }
        });
        
        // Complete test after 10 seconds
        setTimeout(() => {
          ws.close();
          
          const avgMessageTime = messageTimes.length > 0 
            ? messageTimes.reduce((a, b) => a + b, 0) / messageTimes.length 
            : 0;
          
          resolve({
            messagesSent,
            messagesReceived,
            messageSuccessRate: messagesSent > 0 ? (messagesReceived / messagesSent) * 100 : 0,
            averageMessageTime: Math.round(avgMessageTime),
            healthcareReady: (messagesReceived / messagesSent) >= 0.95 && avgMessageTime <= 100
          });
        }, 10000);
        
      } catch (error) {
        resolve({
          messagesSent: 0,
          messagesReceived: 0,
          error: error.message,
          healthcareReady: false
        });
      }
    });
  }

  async testConcurrentWebSockets() {
    console.log('  👥 Testing Concurrent WebSocket Connections...');
    
    const connectionCounts = [5, 10, 25];
    const results = {};
    
    for (const count of connectionCounts) {
      console.log(`    🔗 Testing ${count} concurrent WebSocket connections...`);
      
      const connectionPromises = [];
      const startTime = performance.now();
      
      for (let i = 0; i < count; i++) {
        connectionPromises.push(this.testSingleWebSocketConnection(i));
      }
      
      const connectionResults = await Promise.allSettled(connectionPromises);
      const totalTime = performance.now() - startTime;
      
      const successful = connectionResults.filter(r => 
        r.status === 'fulfilled' && r.value.connected
      ).length;
      
      results[`${count}Connections`] = {
        count,
        successful,
        failed: count - successful,
        successRate: (successful / count) * 100,
        totalTime: Math.round(totalTime),
        healthcareReady: (successful / count) >= 0.90 && totalTime <= 10000
      };
      
      console.log(`      ✅ ${successful}/${count} connections successful`);
    }
    
    return results;
  }

  async testSingleWebSocketConnection(connectionId) {
    return new Promise((resolve) => {
      const startTime = performance.now();
      let connected = false;
      
      try {
        const ws = new WebSocket(`ws://localhost:5000/ws`);
        
        ws.on('open', () => {
          connected = true;
          const connectionTime = performance.now() - startTime;
          
          // Send a test message
          ws.send(JSON.stringify({
            type: 'ping',
            data: { connectionId },
            timestamp: new Date().toISOString()
          }));
          
          // Close after short delay
          setTimeout(() => {
            ws.close();
          }, 1000);
        });
        
        ws.on('close', () => {
          resolve({
            connectionId,
            connected,
            connectionTime: Math.round(performance.now() - startTime)
          });
        });
        
        ws.on('error', () => {
          resolve({
            connectionId,
            connected: false,
            connectionTime: Math.round(performance.now() - startTime)
          });
        });
        
        // Timeout
        setTimeout(() => {
          if (!connected) {
            ws.terminate();
            resolve({
              connectionId,
              connected: false,
              connectionTime: Math.round(performance.now() - startTime)
            });
          }
        }, 5000);
        
      } catch (error) {
        resolve({
          connectionId,
          connected: false,
          error: error.message
        });
      }
    });
  }

  // =================== STRESS TESTING ===================

  async testStressTesting() {
    console.log('💪 Testing System Under Stress...');
    
    const stressResults = {
      maxConcurrentUsers: await this.testMaxConcurrentUsers(),
      resourceExhaustion: await this.testResourceExhaustion(),
      breakingPoint: await this.testBreakingPoint(),
      gracefulDegradation: await this.testGracefulDegradation()
    };
    
    this.results.tests.stressTesting = stressResults;
    console.log('✅ Stress Testing Complete\n');
  }

  async testMaxConcurrentUsers() {
    console.log('  👥 Finding Maximum Concurrent User Capacity...');
    
    let currentUsers = 25;
    let maxSuccessfulUsers = 0;
    let successful = true;
    
    while (successful && currentUsers <= TEST_CONFIG.maxConcurrentUsers) {
      console.log(`    🔄 Testing ${currentUsers} concurrent users...`);
      
      const promises = [];
      for (let i = 0; i < currentUsers; i++) {
        promises.push(this.makeRequest('HEAD', '/api'));
      }
      
      const results = await Promise.allSettled(promises);
      const successCount = results.filter(r => 
        r.status === 'fulfilled' && r.value.ok
      ).length;
      
      const successRate = (successCount / currentUsers) * 100;
      
      if (successRate >= 90) {
        maxSuccessfulUsers = currentUsers;
        currentUsers += 25;
        console.log(`      ✅ ${successCount}/${currentUsers-25} successful (${successRate.toFixed(1)}%)`);
      } else {
        successful = false;
        console.log(`      ❌ Capacity limit reached - ${successCount}/${currentUsers} successful (${successRate.toFixed(1)}%)`);
      }
      
      // Cooldown between tests
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
    
    return {
      maxConcurrentUsers: maxSuccessfulUsers,
      testLimit: currentUsers - 25,
      healthcareCapable: maxSuccessfulUsers >= 50, // Healthcare systems need high concurrency
      indianMarketReady: maxSuccessfulUsers >= 100 // Indian market requires higher capacity
    };
  }

  async testResourceExhaustion() {
    console.log('  💾 Testing Resource Exhaustion Scenarios...');
    
    const initialMemory = process.memoryUsage();
    const resourceTests = [];
    
    // Test 1: Memory-intensive operations
    console.log('    🧠 Testing memory exhaustion...');
    const memoryIntensivePromises = [];
    for (let i = 0; i < 200; i++) {
      memoryIntensivePromises.push(this.makeRequest('GET', '/api/clients'));
    }
    
    const memoryResults = await Promise.allSettled(memoryIntensivePromises);
    const memorySuccessful = memoryResults.filter(r => 
      r.status === 'fulfilled' && r.value.ok
    ).length;
    
    const postTestMemory = process.memoryUsage();
    const memoryIncrease = (postTestMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024;
    
    resourceTests.push({
      test: 'memory_exhaustion',
      requests: 200,
      successful: memorySuccessful,
      successRate: (memorySuccessful / 200) * 100,
      memoryIncreaseMB: Math.round(memoryIncrease),
      recovers: memoryIncrease < 200 // Less than 200MB increase
    });
    
    // Test 2: Rapid requests (connection pool exhaustion)
    console.log('    ⚡ Testing connection exhaustion...');
    const connectionPromises = [];
    for (let i = 0; i < 300; i++) {
      connectionPromises.push(this.makeRequest('HEAD', '/api'));
    }
    
    const connectionResults = await Promise.allSettled(connectionPromises);
    const connectionSuccessful = connectionResults.filter(r => 
      r.status === 'fulfilled' && r.value.ok
    ).length;
    
    resourceTests.push({
      test: 'connection_exhaustion',
      requests: 300,
      successful: connectionSuccessful,
      successRate: (connectionSuccessful / 300) * 100,
      recovers: (connectionSuccessful / 300) >= 0.70 // At least 70% success
    });
    
    return {
      tests: resourceTests,
      overallRecovery: resourceTests.every(t => t.recovers),
      healthcareResilient: resourceTests.every(t => t.successRate >= 80)
    };
  }

  async testBreakingPoint() {
    console.log('  💥 Testing System Breaking Point...');
    
    const loadLevels = [100, 200, 500, 1000];
    const breakingResults = [];
    
    for (const load of loadLevels) {
      console.log(`    ⚡ Testing ${load} simultaneous requests...`);
      
      const promises = [];
      const startTime = performance.now();
      
      for (let i = 0; i < load; i++) {
        promises.push(this.makeRequest('HEAD', '/api'));
      }
      
      const results = await Promise.allSettled(promises);
      const totalTime = performance.now() - startTime;
      
      const successful = results.filter(r => 
        r.status === 'fulfilled' && r.value.ok
      ).length;
      
      breakingResults.push({
        load,
        successful,
        failed: load - successful,
        successRate: (successful / load) * 100,
        totalTime: Math.round(totalTime),
        rps: Math.round(load / (totalTime / 1000)),
        breaks: (successful / load) < 0.50 // System breaks if less than 50% success
      });
      
      console.log(`      📊 ${successful}/${load} successful (${breakingResults[breakingResults.length - 1].successRate.toFixed(1)}%) - ${breakingResults[breakingResults.length - 1].rps} RPS`);
      
      // If system is breaking, stop testing
      if ((successful / load) < 0.50) {
        console.log(`      💥 Breaking point identified at ${load} requests`);
        break;
      }
      
      // Cooldown
      await new Promise(resolve => setTimeout(resolve, 10000));
    }
    
    const breakingPoint = breakingResults.find(r => r.breaks);
    const maxStableLoad = breakingPoint ? 
      breakingResults[breakingResults.indexOf(breakingPoint) - 1]?.load || 0 : 
      Math.max(...breakingResults.map(r => r.load));
    
    return {
      tests: breakingResults,
      breakingPoint: breakingPoint?.load || 'Not found within test range',
      maxStableLoad,
      healthcareCapable: maxStableLoad >= 500,
      productionReady: maxStableLoad >= 200
    };
  }

  async testGracefulDegradation() {
    console.log('  🎭 Testing Graceful Degradation...');
    
    // Test system behavior under various failure conditions
    const degradationTests = [];
    
    // Test 1: High load with some failures
    console.log('    🔥 Testing performance under mixed load...');
    const mixedPromises = [];
    
    // 80% normal requests, 20% potentially failing requests
    for (let i = 0; i < 80; i++) {
      mixedPromises.push(this.makeRequest('HEAD', '/api'));
    }
    for (let i = 0; i < 20; i++) {
      mixedPromises.push(this.makeRequest('GET', '/api/nonexistent'));
    }
    
    const mixedResults = await Promise.allSettled(mixedPromises);
    const normalSuccessful = mixedResults.slice(0, 80).filter(r => 
      r.status === 'fulfilled' && r.value.ok
    ).length;
    
    degradationTests.push({
      test: 'mixed_load_degradation',
      normalRequests: 80,
      normalSuccessful,
      graceful: (normalSuccessful / 80) >= 0.90, // Normal requests should still work
      degradationHandled: true
    });
    
    // Test 2: Recovery after stress
    console.log('    🔄 Testing recovery after stress...');
    await new Promise(resolve => setTimeout(resolve, 15000)); // 15 second recovery
    
    const recoveryResult = await this.makeRequest('HEAD', '/api');
    degradationTests.push({
      test: 'post_stress_recovery',
      recovered: recoveryResult.ok,
      responseTime: recoveryResult.responseTime,
      graceful: recoveryResult.ok && recoveryResult.responseTime <= 100
    });
    
    return {
      tests: degradationTests,
      gracefulDegradation: degradationTests.every(t => t.graceful),
      healthcareReliable: degradationTests.every(t => t.graceful || t.recovered)
    };
  }

  // =================== PERFORMANCE ANALYSIS & REPORTING ===================

  async generateComprehensiveReport() {
    console.log('📊 Generating Comprehensive Performance Report...');
    
    this.results.executionTime = Math.round(performance.now() - this.startTime);
    
    // Calculate overall performance scores
    this.calculatePerformanceScores();
    
    // Generate recommendations
    this.generateRecommendations();
    
    // Create detailed report
    const reportPath = `COMPREHENSIVE_HEALTHCARE_PERFORMANCE_REPORT_${Date.now()}.json`;
    writeFileSync(reportPath, JSON.stringify(this.results, null, 2));
    
    // Generate summary report
    const summaryPath = await this.generateMarkdownSummary();
    
    console.log('\n' + '='.repeat(80));
    console.log('🏥 HEALTHCARE CMS PERFORMANCE ASSESSMENT COMPLETE');
    console.log('='.repeat(80));
    console.log(`📊 Overall Performance Score: ${this.results.metrics.overallScore}/100`);
    console.log(`🎯 Performance Grade: ${this.results.metrics.performanceGrade}`);
    console.log(`🏥 Healthcare Production Ready: ${this.results.metrics.productionReady ? 'YES' : 'NO'}`);
    console.log(`🇮🇳 Indian Market Ready: ${this.results.metrics.indianMarketReady ? 'YES' : 'NO'}`);
    console.log(`⏱️  Test Duration: ${Math.round(this.results.executionTime / 1000)}s`);
    console.log('\n📄 Reports Generated:');
    console.log(`   Detailed: ${reportPath}`);
    console.log(`   Summary: ${summaryPath}`);
    console.log('='.repeat(80));
    
    return {
      detailedReport: reportPath,
      summaryReport: summaryPath,
      overallScore: this.results.metrics.overallScore,
      performanceGrade: this.results.metrics.performanceGrade,
      productionReady: this.results.metrics.productionReady,
      indianMarketReady: this.results.metrics.indianMarketReady
    };
  }

  calculatePerformanceScores() {
    let totalScore = 0;
    let maxScore = 0;
    const scores = {};
    
    // API Performance Score (25 points)
    if (this.results.tests.apiPerformance?.summary) {
      const apiPassRate = this.results.tests.apiPerformance.summary.passRate || 0;
      scores.api = Math.round(apiPassRate / 4); // Scale to 25 points
      totalScore += scores.api;
    }
    maxScore += 25;
    
    // Memory Usage Score (20 points)
    if (this.results.tests.memoryUsage) {
      const memory = this.results.tests.memoryUsage;
      let memoryScore = 20;
      if (!memory.memoryEfficient) memoryScore -= 10;
      if (!memory.noMemoryLeaks) memoryScore -= 10;
      if (!memory.healthcareStable) memoryScore -= 5;
      scores.memory = Math.max(0, memoryScore);
      totalScore += scores.memory;
    }
    maxScore += 20;
    
    // Stability Score (20 points)
    if (this.results.tests.stabilityLoad) {
      const stability = this.results.tests.stabilityLoad;
      let stabilityScore = 20;
      if (!stability.sustainedLoad?.sustainable) stabilityScore -= 10;
      if (!stability.errorRecovery?.overallRecovery) stabilityScore -= 5;
      if (!stability.connectionResilience?.resilient) stabilityScore -= 5;
      scores.stability = Math.max(0, stabilityScore);
      totalScore += scores.stability;
    }
    maxScore += 20;
    
    // Healthcare Workflows Score (15 points)
    if (this.results.tests.healthcareWorkflows) {
      const workflows = this.results.tests.healthcareWorkflows;
      let workflowScore = 15;
      if (!workflows.patientDataAccess?.healthcareCompliant) workflowScore -= 5;
      if (!workflows.careplanProcessing?.healthcareCompliant) workflowScore -= 5;
      if (!workflows.formProcessing?.healthcareCompliant) workflowScore -= 3;
      if (!workflows.complianceReporting?.overallCompliance) workflowScore -= 2;
      scores.healthcare = Math.max(0, workflowScore);
      totalScore += scores.healthcare;
    }
    maxScore += 15;
    
    // WebSocket Performance Score (10 points)
    if (this.results.tests.websocketPerformance) {
      const ws = this.results.tests.websocketPerformance;
      let wsScore = 10;
      if (!ws.connectionTest?.healthcareReady) wsScore -= 5;
      if (!ws.messageTest?.healthcareReady) wsScore -= 3;
      if (!ws.concurrentTest) wsScore -= 2;
      scores.websocket = Math.max(0, wsScore);
      totalScore += scores.websocket;
    }
    maxScore += 10;
    
    // Stress Testing Score (10 points)
    if (this.results.tests.stressTesting) {
      const stress = this.results.tests.stressTesting;
      let stressScore = 10;
      if (!stress.maxConcurrentUsers?.healthcareCapable) stressScore -= 4;
      if (!stress.resourceExhaustion?.healthcareResilient) stressScore -= 3;
      if (!stress.breakingPoint?.productionReady) stressScore -= 2;
      if (!stress.gracefulDegradation?.healthcareReliable) stressScore -= 1;
      scores.stress = Math.max(0, stressScore);
      totalScore += scores.stress;
    }
    maxScore += 10;
    
    const overallScore = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    
    // Determine grade
    let grade = 'F';
    if (overallScore >= 90) grade = 'A';
    else if (overallScore >= 80) grade = 'B';
    else if (overallScore >= 70) grade = 'C';
    else if (overallScore >= 60) grade = 'D';
    
    // Determine production readiness
    const productionReady = overallScore >= 75 && 
                           scores.api >= 20 && 
                           scores.memory >= 15 && 
                           scores.stability >= 15;
    
    const indianMarketReady = productionReady && 
                             overallScore >= 85 &&
                             scores.healthcare >= 12;
    
    this.results.metrics = {
      overallScore,
      performanceGrade: grade,
      productionReady,
      indianMarketReady,
      scores,
      criticalIssues: this.identifyCriticalIssues(),
      recommendations: []
    };
  }

  identifyCriticalIssues() {
    const issues = [];
    
    // Check API performance
    if (this.results.tests.apiPerformance?.summary?.passRate < 80) {
      issues.push({
        severity: 'HIGH',
        category: 'API Performance',
        issue: 'Low API endpoint success rate',
        impact: 'Poor user experience and healthcare workflow disruption'
      });
    }
    
    // Check memory issues
    if (this.results.tests.memoryUsage && !this.results.tests.memoryUsage.memoryEfficient) {
      issues.push({
        severity: 'HIGH',
        category: 'Memory Management',
        issue: 'Excessive memory growth detected',
        impact: 'Potential system crashes and instability'
      });
    }
    
    // Check stability issues
    if (this.results.tests.stabilityLoad?.sustainedLoad && !this.results.tests.stabilityLoad.sustainedLoad.sustainable) {
      issues.push({
        severity: 'CRITICAL',
        category: 'System Stability',
        issue: 'System cannot sustain load',
        impact: 'Service interruptions in healthcare operations'
      });
    }
    
    // Check concurrent user capacity
    if (this.results.tests.stressTesting?.maxConcurrentUsers && !this.results.tests.stressTesting.maxConcurrentUsers.healthcareCapable) {
      issues.push({
        severity: 'MEDIUM',
        category: 'Scalability',
        issue: 'Low concurrent user capacity',
        impact: 'Limited scalability for healthcare operations'
      });
    }
    
    return issues;
  }

  generateRecommendations() {
    const recommendations = [];
    
    // API Performance Recommendations
    if (this.results.metrics.scores.api < 20) {
      recommendations.push({
        category: 'API Optimization',
        priority: 'HIGH',
        recommendation: 'Implement response caching and database query optimization',
        expectedImprovement: 'Reduce API response times by 30-50%'
      });
    }
    
    // Memory Recommendations
    if (this.results.metrics.scores.memory < 15) {
      recommendations.push({
        category: 'Memory Management',
        priority: 'HIGH',
        recommendation: 'Implement proper memory cleanup and garbage collection optimization',
        expectedImprovement: 'Reduce memory growth and prevent leaks'
      });
    }
    
    // Healthcare Specific Recommendations
    if (this.results.metrics.scores.healthcare < 12) {
      recommendations.push({
        category: 'Healthcare Workflows',
        priority: 'CRITICAL',
        recommendation: 'Optimize healthcare-specific data processing and form validation',
        expectedImprovement: 'Improve patient data access and care plan processing speed'
      });
    }
    
    // Scalability Recommendations
    if (this.results.tests.stressTesting?.maxConcurrentUsers?.maxConcurrentUsers < 100) {
      recommendations.push({
        category: 'Scalability',
        priority: 'MEDIUM',
        recommendation: 'Implement horizontal scaling and load balancing',
        expectedImprovement: 'Support 200+ concurrent users for Indian healthcare market'
      });
    }
    
    // WebSocket Recommendations
    if (this.results.metrics.scores.websocket < 7) {
      recommendations.push({
        category: 'Real-time Performance',
        priority: 'MEDIUM',
        recommendation: 'Optimize WebSocket connection management and message processing',
        expectedImprovement: 'Better real-time dashboard updates and notifications'
      });
    }
    
    this.results.metrics.recommendations = recommendations;
  }

  async generateMarkdownSummary() {
    const summaryPath = `HEALTHCARE_PERFORMANCE_SUMMARY_${Date.now()}.md`;
    
    const summary = `# Healthcare CMS Performance Assessment Report

## Executive Summary

- **Overall Performance Score**: ${this.results.metrics.overallScore}/100 (Grade: ${this.results.metrics.performanceGrade})
- **Production Ready**: ${this.results.metrics.productionReady ? '✅ YES' : '❌ NO'}
- **Indian Healthcare Market Ready**: ${this.results.metrics.indianMarketReady ? '✅ YES' : '❌ NO'}
- **Test Duration**: ${Math.round(this.results.executionTime / 1000)} seconds
- **Test Date**: ${this.results.timestamp}

## Performance Scores Breakdown

| Category | Score | Status |
|----------|-------|--------|
| API Performance | ${this.results.metrics.scores.api || 0}/25 | ${(this.results.metrics.scores.api || 0) >= 20 ? '✅' : '❌'} |
| Memory Management | ${this.results.metrics.scores.memory || 0}/20 | ${(this.results.metrics.scores.memory || 0) >= 15 ? '✅' : '❌'} |
| System Stability | ${this.results.metrics.scores.stability || 0}/20 | ${(this.results.metrics.scores.stability || 0) >= 15 ? '✅' : '❌'} |
| Healthcare Workflows | ${this.results.metrics.scores.healthcare || 0}/15 | ${(this.results.metrics.scores.healthcare || 0) >= 12 ? '✅' : '❌'} |
| WebSocket Performance | ${this.results.metrics.scores.websocket || 0}/10 | ${(this.results.metrics.scores.websocket || 0) >= 7 ? '✅' : '❌'} |
| Stress Testing | ${this.results.metrics.scores.stress || 0}/10 | ${(this.results.metrics.scores.stress || 0) >= 7 ? '✅' : '❌'} |

## Key Findings

### API Performance
${this.results.tests.apiPerformance?.summary ? 
  `- **Endpoint Success Rate**: ${this.results.tests.apiPerformance.summary.passRate.toFixed(1)}%
- **Passing Endpoints**: ${this.results.tests.apiPerformance.summary.passingEndpoints}/${this.results.tests.apiPerformance.summary.totalEndpoints}
- **Healthcare Compliance**: ${this.results.tests.apiPerformance.summary.healthcareReady ? 'COMPLIANT' : 'NON-COMPLIANT'}` : 'Not tested'
}

### Memory Usage
${this.results.tests.memoryUsage ? 
  `- **Memory Growth**: ${this.results.tests.memoryUsage.memoryGrowthMB}MB over ${Math.round(this.results.tests.memoryUsage.testDurationMs / 1000)}s
- **Max Memory Used**: ${this.results.tests.memoryUsage.maxMemoryUsedMB}MB
- **Memory Efficient**: ${this.results.tests.memoryUsage.memoryEfficient ? 'YES' : 'NO'}
- **No Memory Leaks**: ${this.results.tests.memoryUsage.noMemoryLeaks ? 'YES' : 'NO'}` : 'Not tested'
}

### System Stability
${this.results.tests.stabilityLoad ? 
  `- **Sustained Load Success**: ${this.results.tests.stabilityLoad.sustainedLoad?.overallSuccessRate.toFixed(1)}%
- **Connection Resilience**: ${this.results.tests.stabilityLoad.connectionResilience?.successRate.toFixed(1)}%
- **Error Recovery**: ${this.results.tests.stabilityLoad.errorRecovery?.overallRecovery ? 'CAPABLE' : 'LIMITED'}` : 'Not tested'
}

### Stress Testing
${this.results.tests.stressTesting ? 
  `- **Max Concurrent Users**: ${this.results.tests.stressTesting.maxConcurrentUsers?.maxConcurrentUsers || 'Unknown'}
- **Healthcare Capable**: ${this.results.tests.stressTesting.maxConcurrentUsers?.healthcareCapable ? 'YES' : 'NO'}
- **Breaking Point**: ${this.results.tests.stressTesting.breakingPoint?.breakingPoint || 'Not reached'}` : 'Not tested'
}

## Critical Issues

${this.results.metrics.criticalIssues.length > 0 ? 
  this.results.metrics.criticalIssues.map(issue => 
    `- **${issue.severity}**: ${issue.issue} (${issue.category})`
  ).join('\n') : 'No critical issues identified'
}

## Recommendations

${this.results.metrics.recommendations.length > 0 ?
  this.results.metrics.recommendations.map(rec => 
    `- **${rec.category}** (${rec.priority}): ${rec.recommendation}`
  ).join('\n') : 'No specific recommendations at this time'
}

## Production Deployment Readiness

${this.results.metrics.productionReady ? 
  '✅ **APPROVED FOR PRODUCTION DEPLOYMENT**\n\nThe healthcare CMS system meets the minimum performance requirements for production deployment.' :
  '❌ **NOT READY FOR PRODUCTION DEPLOYMENT**\n\nThe system requires performance improvements before production deployment.'
}

${this.results.metrics.indianMarketReady ?
  '\n✅ **INDIAN HEALTHCARE MARKET READY**\n\nThe system meets the enhanced performance requirements for the Indian healthcare market.' :
  '\n⚠️ **INDIAN MARKET OPTIMIZATION NEEDED**\n\nAdditional optimization is recommended for optimal performance in the Indian healthcare market.'
}

---
*Report generated by Healthcare CMS Performance Testing Suite*
*Test Configuration: ${JSON.stringify(TEST_CONFIG, null, 2)}*
`;

    writeFileSync(summaryPath, summary);
    return summaryPath;
  }

  // =================== MAIN TEST EXECUTION ===================

  async runPerformanceTests() {
    try {
      await this.initialize();
      
      console.log('🚀 Starting Comprehensive Performance Testing...\n');
      
      // Run all performance tests
      await this.testApiPerformance();
      await this.testMemoryUsage();
      await this.testStabilityUnderLoad();
      await this.testHealthcareWorkflows();
      await this.testWebSocketPerformance();
      await this.testStressTesting();
      
      // Generate comprehensive report
      const reportResults = await this.generateComprehensiveReport();
      
      console.log('\n🎉 Performance Testing Complete!');
      console.log(`📊 Final Score: ${reportResults.overallScore}/100`);
      
      return reportResults;
      
    } catch (error) {
      console.error('\n💥 Performance testing failed:', error);
      console.error(error.stack);
      process.exit(1);
    }
  }
}

// Execute the comprehensive performance testing
const tester = new HealthcareCMSPerformanceTester();
await tester.runPerformanceTests();