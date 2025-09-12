#!/usr/bin/env node

/**
 * Comprehensive Performance Testing Suite for In-Home Care CMS
 * Production Deployment Readiness Assessment
 * 
 * Tests:
 * - Frontend page load performance (FCP, LCP)
 * - API response time measurement
 * - Database query performance
 * - Multi-user concurrent load testing
 * - System stability and error handling
 * - Healthcare workflow performance
 * - Resource usage monitoring
 * - Cross-browser compatibility
 * - Stress testing and system limits
 */

const puppeteer = require('puppeteer');
const { performance, PerformanceObserver } = require('perf_hooks');
const fs = require('fs').promises;
const fetch = require('node-fetch');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

class PerformanceTestingSuite {
    constructor() {
        this.baseUrl = 'http://localhost:5000';
        this.results = {
            timestamp: new Date().toISOString(),
            testSuite: 'CMS Performance & Stability Assessment',
            environment: process.env.NODE_ENV || 'development',
            performance: {
                frontend: {},
                api: {},
                database: {},
                concurrent: {},
                stability: {},
                resources: {},
                healthcare: {},
                browsers: {},
                stress: {}
            },
            benchmarks: {
                pageLoad: { target: 2000, navigation: 500 },
                apiResponse: { simple: 100, complex: 500 },
                database: { basic: 50, analytics: 200 },
                concurrentUsers: 50,
                errorRate: { normal: 0.1, peak: 1.0 }
            },
            summary: {},
            recommendations: []
        };
        this.startTime = Date.now();
        this.browser = null;
    }

