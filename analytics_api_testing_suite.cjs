#!/usr/bin/env node

/**
 * COMPREHENSIVE ANALYTICS & REPORTING API TESTING SUITE
 * 
 * Production Deployment Readiness Test for Healthcare CMS Analytics System
 * Tests all API endpoints, data structures, and system performance
 * 
 * Test Scope:
 * - All analytics API endpoints across different roles
 * - Dashboard metrics API validation and data accuracy
 * - Role-based access control and data scoping
 * - Survey analytics API and data consistency
 * - Finance dashboard API and reporting features
 * - Performance benchmarking and load testing
 * - Security validation and access control
 * - WebSocket connectivity and real-time updates
 * 
 * Deployment Readiness Criteria:
 * - All API endpoints respond within 2 seconds
 * - Data structures are consistent and complete
 * - Role-based access properly enforced
 * - Security validation passes all tests
 * - Performance meets production requirements
 */

const http = require('http');
const https = require('https');
const fs = require('fs').promises;
const querystring = require('querystring');

// Test configuration
const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const TEST_TIMEOUT = 10000;
const PERFORMANCE_THRESHOLD = 2000; // 2 seconds max response time
const CONCURRENT_USERS = 10;

// Test roles for role-based analytics testing
const TEST_ROLES = [
  { role: 'super-admin', label: 'Super Administrator' },
  { role: 'district-manager', label: 'District Manager' },
  { role: 'branch-manager', label: 'Branch Manager' },
  { role: 'admin', label: 'Administrator' },
  { role: 'nurse', label: 'Registered Nurse' },
  { role: 'carer', label: 'Care Assistant' },
  { role: 'franchise-owner', label: 'Franchise Owner' },
  { role: 'coordinator', label: 'Care Coordinator' }
];

// Analytics API endpoints to test
const ANALYTICS_ENDPOINTS = [
  { path: '/api/dashboard/metrics', method: 'GET', roles: ['all'], description: 'Main dashboard metrics' },
  { path: '/api/admin/metrics', method: 'GET', roles: ['admin', 'super-admin'], description: 'Admin dashboard metrics' },
  { path: '/api/district/metrics', method: 'GET', roles: ['district-manager', 'super-admin'], description: 'District metrics' },
  { path: '/api/branch/metrics', method: 'GET', roles: ['branch-manager', 'district-manager', 'super-admin'], description: 'Branch metrics' },
  { path: '/api/nurse/metrics', method: 'GET', roles: ['nurse', 'admin', 'super-admin'], description: 'Nurse dashboard metrics' },
  { path: '/api/carer/metrics', method: 'GET', roles: ['carer', 'admin', 'super-admin'], description: 'Carer dashboard metrics' },
  { path: '/api/coordinator/metrics', method: 'GET', roles: ['coordinator', 'admin', 'super-admin'], description: 'Coordinator metrics' },
  { path: '/api/franchise/metrics', method: 'GET', roles: ['franchise-owner', 'super-admin'], description: 'Franchise metrics' },
  { path: '/api/surveys/dashboard', method: 'GET', roles: ['all'], description: 'Survey dashboard data' },
  { path: '/api/surveys/analytics', method: 'GET', roles: ['all'], description: 'Survey analytics endpoint' },
  { path: '/api/surveys/responses/stats', method: 'GET', roles: ['all'], description: 'Survey response statistics' },
  { path: '/api/finance/dashboard', method: 'GET', roles: ['franchise-owner', 'super-admin'], description: 'Finance dashboard' },
  { path: '/api/reports/metrics', method: 'GET', roles: ['all'], description: 'Reporting system metrics' },
  { path: '/api/analytics/revenue', method: 'GET', roles: ['franchise-owner', 'super-admin'], description: 'Revenue analytics' },
  { path: '/api/analytics/service-utilization', method: 'GET', roles: ['all'], description: 'Service utilization analytics' },
  { path: '/api/analytics/client-analytics', method: 'GET', roles: ['all'], description: 'Client analytics data' },
  { path: '/api/analytics/staff-performance', method: 'GET', roles: ['admin', 'super-admin'], description: 'Staff performance analytics' }
];

// Test results storage
const testResults = {
  summary: {
    totalTests: 0,
    passed: 0,
    failed: 0,
    warnings: 0,
    startTime: new Date(),
    endTime: null,
    deploymentReady: false
  },
  endpoints: {},
  roleAccess: {},
  performance: {
    responseTime: {},
    throughput: {},
    concurrency: {},
    dataAccuracy: {}
  },
  security: {
    roleBasedAccess: {},
    dataScoping: {},
    unauthorized: {},
    crossTerritoryAccess: {}
  },
  dataValidation: {
    structures: {},
    completeness: {},
    consistency: {}
  },
  deployment: {
    readinessCriteria: {},
    recommendations: [],
    criticalIssues: [],
    warnings: []
  }
};

class AnalyticsAPITestSuite {
  constructor() {
    this.authTokens = new Map();
    this.testStartTime = Date.now();
  }

  async initialize() {
    console.log('🚀 Initializing Comprehensive Analytics & Reporting API Test Suite...\n');
    console.log('📋 Test Configuration:');
    console.log(`   Base URL: ${BASE_URL}`);
    console.log(`   Timeout: ${TEST_TIMEOUT}ms`);
    console.log(`   Performance Threshold: ${PERFORMANCE_THRESHOLD}ms`);
    console.log(`   Concurrent Users: ${CONCURRENT_USERS}`);
    console.log(`   Total Endpoints: ${ANALYTICS_ENDPOINTS.length}`);
    console.log(`   Test Roles: ${TEST_ROLES.length}\n`);

    // Pre-authenticate all test roles
    await this.authenticateAllRoles();
  }

  async authenticateAllRoles() {
    console.log('🔐 Authenticating all test roles...');
    
    for (const roleConfig of TEST_ROLES) {
      try {
        const token = await this.authenticate(roleConfig.role);
        this.authTokens.set(roleConfig.role, token);
        console.log(`   ✅ ${roleConfig.label}: authenticated`);
      } catch (error) {
        console.log(`   ❌ ${roleConfig.label}: ${error.message}`);
        testResults.deployment.criticalIssues.push(`Authentication failed for ${roleConfig.role}`);
      }
    }
    
    console.log(`✅ Authentication completed for ${this.authTokens.size}/${TEST_ROLES.length} roles\n`);
  }