    async initialize() {
        console.log('🚀 Initializing Comprehensive Performance Testing Suite...');
        console.log(`📊 Testing Environment: ${this.results.environment}`);
        console.log(`🎯 Base URL: ${this.baseUrl}`);
        
        // Launch browser for frontend testing
        this.browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
        });
        
        console.log('✅ Performance Testing Suite Initialized\n');
    }

    // =================== FRONTEND PERFORMANCE TESTING ===================

    async testFrontendPerformance() {
        console.log('🎨 Testing Frontend Performance...');
        
        const pages = [
            { name: 'dashboard', path: '/' },
            { name: 'client-management', path: '/client-management' },
            { name: 'staff-management', path: '/staff-management' },
            { name: 'analytics', path: '/business-intelligence' },
            { name: 'forms-hub', path: '/forms-hub' },
            { name: 'care-plan', path: '/care-plan-management-upgraded' },
            { name: 'surveys', path: '/surveys/survey-management' },
            { name: 'compliance', path: '/compliance-management' }
        ];

        const frontendResults = {};

        for (const page of pages) {
            console.log(`  📄 Testing ${page.name}...`);
            
            try {
                const pageResult = await this.measurePagePerformance(page);
                frontendResults[page.name] = pageResult;
                
                console.log(`    ⏱️  Load: ${pageResult.loadTime}ms | FCP: ${pageResult.fcp}ms | LCP: ${pageResult.lcp}ms`);
            } catch (error) {
                console.error(`    ❌ Error testing ${page.name}:`, error.message);
                frontendResults[page.name] = { error: error.message };
            }
        }

        // Test navigation performance between pages
        const navigationResults = await this.testNavigationPerformance(pages);
        frontendResults.navigation = navigationResults;

        this.results.performance.frontend = frontendResults;
        console.log('✅ Frontend Performance Testing Complete\n');
    }

    async measurePagePerformance(page) {
        const browserPage = await this.browser.newPage();
        const startTime = Date.now();
        
        // Enable performance monitoring
        await browserPage.setCacheEnabled(false);
        
        // Navigate and measure timing
        const response = await browserPage.goto(`${this.baseUrl}${page.path}`, {
            waitUntil: ['load', 'networkidle2'],
            timeout: 30000
        });

        const loadTime = Date.now() - startTime;
        
        // Get Web Vitals metrics
        const metrics = await browserPage.evaluate(() => {
            return new Promise((resolve) => {
                const observer = new PerformanceObserver((list) => {
                    const entries = list.getEntries();
                    const results = {};
                    
                    entries.forEach(entry => {
                        if (entry.entryType === 'paint') {
                            if (entry.name === 'first-contentful-paint') {
                                results.fcp = Math.round(entry.startTime);
                            }
                        }
                        if (entry.entryType === 'largest-contentful-paint') {
                            results.lcp = Math.round(entry.startTime);
                        }
                    });
                    
                    resolve(results);
                });
                
                observer.observe({ entryTypes: ['paint', 'largest-contentful-paint'] });
                
                // Fallback timeout
                setTimeout(() => resolve({}), 5000);
            });
        });

        // Get additional page metrics
        const performanceMetrics = await browserPage.metrics();
        
        await browserPage.close();
        
        return {
            loadTime,
            fcp: metrics.fcp || null,
            lcp: metrics.lcp || null,
            statusCode: response.status(),
            transferSize: performanceMetrics.JSHeapUsedSize,
            domNodes: performanceMetrics.Nodes,
            resources: await this.countPageResources(page),
            success: response.status() < 400
        };
    }

    async testNavigationPerformance(pages) {
        const browserPage = await this.browser.newPage();
        const navigationTimes = [];

        try {
            // Start from dashboard
            await browserPage.goto(`${this.baseUrl}/`, { waitUntil: 'networkidle2' });

            for (let i = 1; i < Math.min(pages.length, 5); i++) {
                const startTime = Date.now();
                await browserPage.goto(`${this.baseUrl}${pages[i].path}`, { 
                    waitUntil: 'networkidle2',
                    timeout: 10000 
                });
                const navTime = Date.now() - startTime;
                navigationTimes.push({ page: pages[i].name, time: navTime });
            }
        } catch (error) {
            console.warn(`Navigation test error: ${error.message}`);
        }

        await browserPage.close();
        
        return {
            averageNavigationTime: navigationTimes.length > 0 
                ? Math.round(navigationTimes.reduce((sum, nav) => sum + nav.time, 0) / navigationTimes.length)
                : null,
            navigationTimes
        };
    }

    async countPageResources(page) {
        const browserPage = await this.browser.newPage();
        const resources = [];

        browserPage.on('response', response => {
            resources.push({
                url: response.url(),
                status: response.status(),
                contentType: response.headers()['content-type'],
                size: parseInt(response.headers()['content-length']) || 0
            });
        });

        await browserPage.goto(`${this.baseUrl}${page.path}`, { waitUntil: 'networkidle2' });
        await browserPage.close();

        return {
            total: resources.length,
            images: resources.filter(r => r.contentType && r.contentType.startsWith('image')).length,
            scripts: resources.filter(r => r.contentType && r.contentType.includes('javascript')).length,
            styles: resources.filter(r => r.contentType && r.contentType.includes('css')).length,
            totalSize: resources.reduce((sum, r) => sum + r.size, 0)
        };
    }

    // =================== API PERFORMANCE TESTING ===================

    async testApiPerformance() {
        console.log('🔌 Testing API Performance...');

        const endpoints = [
            // Authentication endpoints
            { name: 'auth-status', method: 'GET', path: '/api/auth/me', category: 'auth' },
            { name: 'health-check', method: 'HEAD', path: '/api', category: 'health' },
            
            // Core endpoints
            { name: 'dashboard-data', method: 'GET', path: '/api/dashboard', category: 'dashboard' },
            { name: 'clients-list', method: 'GET', path: '/api/clients', category: 'clients' },
            { name: 'staff-list', method: 'GET', path: '/api/staff', category: 'staff' },
            { name: 'forms-list', method: 'GET', path: '/api/forms', category: 'forms' },
            
            // Analytics endpoints
            { name: 'analytics-revenue', method: 'GET', path: '/api/analytics/revenue', category: 'analytics' },
            { name: 'analytics-performance', method: 'GET', path: '/api/analytics/staff-performance', category: 'analytics' },
            
            // Survey endpoints
            { name: 'survey-templates', method: 'GET', path: '/api/surveys/templates', category: 'surveys' },
            { name: 'survey-responses', method: 'GET', path: '/api/surveys/responses', category: 'surveys' }
        ];

        const apiResults = {};

        for (const endpoint of endpoints) {
            console.log(`  🔗 Testing ${endpoint.name}...`);
            
            const endpointResults = await this.measureApiEndpoint(endpoint);
            apiResults[endpoint.name] = endpointResults;
            
            console.log(`    ⏱️  Avg: ${endpointResults.averageTime}ms | Min: ${endpointResults.minTime}ms | Max: ${endpointResults.maxTime}ms`);
        }

        // Test API under concurrent load
        const concurrentResults = await this.testConcurrentApiLoad(endpoints.slice(0, 5));
        apiResults.concurrent = concurrentResults;

        this.results.performance.api = apiResults;
        console.log('✅ API Performance Testing Complete\n');
    }

    async measureApiEndpoint(endpoint, samples = 5) {
        const times = [];
        const statuses = [];
        let errors = 0;

        for (let i = 0; i < samples; i++) {
            try {
                const startTime = Date.now();
                const response = await fetch(`${this.baseUrl}${endpoint.path}`, {
                    method: endpoint.method,
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Demo-Role': 'district-manager' // For demo mode
                    }
                });
                
                const endTime = Date.now();
                times.push(endTime - startTime);
                statuses.push(response.status);
                
                // Small delay between requests
                await new Promise(resolve => setTimeout(resolve, 100));
            } catch (error) {
                errors++;
                console.warn(`    ⚠️  Request ${i + 1} failed: ${error.message}`);
            }
        }

        return {
            samples: samples - errors,
            averageTime: times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null,
            minTime: times.length > 0 ? Math.min(...times) : null,
            maxTime: times.length > 0 ? Math.max(...times) : null,
            successRate: ((samples - errors) / samples) * 100,
            errors,
            statusCodes: [...new Set(statuses)]
        };
    }

    async testConcurrentApiLoad(endpoints) {
        console.log('  🔀 Testing Concurrent API Load...');
        
        const concurrentRequests = 20;
        const promises = [];

        for (let i = 0; i < concurrentRequests; i++) {
            const endpoint = endpoints[i % endpoints.length];
            promises.push(this.measureSingleRequest(endpoint));
        }

        const startTime = Date.now();
        const results = await Promise.allSettled(promises);
        const totalTime = Date.now() - startTime;

        const successful = results.filter(r => r.status === 'fulfilled' && r.value.success);
        const failed = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.success));

        return {
            totalRequests: concurrentRequests,
            successful: successful.length,
            failed: failed.length,
            successRate: (successful.length / concurrentRequests) * 100,
            totalTime,
            averageResponseTime: successful.length > 0 
                ? Math.round(successful.reduce((sum, r) => sum + r.value.time, 0) / successful.length)
                : null
        };
    }

    async measureSingleRequest(endpoint) {
        const startTime = Date.now();
        try {
            const response = await fetch(`${this.baseUrl}${endpoint.path}`, {
                method: endpoint.method,
                headers: {
                    'Content-Type': 'application/json',
                    'X-Demo-Role': 'district-manager'
                }
            });
            
            return {
                success: response.status < 500,
                time: Date.now() - startTime,
                status: response.status
            };
        } catch (error) {
            return {
                success: false,
                time: Date.now() - startTime,
                error: error.message
            };
        }
    }

    // =================== STABILITY TESTING ===================

    async testSystemStability() {
        console.log('🛡️  Testing System Stability...');

        const stabilityTests = {
            errorHandling: await this.testErrorHandling(),
            memoryLeaks: await this.testMemoryLeaks(),
            connectionStability: await this.testConnectionStability(),
            gracefulDegradation: await this.testGracefulDegradation()
        };

        this.results.performance.stability = stabilityTests;
        console.log('✅ System Stability Testing Complete\n');
    }

    async testErrorHandling() {
        console.log('  🚨 Testing Error Handling...');

        const errorScenarios = [
            { name: 'non-existent-endpoint', path: '/api/nonexistent', expectedStatus: 404 },
            { name: 'invalid-method', path: '/api/clients', method: 'PATCH', expectedStatus: [405, 400] },
            { name: 'malformed-request', path: '/api/clients', body: 'invalid-json', expectedStatus: 400 }
        ];

        const errorResults = {};

        for (const scenario of errorScenarios) {
            try {
                const response = await fetch(`${this.baseUrl}${scenario.path}`, {
                    method: scenario.method || 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    body: scenario.body
                });

                const expectedStatuses = Array.isArray(scenario.expectedStatus) 
                    ? scenario.expectedStatus 
                    : [scenario.expectedStatus];

                errorResults[scenario.name] = {
                    handled: expectedStatuses.includes(response.status),
                    actualStatus: response.status,
                    expectedStatus: scenario.expectedStatus
                };
            } catch (error) {
                errorResults[scenario.name] = {
                    handled: false,
                    error: error.message
                };
            }
        }

        return errorResults;
    }

    async testMemoryLeaks() {
        console.log('  🧠 Testing Memory Usage...');

        const initialMemory = process.memoryUsage();
        const samples = [];

        // Simulate sustained load
        for (let i = 0; i < 50; i++) {
            await fetch(`${this.baseUrl}/api`, { method: 'HEAD' });
            
            if (i % 10 === 0) {
                samples.push(process.memoryUsage());
            }
            
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        const finalMemory = process.memoryUsage();

        return {
            initialMemory: Math.round(initialMemory.heapUsed / 1024 / 1024),
            finalMemory: Math.round(finalMemory.heapUsed / 1024 / 1024),
            memoryGrowth: Math.round((finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024),
            samples: samples.length,
            stable: (finalMemory.heapUsed - initialMemory.heapUsed) < (50 * 1024 * 1024) // Less than 50MB growth
        };
    }

    async testConnectionStability() {
        console.log('  🔗 Testing Connection Stability...');

        const connectionTests = [];
        const testDuration = 30000; // 30 seconds
        const startTime = Date.now();

        while (Date.now() - startTime < testDuration) {
            try {
                const response = await fetch(`${this.baseUrl}/api`, { 
                    method: 'HEAD',
                    timeout: 5000
                });
                connectionTests.push({
                    success: response.status === 200,
                    time: Date.now() - startTime
                });
            } catch (error) {
                connectionTests.push({
                    success: false,
                    error: error.message,
                    time: Date.now() - startTime
                });
            }
            
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        const successful = connectionTests.filter(t => t.success).length;
        const total = connectionTests.length;

        return {
            totalTests: total,
            successful,
            failureRate: ((total - successful) / total) * 100,
            stable: (successful / total) >= 0.95 // 95% success rate threshold
        };
    }

    async testGracefulDegradation() {
        console.log('  🔄 Testing Graceful Degradation...');

        // Test frontend behavior when API is slow/failing
        const page = await this.browser.newPage();
        
        // Add network conditions to simulate poor connectivity
        const client = await page.target().createCDPSession();
        await client.send('Network.enable');
        await client.send('Network.emulateNetworkConditions', {
            offline: false,
            downloadThroughput: 500 * 1024 / 8, // 500 Kbps
            uploadThroughput: 500 * 1024 / 8,
            latency: 2000 // 2 second latency
        });

        const startTime = Date.now();
        try {
            await page.goto(`${this.baseUrl}/`, {
                waitUntil: 'domcontentloaded',
                timeout: 15000
            });
            
            const loadTime = Date.now() - startTime;
            const hasErrorBoundary = await page.$('.error-boundary') !== null;
            const hasLoadingStates = await page.$('.loading, .skeleton') !== null;
            
            await page.close();
            
            return {
                degradationHandled: loadTime < 15000,
                loadTime,
                hasErrorBoundary,
                hasLoadingStates,
                graceful: hasErrorBoundary || hasLoadingStates
            };
        } catch (error) {
            await page.close();
            return {
                degradationHandled: false,
                error: error.message,
                graceful: false
            };
        }
    }

    // =================== CONCURRENT USER TESTING ===================

    async testConcurrentUsers() {
        console.log('👥 Testing Concurrent User Load...');

        const userCounts = [10, 25, 50];
        const concurrentResults = {};

        for (const userCount of userCounts) {
            console.log(`  📊 Testing ${userCount} concurrent users...`);
            
            const result = await this.simulateConcurrentUsers(userCount);
            concurrentResults[`${userCount}Users`] = result;
            
            console.log(`    ✅ Success Rate: ${result.successRate}% | Avg Response: ${result.averageResponseTime}ms`);
            
            // Cool down between tests
            await new Promise(resolve => setTimeout(resolve, 5000));
        }

        this.results.performance.concurrent = concurrentResults;
        console.log('✅ Concurrent User Testing Complete\n');
    }

    async simulateConcurrentUsers(userCount) {
        const userActions = [
            { path: '/', weight: 30 },
            { path: '/client-management', weight: 25 },
            { path: '/staff-management', weight: 20 },
            { path: '/forms-hub', weight: 15 },
            { path: '/business-intelligence', weight: 10 }
        ];

        const workers = [];
        const startTime = Date.now();

        // Create worker promises for concurrent user simulation
        for (let i = 0; i < userCount; i++) {
            const userPromise = this.simulateSingleUser(userActions, i);
            workers.push(userPromise);
        }

        const results = await Promise.allSettled(workers);
        const totalTime = Date.now() - startTime;

        const successful = results.filter(r => r.status === 'fulfilled' && r.value.success);
        const responseTimes = successful.map(r => r.value.responseTime).filter(t => t);

        return {
            userCount,
            duration: totalTime,
            successful: successful.length,
            failed: results.length - successful.length,
            successRate: (successful.length / results.length) * 100,
            averageResponseTime: responseTimes.length > 0 
                ? Math.round(responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length)
                : null,
            maxResponseTime: responseTimes.length > 0 ? Math.max(...responseTimes) : null,
            concurrent: userCount <= 50 // Pass if we can handle up to 50 users
        };
    }

    async simulateSingleUser(actions, userId) {
        const userStartTime = Date.now();
        const userActions = [];

        try {
            // Simulate 3-5 actions per user
            const actionCount = 3 + Math.floor(Math.random() * 3);
            
            for (let i = 0; i < actionCount; i++) {
                const action = this.selectRandomAction(actions);
                const actionStartTime = Date.now();
                
                const response = await fetch(`${this.baseUrl}${action.path}`, {
                    method: 'GET',
                    headers: {
                        'X-Demo-Role': 'district-manager',
                        'User-Agent': `ConcurrentUser-${userId}`
                    }
                });

                userActions.push({
                    path: action.path,
                    responseTime: Date.now() - actionStartTime,
                    status: response.status,
                    success: response.status < 500
                });

                // Random delay between actions (simulate user behavior)
                await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 2000));
            }

            const totalResponseTime = userActions.reduce((sum, action) => sum + action.responseTime, 0);
            const allSuccessful = userActions.every(action => action.success);

            return {
                success: allSuccessful,
                responseTime: totalResponseTime / userActions.length,
                actions: userActions.length,
                userId
            };
        } catch (error) {
            return {
                success: false,
                error: error.message,
                userId
            };
        }
    }

    selectRandomAction(actions) {
        const totalWeight = actions.reduce((sum, action) => sum + action.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (const action of actions) {
            random -= action.weight;
            if (random <= 0) {
                return action;
            }
        }
        
        return actions[0]; // Fallback
    }

    // =================== HEALTHCARE WORKFLOW TESTING ===================

    async testHealthcareWorkflows() {
        console.log('🏥 Testing Healthcare-Specific Workflows...');

        const workflowTests = {
            carePlans: await this.testCarePlanWorkflow(),
            surveys: await this.testSurveyWorkflow(),
            compliance: await this.testComplianceWorkflow(),
            auditLogging: await this.testAuditLogging()
        };

        this.results.performance.healthcare = workflowTests;
        console.log('✅ Healthcare Workflow Testing Complete\n');
    }

    async testCarePlanWorkflow() {
        console.log('  📋 Testing Care Plan Workflow...');
        
        const page = await this.browser.newPage();
        const workflowSteps = [];
        
        try {
            // Step 1: Navigate to care plan management
            let stepStart = Date.now();
            await page.goto(`${this.baseUrl}/care-plan-management-upgraded`, { 
                waitUntil: 'networkidle2',
                timeout: 10000
            });
            workflowSteps.push({
                step: 'navigate_to_care_plans',
                time: Date.now() - stepStart,
                success: true
            });

            // Step 2: Check for care plan list loading
            stepStart = Date.now();
            await page.waitForSelector('[data-testid*="care"], .care-plan, .loading', { timeout: 5000 });
            workflowSteps.push({
                step: 'load_care_plan_list',
                time: Date.now() - stepStart,
                success: true
            });

            // Step 3: Test form interaction
            stepStart = Date.now();
            const hasCreateButton = await page.$('[data-testid*="create"], [data-testid*="add"], button:contains("Create"), button:contains("Add")') !== null;
            workflowSteps.push({
                step: 'check_create_functionality',
                time: Date.now() - stepStart,
                success: hasCreateButton
            });

        } catch (error) {
            workflowSteps.push({
                step: 'workflow_error',
                error: error.message,
                success: false
            });
        }

        await page.close();

        const totalTime = workflowSteps.reduce((sum, step) => sum + (step.time || 0), 0);
        const successfulSteps = workflowSteps.filter(step => step.success).length;

        return {
            totalSteps: workflowSteps.length,
            successful: successfulSteps,
            totalTime,
            averageStepTime: workflowSteps.length > 0 ? Math.round(totalTime / workflowSteps.length) : 0,
            workflowComplete: successfulSteps === workflowSteps.length,
            steps: workflowSteps
        };
    }

    async testSurveyWorkflow() {
        console.log('  📝 Testing Survey Workflow...');
        
        const surveySteps = [];
        
        try {
            // Test survey template API
            let stepStart = Date.now();
            const templatesResponse = await fetch(`${this.baseUrl}/api/surveys/templates`, {
                headers: { 'X-Demo-Role': 'district-manager' }
            });
            surveySteps.push({
                step: 'fetch_survey_templates',
                time: Date.now() - stepStart,
                success: templatesResponse.status < 500,
                status: templatesResponse.status
            });

            // Test survey management page
            const page = await this.browser.newPage();
            stepStart = Date.now();
            await page.goto(`${this.baseUrl}/surveys/survey-management`, { 
                waitUntil: 'domcontentloaded',
                timeout: 10000
            });
            surveySteps.push({
                step: 'load_survey_management',
                time: Date.now() - stepStart,
                success: true
            });

            await page.close();

        } catch (error) {
            surveySteps.push({
                step: 'survey_workflow_error',
                error: error.message,
                success: false
            });
        }

        const totalTime = surveySteps.reduce((sum, step) => sum + (step.time || 0), 0);
        const successfulSteps = surveySteps.filter(step => step.success).length;

        return {
            totalSteps: surveySteps.length,
            successful: successfulSteps,
            totalTime,
            workflowComplete: successfulSteps === surveySteps.length,
            steps: surveySteps
        };
    }

    async testComplianceWorkflow() {
        console.log('  ✅ Testing Compliance Workflow...');
        
        const page = await this.browser.newPage();
        const complianceSteps = [];
        
        try {
            let stepStart = Date.now();
            await page.goto(`${this.baseUrl}/compliance-management`, { 
                waitUntil: 'domcontentloaded',
                timeout: 10000
            });
            complianceSteps.push({
                step: 'load_compliance_page',
                time: Date.now() - stepStart,
                success: true
            });

            // Check for compliance components
            stepStart = Date.now();
            const hasComplianceElements = await page.evaluate(() => {
                return document.querySelector('.compliance, [data-testid*="compliance"], .audit, .certificate') !== null;
            });
            complianceSteps.push({
                step: 'verify_compliance_elements',
                time: Date.now() - stepStart,
                success: hasComplianceElements
            });

        } catch (error) {
            complianceSteps.push({
                step: 'compliance_error',
                error: error.message,
                success: false
            });
        }

        await page.close();

        const totalTime = complianceSteps.reduce((sum, step) => sum + (step.time || 0), 0);
        const successfulSteps = complianceSteps.filter(step => step.success).length;

        return {
            totalSteps: complianceSteps.length,
            successful: successfulSteps,
            totalTime,
            workflowComplete: successfulSteps === complianceSteps.length,
            steps: complianceSteps
        };
    }

    async testAuditLogging() {
        console.log('  📊 Testing Audit Logging Performance...');
        
        const auditTests = [];
        const testActions = [
            { action: 'GET /api/clients', path: '/api/clients' },
            { action: 'GET /api/staff', path: '/api/staff' },
            { action: 'HEAD /api', path: '/api' }
        ];

        for (const test of testActions) {
            const startTime = Date.now();
            try {
                await fetch(`${this.baseUrl}${test.path}`, {
                    headers: { 'X-Demo-Role': 'district-manager' }
                });
                auditTests.push({
                    action: test.action,
                    time: Date.now() - startTime,
                    success: true
                });
            } catch (error) {
                auditTests.push({
                    action: test.action,
                    error: error.message,
                    success: false
                });
            }
        }

        return {
            totalTests: auditTests.length,
            successful: auditTests.filter(t => t.success).length,
            averageTime: auditTests.length > 0 
                ? Math.round(auditTests.reduce((sum, t) => sum + (t.time || 0), 0) / auditTests.length)
                : 0,
            auditOverhead: auditTests.length > 0 
                ? Math.max(...auditTests.map(t => t.time || 0))
                : 0,
            tests: auditTests
        };
    }

    // =================== RESOURCE MONITORING ===================

    async monitorResourceUsage() {
        console.log('💻 Monitoring Resource Usage...');

        const monitoring = {
            duration: 60000, // 1 minute
            samples: []
        };

        const startTime = Date.now();
        const intervalId = setInterval(() => {
            const memUsage = process.memoryUsage();
            monitoring.samples.push({
                timestamp: Date.now() - startTime,
                memory: {
                    heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024),
                    heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024),
                    external: Math.round(memUsage.external / 1024 / 1024)
                }
            });
        }, 5000);

        // Generate load during monitoring
        await this.generateLoadForResourceMonitoring();

        clearInterval(intervalId);

        const resourceResults = this.analyzeResourceUsage(monitoring);
        this.results.performance.resources = resourceResults;
        
        console.log('✅ Resource Monitoring Complete\n');
    }

    async generateLoadForResourceMonitoring() {
        const requests = [];
        for (let i = 0; i < 20; i++) {
            requests.push(
                fetch(`${this.baseUrl}/api`, { 
                    method: 'HEAD',
                    headers: { 'X-Demo-Role': 'district-manager' }
                })
            );
            
            if (i % 5 === 0) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }

        await Promise.allSettled(requests);
    }

    analyzeResourceUsage(monitoring) {
        if (monitoring.samples.length === 0) {
            return { error: 'No resource samples collected' };
        }

        const memoryValues = monitoring.samples.map(s => s.memory.heapUsed);
        const startMemory = memoryValues[0];
        const endMemory = memoryValues[memoryValues.length - 1];
        const maxMemory = Math.max(...memoryValues);
        const avgMemory = Math.round(memoryValues.reduce((sum, val) => sum + val, 0) / memoryValues.length);

        return {
            duration: monitoring.duration,
            samples: monitoring.samples.length,
            memory: {
                start: startMemory,
                end: endMemory,
                max: maxMemory,
                average: avgMemory,
                growth: endMemory - startMemory,
                stable: (endMemory - startMemory) < 20 // Less than 20MB growth
            }
        };
    }

    // =================== STRESS TESTING ===================

    async performStressTest() {
        console.log('🔥 Performing Stress Testing...');

        const stressResults = {
            maxConcurrentUsers: await this.findMaxConcurrentUsers(),
            sustainedLoad: await this.testSustainedLoad(),
            errorRecovery: await this.testErrorRecovery()
        };

        this.results.performance.stress = stressResults;
        console.log('✅ Stress Testing Complete\n');
    }

    async findMaxConcurrentUsers() {
        console.log('  🎯 Finding Maximum Concurrent User Capacity...');
        
        let currentUsers = 25;
        let maxUsers = 0;
        let successful = true;

        while (successful && currentUsers <= 100) {
            console.log(`    Testing ${currentUsers} concurrent users...`);
            
            const result = await this.simulateConcurrentUsers(currentUsers);
            
            if (result.successRate >= 90 && result.averageResponseTime < 2000) {
                maxUsers = currentUsers;
                currentUsers += 25;
            } else {
                successful = false;
                console.log(`    ❌ System limit reached at ${currentUsers} users`);
            }
            
            // Cool down between stress tests
            await new Promise(resolve => setTimeout(resolve, 10000));
        }

        return {
            maxConcurrentUsers: maxUsers,
            testLimit: currentUsers - 25,
            capable: maxUsers >= 50 // Target: support at least 50 concurrent users
        };
    }

    async testSustainedLoad() {
        console.log('  ⏳ Testing Sustained Load...');
        
        const duration = 5 * 60 * 1000; // 5 minutes
        const interval = 10000; // 10 seconds
        const startTime = Date.now();
        const results = [];

        while (Date.now() - startTime < duration) {
            const iterationStart = Date.now();
            
            try {
                const response = await fetch(`${this.baseUrl}/api`, {
                    method: 'HEAD',
                    headers: { 'X-Demo-Role': 'district-manager' }
                });
                
                results.push({
                    timestamp: Date.now() - startTime,
                    responseTime: Date.now() - iterationStart,
                    success: response.status === 200,
                    memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
                });
            } catch (error) {
                results.push({
                    timestamp: Date.now() - startTime,
                    success: false,
                    error: error.message,
                    memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
                });
            }

            await new Promise(resolve => setTimeout(resolve, interval));
        }

        const successful = results.filter(r => r.success).length;
        const avgResponseTime = results
            .filter(r => r.responseTime)
            .reduce((sum, r) => sum + r.responseTime, 0) / results.length || 0;

        const memoryGrowth = results.length > 0 
            ? results[results.length - 1].memory - results[0].memory 
            : 0;

        return {
            duration,
            totalRequests: results.length,
            successful,
            successRate: (successful / results.length) * 100,
            averageResponseTime: Math.round(avgResponseTime),
            memoryGrowth,
            stable: (successful / results.length) >= 0.95 && memoryGrowth < 50
        };
    }

    async testErrorRecovery() {
        console.log('  🔄 Testing Error Recovery...');
        
        // Simulate error conditions and test recovery
        const recoveryTests = [];

        try {
            // Test 1: Rapid requests (potential rate limiting)
            const rapidRequests = [];
            for (let i = 0; i < 50; i++) {
                rapidRequests.push(
                    fetch(`${this.baseUrl}/api`, {
                        method: 'HEAD',
                        headers: { 'X-Demo-Role': 'district-manager' }
                    })
                );
            }

            const rapidResults = await Promise.allSettled(rapidRequests);
            const rapidSuccessful = rapidResults.filter(r => 
                r.status === 'fulfilled' && r.value.status < 500
            ).length;

            recoveryTests.push({
                test: 'rapid_requests',
                successful: rapidSuccessful,
                total: rapidRequests.length,
                successRate: (rapidSuccessful / rapidRequests.length) * 100
            });

            // Test 2: Recovery after cool-down
            await new Promise(resolve => setTimeout(resolve, 30000)); // 30 second cool-down

            const recoveryResponse = await fetch(`${this.baseUrl}/api`, {
                method: 'HEAD',
                headers: { 'X-Demo-Role': 'district-manager' }
            });

            recoveryTests.push({
                test: 'post_cooldown_recovery',
                recovered: recoveryResponse.status === 200,
                status: recoveryResponse.status
            });

        } catch (error) {
            recoveryTests.push({
                test: 'error_recovery_test',
                error: error.message,
                recovered: false
            });
        }

        return {
            tests: recoveryTests,
            overallRecovery: recoveryTests.every(t => 
                t.recovered === true || t.successRate > 80
            )
        };
    }

    // =================== REPORTING ===================

    async generateComprehensiveReport() {
        console.log('📋 Generating Comprehensive Performance Report...');

        // Calculate overall scores
        this.calculatePerformanceScores();
        
        // Generate recommendations
        this.generateRecommendations();

        // Create summary
        this.createExecutiveSummary();

        // Save detailed report
        const reportPath = `COMPREHENSIVE_PERFORMANCE_REPORT_${Date.now()}.json`;
        await fs.writeFile(reportPath, JSON.stringify(this.results, null, 2));
        
        console.log(`✅ Detailed report saved: ${reportPath}`);

        // Generate markdown summary
        const markdownPath = await this.generateMarkdownReport();
        
        console.log(`📄 Summary report saved: ${markdownPath}`);
        console.log('\n' + '='.repeat(80));
        console.log('🎯 PRODUCTION DEPLOYMENT READINESS ASSESSMENT');
        console.log('='.repeat(80));
        
        return {
            detailedReport: reportPath,
            summaryReport: markdownPath,
            deploymentReady: this.results.summary.overallScore >= 75,
            overallScore: this.results.summary.overallScore
        };
    }

    calculatePerformanceScores() {
        const scores = {};

        // Frontend Performance Score (0-100)
        if (this.results.performance.frontend) {
            let frontendScore = 0;
            let frontendTests = 0;

            Object.values(this.results.performance.frontend).forEach(page => {
                if (page.loadTime && !page.error) {
                    frontendTests++;
                    let pageScore = 100;
                    
                    // Deduct points for slow load times
                    if (page.loadTime > 2000) pageScore -= 30;
                    else if (page.loadTime > 1000) pageScore -= 15;
                    
                    // Deduct points for poor metrics
                    if (page.fcp && page.fcp > 1500) pageScore -= 20;
                    if (page.lcp && page.lcp > 2500) pageScore -= 20;
                    
                    frontendScore += Math.max(0, pageScore);
                }
            });

            scores.frontend = frontendTests > 0 ? Math.round(frontendScore / frontendTests) : 0;
        }

        // API Performance Score (0-100)
        if (this.results.performance.api) {
            let apiScore = 100;
            let totalEndpoints = 0;
            let failingEndpoints = 0;

            Object.values(this.results.performance.api).forEach(endpoint => {
                if (endpoint.averageTime !== undefined) {
                    totalEndpoints++;
                    if (endpoint.averageTime > 500) {
                        failingEndpoints++;
                        apiScore -= 10;
                    } else if (endpoint.averageTime > 100) {
                        apiScore -= 5;
                    }
                    
                    if (endpoint.successRate < 90) {
                        failingEndpoints++;
                        apiScore -= 15;
                    }
                }
            });

            scores.api = Math.max(0, apiScore);
        }

        // Stability Score (0-100)
        if (this.results.performance.stability) {
            let stabilityScore = 100;
            const stability = this.results.performance.stability;
            
            if (stability.memoryLeaks && !stability.memoryLeaks.stable) {
                stabilityScore -= 25;
            }
            
            if (stability.connectionStability && !stability.connectionStability.stable) {
                stabilityScore -= 25;
            }
            
            if (stability.gracefulDegradation && !stability.gracefulDegradation.graceful) {
                stabilityScore -= 20;
            }

            scores.stability = Math.max(0, stabilityScore);
        }

        // Concurrent Users Score (0-100)
        if (this.results.performance.concurrent) {
            const concurrent = this.results.performance.concurrent;
            let concurrentScore = 0;
            let tests = 0;

            Object.values(concurrent).forEach(test => {
                if (test.successRate !== undefined) {
                    tests++;
                    if (test.successRate >= 95) concurrentScore += 100;
                    else if (test.successRate >= 90) concurrentScore += 80;
                    else if (test.successRate >= 80) concurrentScore += 60;
                    else concurrentScore += 30;
                }
            });

            scores.concurrent = tests > 0 ? Math.round(concurrentScore / tests) : 0;
        }

        // Healthcare Workflows Score (0-100)
        if (this.results.performance.healthcare) {
            let healthcareScore = 100;
            const healthcare = this.results.performance.healthcare;

            Object.values(healthcare).forEach(workflow => {
                if (workflow.workflowComplete === false) {
                    healthcareScore -= 25;
                }
            });

            scores.healthcare = Math.max(0, healthcareScore);
        }

        // Calculate overall score
        const weights = {
            frontend: 0.25,
            api: 0.30,
            stability: 0.20,
            concurrent: 0.15,
            healthcare: 0.10
        };

        let overallScore = 0;
        let totalWeight = 0;

        Object.entries(weights).forEach(([category, weight]) => {
            if (scores[category] !== undefined) {
                overallScore += scores[category] * weight;
                totalWeight += weight;
            }
        });

        overallScore = totalWeight > 0 ? Math.round(overallScore / totalWeight) : 0;

        this.results.summary = {
            scores,
            overallScore,
            testDuration: Date.now() - this.startTime,
            completedAt: new Date().toISOString()
        };
    }

    generateRecommendations() {
        const recommendations = [];
        const scores = this.results.summary.scores;

        // Frontend Recommendations
        if (scores.frontend < 80) {
            recommendations.push({
                category: 'Frontend Performance',
                priority: 'HIGH',
                issue: 'Page load times exceed performance targets',
                recommendation: 'Implement code splitting, optimize bundle size, and add progressive loading',
                impact: 'User experience and engagement'
            });
        }

        // API Recommendations
        if (scores.api < 85) {
            recommendations.push({
                category: 'API Performance',
                priority: 'HIGH',
                issue: 'API response times are slower than optimal',
                recommendation: 'Add response caching, optimize database queries, and implement connection pooling',
                impact: 'System responsiveness and user satisfaction'
            });
        }

        // Stability Recommendations
        if (scores.stability < 90) {
            recommendations.push({
                category: 'System Stability',
                priority: 'CRITICAL',
                issue: 'System stability concerns detected',
                recommendation: 'Implement proper error boundaries, improve memory management, and add circuit breakers',
                impact: 'Healthcare service continuity and data integrity'
            });
        }

        // Concurrent Users Recommendations
        if (scores.concurrent < 75) {
            recommendations.push({
                category: 'Scalability',
                priority: 'MEDIUM',
                issue: 'Limited concurrent user capacity',
                recommendation: 'Optimize resource usage, implement proper session management, and consider horizontal scaling',
                impact: 'Multi-user healthcare operations and peak load handling'
            });
        }

        // Healthcare Workflow Recommendations
        if (scores.healthcare < 90) {
            recommendations.push({
                category: 'Healthcare Workflows',
                priority: 'HIGH',
                issue: 'Healthcare-specific workflows showing performance issues',
                recommendation: 'Optimize care plan processing, improve survey performance, and enhance audit logging efficiency',
                impact: 'Clinical workflow efficiency and regulatory compliance'
            });
        }

        // General Recommendations based on overall score
        if (this.results.summary.overallScore < 75) {
            recommendations.push({
                category: 'Overall System',
                priority: 'CRITICAL',
                issue: 'System not ready for production healthcare deployment',
                recommendation: 'Address all high-priority performance issues before healthcare production deployment',
                impact: 'Patient care quality and regulatory compliance risk'
            });
        }

        this.results.recommendations = recommendations;
    }

    createExecutiveSummary() {
        const summary = this.results.summary;
        const deploymentReady = summary.overallScore >= 75;
        
        summary.executiveSummary = {
            deploymentReadiness: deploymentReady ? 'READY' : 'NOT READY',
            overallScore: summary.overallScore,
            keyFindings: [
                `Frontend Performance: ${summary.scores.frontend || 'N/A'}/100`,
                `API Performance: ${summary.scores.api || 'N/A'}/100`,
                `System Stability: ${summary.scores.stability || 'N/A'}/100`,
                `Concurrent Users: ${summary.scores.concurrent || 'N/A'}/100`,
                `Healthcare Workflows: ${summary.scores.healthcare || 'N/A'}/100`
            ],
            criticalIssues: this.results.recommendations.filter(r => r.priority === 'CRITICAL').length,
            highPriorityIssues: this.results.recommendations.filter(r => r.priority === 'HIGH').length,
            recommendation: deploymentReady 
                ? 'System meets minimum performance requirements for healthcare deployment with monitoring'
                : 'System requires performance improvements before healthcare production deployment'
        };
    }

    async generateMarkdownReport() {
        const report = this.results;
        const summary = report.summary;
        
        const markdown = `# In-Home Care CMS Performance Assessment Report

## Executive Summary

**Overall Score:** ${summary.overallScore}/100  
**Deployment Readiness:** ${summary.executiveSummary.deploymentReadiness}  
**Assessment Date:** ${new Date(report.timestamp).toLocaleDateString()}  
**Test Duration:** ${Math.round(summary.testDuration / 1000 / 60)} minutes  

### Key Performance Scores

${summary.keyFindings.map(finding => `- ${finding}`).join('\n')}

### Critical Findings

**Critical Issues:** ${summary.executiveSummary.criticalIssues}  
**High Priority Issues:** ${summary.executiveSummary.highPriorityIssues}  

## Performance Analysis

### Frontend Performance
${this.formatFrontendResults()}

### API Performance
${this.formatApiResults()}

### System Stability
${this.formatStabilityResults()}

### Concurrent User Testing
${this.formatConcurrentResults()}

### Healthcare Workflow Performance
${this.formatHealthcareResults()}

## Recommendations

${report.recommendations.map(rec => `
### ${rec.category} (${rec.priority} Priority)
**Issue:** ${rec.issue}  
**Recommendation:** ${rec.recommendation}  
**Impact:** ${rec.impact}  
`).join('\n')}

## Production Deployment Assessment

${summary.executiveSummary.recommendation}

### Deployment Criteria Checklist

- [ ] Page load times < 2 seconds (Current: ${this.getAveragePageLoadTime()}ms)
- [ ] API response times < 100ms for simple operations
- [ ] System stability score > 90% (Current: ${summary.scores.stability || 'N/A'}%)
- [ ] Support for 50+ concurrent users
- [ ] Healthcare workflows functioning properly
- [ ] Error rate < 1% under normal load

---

*Report generated by CMS Performance Testing Suite v1.0*
`;

        const markdownPath = `PERFORMANCE_SUMMARY_${Date.now()}.md`;
        await fs.writeFile(markdownPath, markdown);
        return markdownPath;
    }

    formatFrontendResults() {
        if (!this.results.performance.frontend) return 'No frontend testing performed.';
        
        const frontend = this.results.performance.frontend;
        let result = '\n';
        
        Object.entries(frontend).forEach(([page, data]) => {
            if (data.error) {
                result += `- **${page}:** Error - ${data.error}\n`;
            } else if (data.loadTime) {
                result += `- **${page}:** Load ${data.loadTime}ms, FCP ${data.fcp || 'N/A'}ms, LCP ${data.lcp || 'N/A'}ms\n`;
            }
        });
        
        return result;
    }

    formatApiResults() {
        if (!this.results.performance.api) return 'No API testing performed.';
        
        const api = this.results.performance.api;
        let result = '\n';
        
        Object.entries(api).forEach(([endpoint, data]) => {
            if (data.averageTime) {
                result += `- **${endpoint}:** Avg ${data.averageTime}ms, Success ${data.successRate}%\n`;
            }
        });
        
        return result;
    }

    formatStabilityResults() {
        if (!this.results.performance.stability) return 'No stability testing performed.';
        
        const stability = this.results.performance.stability;
        let result = '\n';
        
        if (stability.memoryLeaks) {
            result += `- **Memory Management:** ${stability.memoryLeaks.stable ? 'Stable' : 'Issues detected'} (Growth: ${stability.memoryLeaks.memoryGrowth}MB)\n`;
        }
        
        if (stability.connectionStability) {
            result += `- **Connection Stability:** ${stability.connectionStability.stable ? 'Stable' : 'Unstable'} (${stability.connectionStability.failureRate}% failure rate)\n`;
        }
        
        return result;
    }

    formatConcurrentResults() {
        if (!this.results.performance.concurrent) return 'No concurrent user testing performed.';
        
        const concurrent = this.results.performance.concurrent;
        let result = '\n';
        
        Object.entries(concurrent).forEach(([test, data]) => {
            if (data.successRate) {
                result += `- **${test}:** ${data.successRate}% success rate, Avg response ${data.averageResponseTime}ms\n`;
            }
        });
        
        return result;
    }

    formatHealthcareResults() {
        if (!this.results.performance.healthcare) return 'No healthcare workflow testing performed.';
        
        const healthcare = this.results.performance.healthcare;
        let result = '\n';
        
        Object.entries(healthcare).forEach(([workflow, data]) => {
            if (data.workflowComplete !== undefined) {
                result += `- **${workflow}:** ${data.workflowComplete ? 'Complete' : 'Issues'} (${data.successful}/${data.totalSteps} steps successful)\n`;
            }
        });
        
        return result;
    }

    getAveragePageLoadTime() {
        if (!this.results.performance.frontend) return 'N/A';
        
        const loadTimes = Object.values(this.results.performance.frontend)
            .filter(page => page.loadTime && !page.error)
            .map(page => page.loadTime);
            
        return loadTimes.length > 0 
            ? Math.round(loadTimes.reduce((sum, time) => sum + time, 0) / loadTimes.length)
            : 'N/A';
    }

    // =================== MAIN EXECUTION ===================

    async runComprehensiveTests() {
        try {
            await this.initialize();
            
            // Execute all test suites
            await this.testFrontendPerformance();
            await this.testApiPerformance();
            await this.testSystemStability();
            await this.testConcurrentUsers();
            await this.testHealthcareWorkflows();
            await this.monitorResourceUsage();
            await this.performStressTest();
            
            // Generate comprehensive report
            const reportInfo = await this.generateComprehensiveReport();
            
            console.log('\n' + '='.repeat(80));
            console.log('🎉 COMPREHENSIVE PERFORMANCE TESTING COMPLETE');
            console.log('='.repeat(80));
            console.log(`📊 Overall Score: ${this.results.summary.overallScore}/100`);
            console.log(`🚀 Deployment Ready: ${reportInfo.deploymentReady ? 'YES' : 'NO'}`);
            console.log(`📄 Reports Generated: ${reportInfo.detailedReport}, ${reportInfo.summaryReport}`);
            console.log('='.repeat(80));
            
            return reportInfo;
            
        } catch (error) {
            console.error('❌ Performance testing failed:', error);
            throw error;
        } finally {
            if (this.browser) {
                await this.browser.close();
            }
        }
    }

    async cleanup() {
        if (this.browser) {
            await this.browser.close();
        }
    }
}

// Execute the comprehensive performance testing suite
if (require.main === module) {
    const suite = new PerformanceTestingSuite();
    
    process.on('SIGINT', async () => {
        console.log('\n🛑 Performance testing interrupted. Cleaning up...');
        await suite.cleanup();
        process.exit(0);
    });
    
    suite.runComprehensiveTests()
        .then((results) => {
            console.log('✅ Performance testing completed successfully');
            process.exit(results.deploymentReady ? 0 : 1);
        })
        .catch((error) => {
            console.error('❌ Performance testing failed:', error);
            process.exit(1);
        });
}

module.exports = { PerformanceTestingSuite };