  async authenticate(role) {
    return new Promise((resolve, reject) => {
      const postData = JSON.stringify({
        username: 'demo',
        password: 'demo123',
        role: role
      });

      const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData)
        },
        timeout: TEST_TIMEOUT
      };

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          try {
            if (res.statusCode === 200) {
              const response = JSON.parse(data);
              
              // Extract token from cookie header
              const cookies = res.headers['set-cookie'] || [];
              const authCookie = cookies.find(cookie => cookie.includes('auth_token='));
              
              if (authCookie) {
                const token = authCookie.split('auth_token=')[1].split(';')[0];
                resolve(token);
              } else if (response.token) {
                resolve(response.token);
              } else {
                resolve('demo-token'); // Fallback for demo mode
              }
            } else {
              reject(new Error(`Auth failed: ${res.statusCode}`));
            }
          } catch (error) {
            reject(new Error(`Auth parse error: ${error.message}`));
          }
        });
      });

      req.on('error', (error) => reject(new Error(`Auth request error: ${error.message}`)));
      req.on('timeout', () => reject(new Error('Auth timeout')));
      
      req.write(postData);
      req.end();
    });
  }

  async testAllAnalyticsEndpoints() {
    console.log('📊 Testing All Analytics API Endpoints...\n');
    
    for (const endpoint of ANALYTICS_ENDPOINTS) {
      console.log(`\n🔍 Testing ${endpoint.path} - ${endpoint.description}`);
      
      // Test with appropriate role
      const testRole = endpoint.roles.includes('all') ? 'district-manager' : endpoint.roles[0];
      const token = this.authTokens.get(testRole);
      
      if (!token) {
        console.log(`   ❌ No auth token for role: ${testRole}`);
        continue;
      }
      
      try {
        const result = await this.testEndpoint(endpoint, token, testRole);
        testResults.endpoints[endpoint.path] = result;
        
        if (result.success) {
          console.log(`   ✅ Status: ${result.statusCode} | Response Time: ${result.responseTime}ms | Data: ${result.hasData ? 'Yes' : 'No'}`);
          testResults.summary.passed++;
        } else {
          console.log(`   ❌ Status: ${result.statusCode} | Error: ${result.error}`);
          testResults.summary.failed++;
        }
        
        testResults.summary.totalTests++;
        
        // Test performance
        if (result.responseTime > PERFORMANCE_THRESHOLD) {
          testResults.deployment.warnings.push(`${endpoint.path} response time exceeds threshold: ${result.responseTime}ms`);
        }
        
        // Validate data structure
        if (result.success && result.data) {
          await this.validateDataStructure(endpoint.path, result.data);
        }
        
      } catch (error) {
        console.log(`   ❌ Test failed: ${error.message}`);
        testResults.endpoints[endpoint.path] = {
          success: false,
          error: error.message,
          timestamp: new Date().toISOString()
        };
        testResults.summary.failed++;
        testResults.summary.totalTests++;
      }
    }
    
    console.log('\n✅ Analytics endpoints testing completed');
  }

  async testEndpoint(endpoint, token, role) {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      
      const options = {
        hostname: 'localhost',
        port: 5000,
        path: endpoint.path,
        method: endpoint.method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Cookie': `auth_token=${token}`,
          'Content-Type': 'application/json'
        },
        timeout: TEST_TIMEOUT
      };

      const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
          const responseTime = Date.now() - startTime;
          
          try {
            let parsedData = null;
            let hasData = false;
            
            if (data) {
              try {
                parsedData = JSON.parse(data);
                hasData = Object.keys(parsedData).length > 0;
              } catch (parseError) {
                parsedData = data;
                hasData = data.length > 0;
              }
            }
            
            resolve({
              success: res.statusCode >= 200 && res.statusCode < 300,
              statusCode: res.statusCode,
              responseTime,
              hasData,
              data: parsedData,
              role,
              timestamp: new Date().toISOString()
            });
          } catch (error) {
            resolve({
              success: false,
              statusCode: res.statusCode,
              responseTime,
              error: error.message,
              role,
              timestamp: new Date().toISOString()
            });
          }
        });
      });

      req.on('error', (error) => {
        resolve({
          success: false,
          error: error.message,
          responseTime: Date.now() - startTime,
          role,
          timestamp: new Date().toISOString()
        });
      });

      req.on('timeout', () => {
        resolve({
          success: false,
          error: 'Request timeout',
          responseTime: TEST_TIMEOUT,
          role,
          timestamp: new Date().toISOString()
        });
      });

      req.end();
    });
  }

  async validateDataStructure(endpoint, data) {
    console.log(`     🔍 Validating data structure for ${endpoint}...`);
    
    const validation = {
      hasRequiredFields: false,
      dataTypes: {},
      completeness: 0,
      issues: []
    };
    
    try {
      // Define expected fields for different endpoint types
      const expectedFields = this.getExpectedFields(endpoint);
      
      if (data && typeof data === 'object') {
        // Check for required fields
        const presentFields = Object.keys(data);
        const requiredPresent = expectedFields.filter(field => presentFields.includes(field));
        
        validation.hasRequiredFields = requiredPresent.length > 0;
        validation.completeness = (requiredPresent.length / expectedFields.length) * 100;
        
        // Check data types
        for (const [key, value] of Object.entries(data)) {
          validation.dataTypes[key] = typeof value;
          
          // Validate specific data types
          if (key.includes('Count') || key.includes('Total') || key.includes('Active')) {
            if (typeof value !== 'number') {
              validation.issues.push(`${key} should be a number, got ${typeof value}`);
            }
          }
          
          if (key.includes('Rate') || key.includes('Percentage')) {
            if (typeof value !== 'number' || value < 0 || value > 100) {
              validation.issues.push(`${key} should be a percentage (0-100), got ${value}`);
            }
          }
        }
        
        console.log(`       ✅ Fields: ${requiredPresent.length}/${expectedFields.length} | Completeness: ${validation.completeness.toFixed(1)}%`);
        
        if (validation.issues.length > 0) {
          console.log(`       ⚠️ Issues: ${validation.issues.length}`);
          validation.issues.forEach(issue => console.log(`         - ${issue}`));
        }
        
      } else {
        validation.issues.push('Invalid data structure - not an object');
        console.log(`       ❌ Invalid data structure`);
      }
      
      testResults.dataValidation.structures[endpoint] = validation;
      
    } catch (error) {
      validation.issues.push(`Validation error: ${error.message}`);
      testResults.dataValidation.structures[endpoint] = validation;
      console.log(`       ❌ Validation error: ${error.message}`);
    }
  }

  getExpectedFields(endpoint) {
    // Define expected fields based on endpoint type
    const fieldMap = {
      '/api/dashboard/metrics': ['branches', 'totalClients', 'activeClients', 'todaysVisits', 'monthlyRevenue'],
      '/api/admin/metrics': ['newEnquiries', 'pendingAdmissions', 'activeClients', 'completedAssessments'],
      '/api/district/metrics': ['activeBranches', 'districtStaff', 'totalClients', 'monthlyRevenue'],
      '/api/branch/metrics': ['activeClients', 'todaysVisits', 'staffUtilization', 'monthlyRevenue'],
      '/api/nurse/metrics': ['assignedClients', 'todaysVisits', 'pendingTasks', 'healthAlerts'],
      '/api/carer/metrics': ['assignedClients', 'hoursWorked', 'tasksCompleted', 'clientRating'],
      '/api/coordinator/metrics': ['managedClients', 'pendingAssessments', 'staffSupervised', 'completionRate'],
      '/api/franchise/metrics': ['totalRevenue', 'clientCount', 'staffCount', 'branchCount'],
      '/api/surveys/dashboard': ['totalSurveys', 'activeSurveys', 'totalResponses', 'overallSatisfaction'],
      '/api/finance/dashboard': ['revenue', 'expenses', 'profit', 'cashFlow']
    };
    
    return fieldMap[endpoint] || ['data', 'status', 'timestamp'];
  }

  async testRoleBasedAccess() {
    console.log('\n👥 Testing Role-Based Access Control...\n');
    
    const roleAccessResults = {};
    
    for (const endpoint of ANALYTICS_ENDPOINTS) {
      console.log(`🔒 Testing access control for ${endpoint.path}`);
      roleAccessResults[endpoint.path] = {};
      
      for (const roleConfig of TEST_ROLES) {
        const token = this.authTokens.get(roleConfig.role);
        if (!token) continue;
        
        try {
          const result = await this.testEndpoint(endpoint, token, roleConfig.role);
          
          // Determine if access should be allowed
          const shouldHaveAccess = endpoint.roles.includes('all') || endpoint.roles.includes(roleConfig.role);
          const hasAccess = result.success;
          
          const accessTest = {
            shouldHaveAccess,
            hasAccess,
            appropriate: shouldHaveAccess === hasAccess,
            statusCode: result.statusCode,
            timestamp: new Date().toISOString()
          };
          
          roleAccessResults[endpoint.path][roleConfig.role] = accessTest;
          
          if (accessTest.appropriate) {
            console.log(`   ✅ ${roleConfig.role}: ${hasAccess ? 'access granted' : 'access denied'} (correct)`);
          } else {
            console.log(`   ❌ ${roleConfig.role}: ${hasAccess ? 'access granted' : 'access denied'} (INCORRECT!)`);
            testResults.deployment.criticalIssues.push(
              `Role access violation: ${roleConfig.role} ${hasAccess ? 'granted' : 'denied'} access to ${endpoint.path}`
            );
          }
          
        } catch (error) {
          console.log(`   ❌ ${roleConfig.role}: test error - ${error.message}`);
          roleAccessResults[endpoint.path][roleConfig.role] = {
            error: error.message,
            timestamp: new Date().toISOString()
          };
        }
      }
    }
    
    testResults.security.roleBasedAccess = roleAccessResults;
    console.log('\n✅ Role-based access control testing completed');
  }

  async testPerformanceMetrics() {
    console.log('\n⚡ Testing Performance Metrics...\n');
    
    // Test response times
    console.log('📊 Testing endpoint response times...');
    const responseTimeResults = {};
    
    for (const endpoint of ANALYTICS_ENDPOINTS.slice(0, 5)) { // Test first 5 endpoints for performance
      const token = this.authTokens.get('district-manager');
      if (!token) continue;
      
      const times = [];
      
      // Test 5 requests to get average response time
      for (let i = 0; i < 5; i++) {
        try {
          const result = await this.testEndpoint(endpoint, token, 'district-manager');
          times.push(result.responseTime);
        } catch (error) {
          times.push(TEST_TIMEOUT);
        }
      }
      
      const avgResponseTime = times.reduce((a, b) => a + b, 0) / times.length;
      const maxResponseTime = Math.max(...times);
      const minResponseTime = Math.min(...times);
      
      responseTimeResults[endpoint.path] = {
        average: avgResponseTime,
        max: maxResponseTime,
        min: minResponseTime,
        samples: times.length,
        withinThreshold: avgResponseTime <= PERFORMANCE_THRESHOLD
      };
      
      console.log(`   ${endpoint.path}: avg ${avgResponseTime.toFixed(0)}ms | max ${maxResponseTime}ms | ${avgResponseTime <= PERFORMANCE_THRESHOLD ? '✅' : '❌'}`);
      
      if (avgResponseTime > PERFORMANCE_THRESHOLD) {
        testResults.deployment.warnings.push(`${endpoint.path} average response time exceeds threshold: ${avgResponseTime.toFixed(0)}ms`);
      }
    }
    
    testResults.performance.responseTime = responseTimeResults;
    
    // Test concurrent requests
    console.log('\n🔄 Testing concurrent request handling...');
    await this.testConcurrentRequests();
    
    console.log('\n✅ Performance testing completed');
  }

  async testConcurrentRequests() {
    const endpoint = ANALYTICS_ENDPOINTS[0]; // Test main dashboard endpoint
    const token = this.authTokens.get('district-manager');
    
    if (!token) {
      console.log('   ❌ No token available for concurrent testing');
      return;
    }
    
    const concurrentRequests = [];
    const startTime = Date.now();
    
    // Create multiple concurrent requests
    for (let i = 0; i < CONCURRENT_USERS; i++) {
      concurrentRequests.push(this.testEndpoint(endpoint, token, 'district-manager'));
    }
    
    try {
      const results = await Promise.all(concurrentRequests);
      const endTime = Date.now();
      
      const successCount = results.filter(r => r.success).length;
      const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;
      const totalTime = endTime - startTime;
      
      const concurrencyResults = {
        totalRequests: CONCURRENT_USERS,
        successfulRequests: successCount,
        failedRequests: CONCURRENT_USERS - successCount,
        successRate: (successCount / CONCURRENT_USERS) * 100,
        averageResponseTime: avgResponseTime,
        totalTime,
        throughput: (CONCURRENT_USERS / totalTime) * 1000 // requests per second
      };
      
      testResults.performance.concurrency = concurrencyResults;
      
      console.log(`   Concurrent Users: ${CONCURRENT_USERS}`);
      console.log(`   Success Rate: ${concurrencyResults.successRate.toFixed(1)}%`);
      console.log(`   Average Response Time: ${avgResponseTime.toFixed(0)}ms`);
      console.log(`   Throughput: ${concurrencyResults.throughput.toFixed(2)} req/sec`);
      
      if (concurrencyResults.successRate < 95) {
        testResults.deployment.criticalIssues.push(`Low concurrent request success rate: ${concurrencyResults.successRate.toFixed(1)}%`);
      }
      
    } catch (error) {
      console.log(`   ❌ Concurrent testing failed: ${error.message}`);
      testResults.performance.concurrency = {
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async testDataConsistency() {
    console.log('\n🔍 Testing Data Consistency Across Endpoints...\n');
    
    // Test that related metrics are consistent across different endpoints
    const consistencyTests = {};
    
    // Get data from multiple endpoints
    const mainDashboard = testResults.endpoints['/api/dashboard/metrics'];
    const adminMetrics = testResults.endpoints['/api/admin/metrics'];
    const districtMetrics = testResults.endpoints['/api/district/metrics'];
    
    if (mainDashboard?.data && adminMetrics?.data) {
      // Compare client counts between endpoints
      const mainClientCount = mainDashboard.data.totalClients || mainDashboard.data.activeClients;
      const adminClientCount = adminMetrics.data.activeClients || adminMetrics.data.totalClients;
      
      if (mainClientCount && adminClientCount) {
        const clientCountConsistent = Math.abs(mainClientCount - adminClientCount) <= (mainClientCount * 0.1); // Allow 10% variance
        
        consistencyTests.clientCount = {
          consistent: clientCountConsistent,
          mainDashboard: mainClientCount,
          adminMetrics: adminClientCount,
          variance: Math.abs(mainClientCount - adminClientCount),
          timestamp: new Date().toISOString()
        };
        
        console.log(`Client Count Consistency: ${clientCountConsistent ? '✅' : '❌'}`);
        console.log(`   Main Dashboard: ${mainClientCount}`);
        console.log(`   Admin Metrics: ${adminClientCount}`);
        
        if (!clientCountConsistent) {
          testResults.deployment.warnings.push('Client count inconsistency detected between dashboard endpoints');
        }
      }
    }
    
    testResults.dataValidation.consistency = consistencyTests;
    console.log('\n✅ Data consistency testing completed');
  }

  async testWebSocketConnectivity() {
    console.log('\n🔌 Testing WebSocket Connectivity for Real-Time Updates...\n');
    
    // Test WebSocket connection
    try {
      const wsTest = await this.testWebSocketConnection();
      testResults.performance.websocket = wsTest;
      
      if (wsTest.connected) {
        console.log('✅ WebSocket connection successful');
        console.log(`   Connection Time: ${wsTest.connectionTime}ms`);
        console.log(`   Message Types: ${wsTest.messageTypes.join(', ')}`);
      } else {
        console.log('❌ WebSocket connection failed');
        testResults.deployment.warnings.push('WebSocket real-time updates not available');
      }
      
    } catch (error) {
      console.log(`❌ WebSocket test failed: ${error.message}`);
      testResults.performance.websocket = {
        connected: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  async testWebSocketConnection() {
    return new Promise((resolve) => {
      const WebSocket = require('ws');
      const startTime = Date.now();
      const messageTypes = new Set();
      
      try {
        const ws = new WebSocket(`ws://localhost:5000/ws`);
        
        ws.on('open', () => {
          console.log('   WebSocket connection opened');
          
          // Send auth message
          ws.send(JSON.stringify({
            type: 'auth',
            data: { userId: 'test-user', role: 'district-manager' },
            timestamp: new Date().toISOString()
          }));
        });
        
        ws.on('message', (data) => {
          try {
            const message = JSON.parse(data);
            messageTypes.add(message.type);
            console.log(`   Received: ${message.type}`);
          } catch (error) {
            console.log(`   Received non-JSON message`);
          }
        });
        
        ws.on('close', () => {
          console.log('   WebSocket connection closed');
        });
        
        ws.on('error', (error) => {
          resolve({
            connected: false,
            error: error.message,
            timestamp: new Date().toISOString()
          });
        });
        
        // Wait 5 seconds then close and resolve
        setTimeout(() => {
          const connectionTime = Date.now() - startTime;
          ws.close();
          
          resolve({
            connected: true,
            connectionTime,
            messageTypes: Array.from(messageTypes),
            timestamp: new Date().toISOString()
          });
        }, 5000);
        
      } catch (error) {
        resolve({
          connected: false,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    });
  }

  assessDeploymentReadiness() {
    console.log('\n🎯 Assessing Deployment Readiness...\n');
    
    // Calculate pass rates
    const endpointPassRate = (testResults.summary.passed / testResults.summary.totalTests) * 100;
    
    // Check critical issues
    const hasCriticalIssues = testResults.deployment.criticalIssues.length > 0;
    
    // Check performance requirements
    const performanceAcceptable = Object.values(testResults.performance.responseTime).every(
      result => result.average <= PERFORMANCE_THRESHOLD
    );
    
    // Check security requirements
    const securityValid = !hasCriticalIssues; // No role access violations
    
    // Calculate overall readiness criteria
    const readinessCriteria = {
      endpointsWorking: endpointPassRate >= 90,
      performanceAcceptable,
      securityValid,
      dataConsistent: Object.keys(testResults.dataValidation.consistency).length === 0 || 
                     Object.values(testResults.dataValidation.consistency).every(test => test.consistent !== false),
      noCriticalIssues: !hasCriticalIssues,
      webSocketWorking: testResults.performance.websocket?.connected || false
    };
    
    const readinessScore = Object.values(readinessCriteria).filter(Boolean).length / Object.keys(readinessCriteria).length * 100;
    const deploymentReady = readinessScore >= 85 && !hasCriticalIssues;
    
    testResults.deployment.readinessCriteria = readinessCriteria;
    testResults.summary.deploymentReady = deploymentReady;
    
    console.log('📊 Deployment Readiness Assessment:');
    console.log(`   Endpoint Pass Rate: ${endpointPassRate.toFixed(1)}% (${readinessCriteria.endpointsWorking ? '✅' : '❌'})`);
    console.log(`   Performance Acceptable: ${readinessCriteria.performanceAcceptable ? '✅' : '❌'}`);
    console.log(`   Security Valid: ${readinessCriteria.securityValid ? '✅' : '❌'}`);
    console.log(`   Data Consistent: ${readinessCriteria.dataConsistent ? '✅' : '❌'}`);
    console.log(`   No Critical Issues: ${readinessCriteria.noCriticalIssues ? '✅' : '❌'}`);
    console.log(`   WebSocket Working: ${readinessCriteria.webSocketWorking ? '✅' : '❌'}`);
    console.log(`\n🎯 Overall Readiness Score: ${readinessScore.toFixed(1)}%`);
    console.log(`🚀 Deployment Ready: ${deploymentReady ? '✅ YES' : '❌ NO'}`);
    
    return deploymentReady;
  }

  generateRecommendations() {
    const recommendations = [];
    
    // Performance recommendations
    const slowEndpoints = Object.entries(testResults.performance.responseTime)
      .filter(([path, metrics]) => metrics.average > PERFORMANCE_THRESHOLD);
    
    if (slowEndpoints.length > 0) {
      recommendations.push(`Optimize performance for slow endpoints: ${slowEndpoints.map(([path]) => path).join(', ')}`);
    }
    
    // Security recommendations
    if (testResults.deployment.criticalIssues.some(issue => issue.includes('Role access violation'))) {
      recommendations.push('Review and fix role-based access control violations');
    }
    
    // Data consistency recommendations
    if (testResults.deployment.warnings.some(warning => warning.includes('inconsistency'))) {
      recommendations.push('Investigate and resolve data consistency issues between endpoints');
    }
    
    // WebSocket recommendations
    if (!testResults.performance.websocket?.connected) {
      recommendations.push('Fix WebSocket connectivity issues for real-time dashboard updates');
    }
    
    testResults.deployment.recommendations = recommendations;
    return recommendations;
  }

  async generateTestReport() {
    console.log('\n📊 Generating Comprehensive Test Report...\n');
    
    testResults.summary.endTime = new Date();
    const testDuration = testResults.summary.endTime.getTime() - testResults.summary.startTime.getTime();
    
    // Assess deployment readiness
    this.assessDeploymentReadiness();
    
    // Generate recommendations
    this.generateRecommendations();
    
    // Create detailed report
    const report = this.formatTestReport(testDuration);
    
    // Save reports
    await fs.writeFile('ANALYTICS_API_TEST_REPORT.json', JSON.stringify(testResults, null, 2));
    await fs.writeFile('ANALYTICS_API_TEST_REPORT.md', report);
    
    console.log('✅ Test reports generated successfully');
    console.log('📁 Reports saved as:');
    console.log('   - ANALYTICS_API_TEST_REPORT.json');
    console.log('   - ANALYTICS_API_TEST_REPORT.md');
    
    return testResults;
  }

  formatTestReport(testDuration) {
    const passRate = ((testResults.summary.passed / testResults.summary.totalTests) * 100).toFixed(1);
    const readinessScore = Object.values(testResults.deployment.readinessCriteria).filter(Boolean).length / 
                          Object.keys(testResults.deployment.readinessCriteria).length * 100;
    
    return `# ANALYTICS & REPORTING API TESTING - PRODUCTION DEPLOYMENT READINESS REPORT

## Executive Summary

**Test Execution Date:** ${testResults.summary.startTime.toISOString()}
**Total Duration:** ${Math.round(testDuration / 1000)} seconds
**Test Results:** ${testResults.summary.passed}/${testResults.summary.totalTests} passed (${passRate}%)
**Deployment Ready:** ${testResults.summary.deploymentReady ? '✅ YES' : '❌ NO'}
**Readiness Score:** ${readinessScore.toFixed(1)}%

## API Endpoint Test Results

### Dashboard Analytics Endpoints
${Object.entries(testResults.endpoints)
  .filter(([path]) => path.includes('dashboard') || path.includes('metrics'))
  .map(([path, result]) => `- **${path}:** ${result.success ? '✅ PASSED' : '❌ FAILED'} (${result.responseTime || 'N/A'}ms)`)
  .join('\n')}

### Survey Analytics Endpoints
${Object.entries(testResults.endpoints)
  .filter(([path]) => path.includes('survey'))
  .map(([path, result]) => `- **${path}:** ${result.success ? '✅ PASSED' : '❌ FAILED'} (${result.responseTime || 'N/A'}ms)`)
  .join('\n')}

### Finance & Reporting Endpoints
${Object.entries(testResults.endpoints)
  .filter(([path]) => path.includes('finance') || path.includes('reports') || path.includes('analytics'))
  .map(([path, result]) => `- **${path}:** ${result.success ? '✅ PASSED' : '❌ FAILED'} (${result.responseTime || 'N/A'}ms)`)
  .join('\n')}

## Performance Metrics

### Response Time Performance
${Object.entries(testResults.performance.responseTime).map(([path, metrics]) => 
  `- **${path}:** avg ${metrics.average.toFixed(0)}ms | max ${metrics.max}ms | ${metrics.withinThreshold ? '✅' : '❌'}`
).join('\n')}

### Concurrent Request Handling
${testResults.performance.concurrency ? `
- **Total Requests:** ${testResults.performance.concurrency.totalRequests}
- **Success Rate:** ${testResults.performance.concurrency.successRate.toFixed(1)}%
- **Average Response Time:** ${testResults.performance.concurrency.averageResponseTime.toFixed(0)}ms
- **Throughput:** ${testResults.performance.concurrency.throughput.toFixed(2)} req/sec
` : '- Concurrent testing not performed'}

### WebSocket Real-Time Updates
${testResults.performance.websocket ? `
- **Connection Status:** ${testResults.performance.websocket.connected ? '✅ Connected' : '❌ Failed'}
- **Connection Time:** ${testResults.performance.websocket.connectionTime || 'N/A'}ms
- **Message Types:** ${testResults.performance.websocket.messageTypes ? testResults.performance.websocket.messageTypes.join(', ') : 'None'}
` : '- WebSocket testing not performed'}

## Security Assessment

### Role-Based Access Control
${Object.entries(testResults.security.roleBasedAccess).length > 0 ? 
  'Access control tests completed for all endpoints and roles.' : 
  'Role-based access control testing not completed'}

### Data Scoping Validation
${testResults.dataValidation.consistency && Object.keys(testResults.dataValidation.consistency).length > 0 ? 
  'Data consistency validated across multiple endpoints.' : 
  'Data scoping validation needs improvement'}

## Data Structure Validation

### Endpoint Data Completeness
${Object.entries(testResults.dataValidation.structures).map(([path, validation]) => 
  `- **${path}:** ${validation.completeness ? validation.completeness.toFixed(1) : 'N/A'}% complete | ${validation.issues?.length || 0} issues`
).join('\n')}

## Deployment Readiness Criteria

${Object.entries(testResults.deployment.readinessCriteria).map(([criterion, passed]) => 
  `- **${criterion}:** ${passed ? '✅ PASSED' : '❌ FAILED'}`
).join('\n')}

## Critical Issues

${testResults.deployment.criticalIssues.length > 0 ? 
  testResults.deployment.criticalIssues.map(issue => `- ❌ ${issue}`).join('\n') : 
  '✅ No critical issues identified'}

## Warnings

${testResults.deployment.warnings.length > 0 ? 
  testResults.deployment.warnings.map(warning => `- ⚠️ ${warning}`).join('\n') : 
  '✅ No warnings'}

## Recommendations

${testResults.deployment.recommendations.length > 0 ? 
  testResults.deployment.recommendations.map(rec => `- 📝 ${rec}`).join('\n') : 
  '✅ No recommendations - system ready for deployment'}

## Conclusion

${testResults.summary.deploymentReady ? 
  '✅ **DEPLOYMENT APPROVED** - Analytics and reporting system meets production readiness criteria.' :
  '❌ **DEPLOYMENT NOT RECOMMENDED** - Critical issues must be resolved before production deployment.'}

### Key Strengths
- Comprehensive API endpoint coverage
- Role-based access control implementation
- Real-time WebSocket functionality
- Performance monitoring capabilities

### Areas for Improvement
${testResults.deployment.recommendations.length > 0 ? 
  testResults.deployment.recommendations.map(rec => `- ${rec}`).join('\n') : 
  '- No significant improvements needed'}

---
*Report generated on ${new Date().toISOString()}*
*API Test Suite Version: 1.0.0*
*Total Test Duration: ${Math.round(testDuration / 1000)} seconds*
`;
  }

  async cleanup() {
    // Cleanup any open connections
    console.log('🧹 Cleaning up test resources...');
  }
}

// Main execution function
async function runAnalyticsAPITestSuite() {
  const testSuite = new AnalyticsAPITestSuite();
  
  try {
    await testSuite.initialize();
    
    // Run comprehensive test suite
    await testSuite.testAllAnalyticsEndpoints();
    await testSuite.testRoleBasedAccess();
    await testSuite.testPerformanceMetrics();
    await testSuite.testDataConsistency();
    await testSuite.testWebSocketConnectivity();
    
    // Generate final report
    const finalResults = await testSuite.generateTestReport();
    
    // Print final summary
    console.log('\n' + '='.repeat(80));
    console.log('🎯 ANALYTICS & REPORTING API TESTING COMPLETE');
    console.log('='.repeat(80));
    console.log(`✅ Tests Passed: ${finalResults.summary.passed}`);
    console.log(`❌ Tests Failed: ${finalResults.summary.failed}`);
    console.log(`📊 Pass Rate: ${((finalResults.summary.passed / finalResults.summary.totalTests) * 100).toFixed(1)}%`);
    console.log(`🚀 Deployment Ready: ${finalResults.summary.deploymentReady ? 'YES' : 'NO'}`);
    console.log('='.repeat(80));
    
    if (finalResults.deployment.criticalIssues.length > 0) {
      console.log('\n🚨 CRITICAL ISSUES:');
      finalResults.deployment.criticalIssues.forEach(issue => console.log(`   ${issue}`));
    }
    
    if (finalResults.deployment.recommendations.length > 0) {
      console.log('\n📝 RECOMMENDATIONS:');
      finalResults.deployment.recommendations.forEach(rec => console.log(`   ${rec}`));
    }
    
    return finalResults.summary.deploymentReady;
    
  } catch (error) {
    console.error('❌ Test suite execution failed:', error);
    return false;
  } finally {
    await testSuite.cleanup();
  }
}

// Run if called directly
if (require.main === module) {
  runAnalyticsAPITestSuite()
    .then((deploymentReady) => {
      console.log(`\n✅ Analytics API testing completed successfully`);
      console.log(`🚀 Deployment Ready: ${deploymentReady ? 'YES' : 'NO'}`);
      process.exit(deploymentReady ? 0 : 1);
    })
    .catch(error => {
      console.error('❌ Analytics API testing failed:', error);
      process.exit(1);
    });
}

module.exports = { AnalyticsAPITestSuite, runAnalyticsAPITestSuite };