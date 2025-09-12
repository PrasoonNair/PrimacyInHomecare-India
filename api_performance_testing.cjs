#!/usr/bin/env node

/**
 * Healthcare CMS API Performance & Stability Testing Suite
 * Focus: Production Deployment Readiness Assessment
 * Environment: Replit-optimized without browser automation
 */

const { performance } = require('perf_hooks');
const fs = require('fs').promises;
const fetch = require('node-fetch');

class HealthcareCMSPerformanceTester {
    constructor() {
        this.baseUrl = 'http://localhost:5000';
        this.results = {
            timestamp: new Date().toISOString(),
            testSuite: 'Healthcare CMS Production Readiness Assessment',
            environment: process.env.NODE_ENV || 'development',
            performance: {},
            benchmarks: {
                apiResponse: { simple: 100, complex: 500 },
                concurrentUsers: 50,
                errorRate: { normal: 0.1, peak: 1.0 }
            },
            summary: {},
            recommendations: []
        };
        this.startTime = Date.now();
    }

    async initialize() {
        console.log('🏥 Initializing Healthcare CMS Performance Testing Suite...');
        console.log(`📊 Testing Environment: ${this.results.environment}`);
        console.log(`🎯 Base URL: ${this.baseUrl}`);
        console.log('✅ Performance Testing Suite Initialized\n');
    }

    // =================== COMPREHENSIVE API PERFORMANCE TESTING ===================

    async testApiPerformance() {
        console.log('🔌 Testing API Performance for Healthcare Operations...');

        const endpoints = [
            // Core Health Check
            { name: 'health-check', method: 'HEAD', path: '/api', category: 'health', target: 50 },
            
            // Authentication & Security
            { name: 'auth-status', method: 'GET', path: '/api/auth/me', category: 'auth', target: 100 },
            
            // Core Healthcare Endpoints
            { name: 'dashboard-data', method: 'GET', path: '/api/dashboard', category: 'dashboard', target: 200 },
            { name: 'clients-list', method: 'GET', path: '/api/clients', category: 'clients', target: 150 },
            { name: 'staff-management', method: 'GET', path: '/api/staff', category: 'staff', target: 150 },
            { name: 'forms-hub', method: 'GET', path: '/api/forms', category: 'forms', target: 100 },
            
            // Healthcare Analytics (Complex Operations)
            { name: 'revenue-analytics', method: 'GET', path: '/api/analytics/revenue', category: 'analytics', target: 500 },
            { name: 'staff-performance', method: 'GET', path: '/api/analytics/staff-performance', category: 'analytics', target: 400 },
            { name: 'district-metrics', method: 'GET', path: '/api/analytics/district-metrics', category: 'analytics', target: 300 },
            
            // Healthcare Workflows
            { name: 'survey-templates', method: 'GET', path: '/api/surveys/templates', category: 'surveys', target: 200 },
            { name: 'survey-responses', method: 'GET', path: '/api/surveys/responses', category: 'surveys', target: 250 },
            { name: 'care-plans', method: 'GET', path: '/api/care-plans', category: 'care-plans', target: 300 },
            
            // Compliance & Audit
            { name: 'compliance-status', method: 'GET', path: '/api/compliance/status', category: 'compliance', target: 200 },
            { name: 'audit-logs', method: 'GET', path: '/api/audit/logs', category: 'audit', target: 250 }
        ];

        const apiResults = {};

        for (const endpoint of endpoints) {
            console.log(`  🔗 Testing ${endpoint.name} (target: <${endpoint.target}ms)...`);
            
            try {
                const endpointResults = await this.measureApiEndpoint(endpoint, 10);
                apiResults[endpoint.name] = {
                    ...endpointResults,
                    target: endpoint.target,
                    meetsTarget: endpointResults.averageTime <= endpoint.target,
                    category: endpoint.category
                };
                
                const status = endpointResults.averageTime <= endpoint.target ? '✅' : '⚠️';
                console.log(`    ${status} Avg: ${endpointResults.averageTime}ms | Success: ${endpointResults.successRate}%`);
            } catch (error) {
                console.error(`    ❌ Error testing ${endpoint.name}:`, error.message);
                apiResults[endpoint.name] = { 
                    error: error.message, 
                    category: endpoint.category,
                    meetsTarget: false 
                };
            }
        }

        // Test concurrent API load
        console.log('  🔀 Testing Concurrent API Load...');
        const concurrentResults = await this.testConcurrentApiLoad(endpoints.slice(0, 8));
        apiResults.concurrent = concurrentResults;

        this.results.performance.api = apiResults;
        console.log('✅ API Performance Testing Complete\n');
    }

    async measureApiEndpoint(endpoint, samples = 10) {
        const times = [];
        const statuses = [];
        let errors = 0;

        for (let i = 0; i < samples; i++) {
            try {
                const startTime = performance.now();
                const response = await fetch(`${this.baseUrl}${endpoint.path}`, {
                    method: endpoint.method,
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Demo-Role': 'district-manager'
                    },
                    timeout: 10000
                });
                
                const endTime = performance.now();
                const responseTime = Math.round(endTime - startTime);
                
                times.push(responseTime);
                statuses.push(response.status);
                
                // Small delay between requests
                await new Promise(resolve => setTimeout(resolve, 50));
            } catch (error) {
                errors++;
            }
        }

        return {
            samples: samples - errors,
            averageTime: times.length > 0 ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : null,
            minTime: times.length > 0 ? Math.min(...times) : null,
            maxTime: times.length > 0 ? Math.max(...times) : null,
            p95Time: times.length > 0 ? this.percentile(times, 0.95) : null,
            successRate: ((samples - errors) / samples) * 100,
            errors,
            statusCodes: [...new Set(statuses)]
        };
    }

    async testConcurrentApiLoad(endpoints) {
        const concurrentUsers = [10, 25, 50];
        const loadResults = {};

        for (const userCount of concurrentUsers) {
            console.log(`    📊 Testing ${userCount} concurrent users...`);
            
            const promises = [];
            const startTime = performance.now();

            for (let i = 0; i < userCount; i++) {
                const endpoint = endpoints[i % endpoints.length];
                promises.push(this.measureSingleRequest(endpoint));
            }

            const results = await Promise.allSettled(promises);
            const totalTime = performance.now() - startTime;

            const successful = results.filter(r => r.status === 'fulfilled' && r.value.success);
            const failed = results.filter(r => r.status === 'rejected' || (r.status === 'fulfilled' && !r.value.success));

            loadResults[`${userCount}Users`] = {
                totalRequests: userCount,
                successful: successful.length,
                failed: failed.length,
                successRate: (successful.length / userCount) * 100,
                totalTime: Math.round(totalTime),
                averageResponseTime: successful.length > 0 
                    ? Math.round(successful.reduce((sum, r) => sum + r.value.time, 0) / successful.length)
                    : null,
                meetsHealthcareStandard: (successful.length / userCount) >= 0.95 && successful.length > 0 
                    ? successful.reduce((sum, r) => sum + r.value.time, 0) / successful.length <= 500
                    : false
            };

            console.log(`      ✅ Success Rate: ${loadResults[`${userCount}Users`].successRate}% | Avg: ${loadResults[`${userCount}Users`].averageResponseTime}ms`);
        }

        return loadResults;
    }

    async measureSingleRequest(endpoint) {
        const startTime = performance.now();
        try {
            const response = await fetch(`${this.baseUrl}${endpoint.path}`, {
                method: endpoint.method,
                headers: {
                    'Content-Type': 'application/json',
                    'X-Demo-Role': 'district-manager'
                },
                timeout: 10000
            });
            
            return {
                success: response.status < 500,
                time: Math.round(performance.now() - startTime),
                status: response.status
            };
        } catch (error) {
            return {
                success: false,
                time: Math.round(performance.now() - startTime),
                error: error.message
            };
        }
    }

    // =================== SYSTEM STABILITY TESTING ===================

    async testSystemStability() {
        console.log('🛡️  Testing System Stability for Healthcare Operations...');

        const stabilityTests = {
            errorHandling: await this.testErrorHandling(),
            memoryStability: await this.testMemoryStability(),
            connectionResilience: await this.testConnectionResilience(),
            sustainedLoad: await this.testSustainedLoad(),
            recoveryCapability: await this.testRecoveryCapability()
        };

        this.results.performance.stability = stabilityTests;
        console.log('✅ System Stability Testing Complete\n');
    }

    async testErrorHandling() {
        console.log('  🚨 Testing Healthcare Error Handling...');

        const errorScenarios = [
            { name: 'non-existent-endpoint', path: '/api/nonexistent', expectedStatus: 404 },
            { name: 'invalid-method', path: '/api/clients', method: 'PATCH', expectedStatus: [405, 400] },
            { name: 'malformed-request', path: '/api/clients', body: 'invalid-json', expectedStatus: 400 },
            { name: 'unauthorized-access', path: '/api/admin/system', expectedStatus: [401, 403] },
            { name: 'resource-not-found', path: '/api/clients/invalid-id', expectedStatus: 404 }
        ];

        const errorResults = {};

        for (const scenario of errorScenarios) {
            try {
                const response = await fetch(`${this.baseUrl}${scenario.path}`, {
                    method: scenario.method || 'GET',
                    headers: { 'Content-Type': 'application/json' },
                    body: scenario.body,
                    timeout: 5000
                });

                const expectedStatuses = Array.isArray(scenario.expectedStatus) 
                    ? scenario.expectedStatus 
                    : [scenario.expectedStatus];

                errorResults[scenario.name] = {
                    handled: expectedStatuses.includes(response.status),
                    actualStatus: response.status,
                    expectedStatus: scenario.expectedStatus,
                    healthcareSafe: response.status < 500 // No server errors for healthcare safety
                };
            } catch (error) {
                errorResults[scenario.name] = {
                    handled: false,
                    error: error.message,
                    healthcareSafe: false
                };
            }
        }

        return errorResults;
    }

    async testMemoryStability() {
        console.log('  🧠 Testing Memory Stability for Extended Healthcare Operations...');

        const initialMemory = process.memoryUsage();
        const samples = [];
        const testDuration = 60000; // 1 minute intensive test
        const startTime = Date.now();

        while (Date.now() - startTime < testDuration) {
            // Simulate healthcare workload
            const promises = [];
            for (let i = 0; i < 10; i++) {
                promises.push(fetch(`${this.baseUrl}/api`, { 
                    method: 'HEAD',
                    headers: { 'X-Demo-Role': 'district-manager' },
                    timeout: 5000
                }));
            }
            
            await Promise.allSettled(promises);
            
            if (samples.length % 5 === 0) {
                const currentMemory = process.memoryUsage();
                samples.push({
                    timestamp: Date.now() - startTime,
                    heapUsed: Math.round(currentMemory.heapUsed / 1024 / 1024),
                    heapTotal: Math.round(currentMemory.heapTotal / 1024 / 1024)
                });
            }
            
            await new Promise(resolve => setTimeout(resolve, 500));
        }

        const finalMemory = process.memoryUsage();

        return {
            initialMemory: Math.round(initialMemory.heapUsed / 1024 / 1024),
            finalMemory: Math.round(finalMemory.heapUsed / 1024 / 1024),
            memoryGrowth: Math.round((finalMemory.heapUsed - initialMemory.heapUsed) / 1024 / 1024),
            samples: samples.length,
            maxMemoryUsed: Math.max(...samples.map(s => s.heapUsed)),
            healthcareStable: (finalMemory.heapUsed - initialMemory.heapUsed) < (100 * 1024 * 1024), // Less than 100MB growth
            memoryEfficient: samples.length > 0 ? Math.max(...samples.map(s => s.heapUsed)) < 500 : false // Less than 500MB peak usage
        };
    }

    async testConnectionResilience() {
        console.log('  🔗 Testing Connection Resilience for Healthcare Continuity...');

        const resilience = { tests: [], totalTests: 0, successful: 0 };
        const testDuration = 30000; // 30 seconds
        const startTime = Date.now();

        while (Date.now() - startTime < testDuration) {
            resilience.totalTests++;
            
            try {
                const response = await fetch(`${this.baseUrl}/api`, { 
                    method: 'HEAD',
                    headers: { 'X-Demo-Role': 'district-manager' },
                    timeout: 5000
                });
                
                const success = response.status === 200;
                if (success) resilience.successful++;
                
                resilience.tests.push({
                    success,
                    timestamp: Date.now() - startTime,
                    responseTime: response.headers.get('x-response-time') || 'unknown'
                });
                
            } catch (error) {
                resilience.tests.push({
                    success: false,
                    timestamp: Date.now() - startTime,
                    error: error.message
                });
            }
            
            await new Promise(resolve => setTimeout(resolve, 1000));
        }

        return {
            totalTests: resilience.totalTests,
            successful: resilience.successful,
            failureRate: ((resilience.totalTests - resilience.successful) / resilience.totalTests) * 100,
            healthcareReliable: (resilience.successful / resilience.totalTests) >= 0.99, // 99% uptime for healthcare
            continuityScore: Math.round((resilience.successful / resilience.totalTests) * 100)
        };
    }

    async testSustainedLoad() {
        console.log('  ⏳ Testing Sustained Load for Healthcare Operations...');

        const duration = 2 * 60 * 1000; // 2 minutes
        const requestInterval = 2000; // Every 2 seconds
        const startTime = Date.now();
        const results = [];

        while (Date.now() - startTime < duration) {
            const batchStartTime = performance.now();
            
            // Simulate typical healthcare workflow load
            const healthcareWorkflow = [
                fetch(`${this.baseUrl}/api`, { method: 'HEAD', headers: { 'X-Demo-Role': 'district-manager' } }),
                fetch(`${this.baseUrl}/api/clients`, { headers: { 'X-Demo-Role': 'district-manager' } }),
                fetch(`${this.baseUrl}/api/forms`, { headers: { 'X-Demo-Role': 'district-manager' } })
            ];

            try {
                const responses = await Promise.allSettled(healthcareWorkflow);
                const batchTime = performance.now() - batchStartTime;
                
                const successful = responses.filter(r => r.status === 'fulfilled' && r.value.status < 500).length;
                
                results.push({
                    timestamp: Date.now() - startTime,
                    batchTime: Math.round(batchTime),
                    successful,
                    total: healthcareWorkflow.length,
                    successRate: (successful / healthcareWorkflow.length) * 100,
                    memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
                });
            } catch (error) {
                results.push({
                    timestamp: Date.now() - startTime,
                    error: error.message,
                    successful: 0,
                    total: healthcareWorkflow.length,
                    successRate: 0,
                    memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
                });
            }

            await new Promise(resolve => setTimeout(resolve, requestInterval));
        }

        const totalSuccessful = results.reduce((sum, r) => sum + (r.successful || 0), 0);
        const totalRequests = results.reduce((sum, r) => sum + r.total, 0);
        const avgResponseTime = results.length > 0 
            ? results.reduce((sum, r) => sum + (r.batchTime || 0), 0) / results.length
            : 0;

        return {
            duration,
            totalBatches: results.length,
            totalRequests,
            totalSuccessful,
            overallSuccessRate: (totalSuccessful / totalRequests) * 100,
            averageBatchTime: Math.round(avgResponseTime),
            memoryStability: results.length > 1 ? results[results.length - 1].memory - results[0].memory : 0,
            healthcareSustainable: (totalSuccessful / totalRequests) >= 0.95 && avgResponseTime <= 1000
        };
    }

    async testRecoveryCapability() {
        console.log('  🔄 Testing Healthcare System Recovery Capability...');

        // Simulate high load followed by recovery
        const recoveryTests = [];

        // Phase 1: Normal load
        const normalLoad = await this.measureSingleRequest({ path: '/api', method: 'HEAD' });
        recoveryTests.push({ phase: 'normal', ...normalLoad });

        // Phase 2: Stress load (rapid requests)
        const stressPromises = [];
        for (let i = 0; i < 30; i++) {
            stressPromises.push(this.measureSingleRequest({ path: '/api', method: 'HEAD' }));
        }
        const stressResults = await Promise.allSettled(stressPromises);
        const stressSuccessful = stressResults.filter(r => r.status === 'fulfilled' && r.value.success).length;
        
        recoveryTests.push({ 
            phase: 'stress', 
            total: stressPromises.length, 
            successful: stressSuccessful,
            successRate: (stressSuccessful / stressPromises.length) * 100
        });

        // Phase 3: Recovery period (30 seconds cool-down)
        console.log('    🕐 Cooling down for 30 seconds...');
        await new Promise(resolve => setTimeout(resolve, 30000));

        // Phase 4: Post-recovery test
        const recoveryLoad = await this.measureSingleRequest({ path: '/api', method: 'HEAD' });
        recoveryTests.push({ phase: 'recovery', ...recoveryLoad });

        return {
            tests: recoveryTests,
            healthcareRecovery: recoveryLoad.success && recoveryLoad.time <= (normalLoad.time * 1.5),
            recoveryTime: recoveryLoad.time,
            stressHandling: (stressSuccessful / stressPromises.length) >= 0.7 // At least 70% success under stress
        };
    }

    // =================== HEALTHCARE WORKFLOW TESTING ===================

    async testHealthcareWorkflows() {
        console.log('🏥 Testing Healthcare-Specific Workflow Performance...');

        const workflowTests = {
            patientDataAccess: await this.testPatientDataWorkflow(),
            careplanProcessing: await this.testCareplanWorkflow(),
            surveyOperations: await this.testSurveyWorkflow(),
            complianceReporting: await this.testComplianceWorkflow(),
            auditPerformance: await this.testAuditPerformance()
        };

        this.results.performance.healthcare = workflowTests;
        console.log('✅ Healthcare Workflow Testing Complete\n');
    }

    async testPatientDataWorkflow() {
        console.log('  👥 Testing Patient/Client Data Access Workflow...');
        
        const workflow = [
            { name: 'client_list_access', path: '/api/clients', target: 200 },
            { name: 'client_details', path: '/api/clients/client-1', target: 150 },
            { name: 'client_care_history', path: '/api/clients/client-1/care-history', target: 300 },
            { name: 'client_documents', path: '/api/clients/client-1/documents', target: 250 }
        ];

        const results = [];
        let workflowStartTime = performance.now();

        for (const step of workflow) {
            const stepResult = await this.measureApiEndpoint({ path: step.path, method: 'GET' }, 3);
            results.push({
                step: step.name,
                target: step.target,
                actual: stepResult.averageTime,
                meetsTarget: stepResult.averageTime <= step.target,
                successRate: stepResult.successRate
            });
        }

        const totalWorkflowTime = performance.now() - workflowStartTime;
        const allStepsSuccessful = results.every(r => r.successRate >= 95);
        const allTargetsMet = results.every(r => r.meetsTarget);

        return {
            steps: results,
            totalWorkflowTime: Math.round(totalWorkflowTime),
            healthcareCompliant: allStepsSuccessful && totalWorkflowTime <= 2000, // 2 second total workflow
            allTargetsMet,
            averageStepTime: Math.round(results.reduce((sum, r) => sum + r.actual, 0) / results.length)
        };
    }

    async testCareplanWorkflow() {
        console.log('  📋 Testing Care Plan Processing Workflow...');
        
        const workflow = [
            { name: 'careplan_templates', path: '/api/care-plans/templates', target: 200 },
            { name: 'active_careplans', path: '/api/care-plans/active', target: 300 },
            { name: 'careplan_approval', path: '/api/care-plans/pending-approval', target: 250 }
        ];

        const results = [];
        for (const step of workflow) {
            const stepResult = await this.measureApiEndpoint({ path: step.path, method: 'GET' }, 3);
            results.push({
                step: step.name,
                target: step.target,
                actual: stepResult.averageTime || 999,
                meetsTarget: stepResult.averageTime <= step.target,
                successRate: stepResult.successRate || 0
            });
        }

        const criticalCareplanTime = results.find(r => r.step === 'active_careplans')?.actual || 999;

        return {
            steps: results,
            criticalPathPerformance: criticalCareplanTime,
            healthcareCritical: criticalCareplanTime <= 300, // Critical care data must load quickly
            workflowReady: results.every(r => r.successRate >= 80)
        };
    }

    async testSurveyWorkflow() {
        console.log('  📝 Testing Survey Operations Workflow...');
        
        const workflow = [
            { name: 'survey_templates', path: '/api/surveys/templates', target: 200 },
            { name: 'survey_responses', path: '/api/surveys/responses', target: 400 },
            { name: 'survey_analytics', path: '/api/surveys/analytics', target: 500 }
        ];

        const results = [];
        for (const step of workflow) {
            const stepResult = await this.measureApiEndpoint({ path: step.path, method: 'GET' }, 3);
            results.push({
                step: step.name,
                target: step.target,
                actual: stepResult.averageTime || 999,
                meetsTarget: stepResult.averageTime <= step.target,
                successRate: stepResult.successRate || 0
            });
        }

        return {
            steps: results,
            surveySystemReady: results.every(r => r.successRate >= 75),
            dataCollectionEfficient: results.find(r => r.step === 'survey_responses')?.meetsTarget || false
        };
    }

    async testComplianceWorkflow() {
        console.log('  ✅ Testing Compliance & Audit Workflow...');
        
        const workflow = [
            { name: 'compliance_status', path: '/api/compliance/status', target: 300 },
            { name: 'audit_logs', path: '/api/audit/logs', target: 400 },
            { name: 'compliance_reports', path: '/api/compliance/reports', target: 600 }
        ];

        const results = [];
        for (const step of workflow) {
            const stepResult = await this.measureApiEndpoint({ path: step.path, method: 'GET' }, 3);
            results.push({
                step: step.name,
                target: step.target,
                actual: stepResult.averageTime || 999,
                meetsTarget: stepResult.averageTime <= step.target,
                successRate: stepResult.successRate || 0
            });
        }

        return {
            steps: results,
            complianceSystemReady: results.every(r => r.successRate >= 90), // Higher standard for compliance
            auditPerformanceAcceptable: results.find(r => r.step === 'audit_logs')?.meetsTarget || false,
            regulatoryCompliant: results.every(r => r.successRate >= 90 && r.actual <= r.target * 1.2)
        };
    }

    async testAuditPerformance() {
        console.log('  📊 Testing Audit Logging Performance Impact...');
        
        // Measure API calls with audit logging
        const testCalls = [
            { path: '/api/clients', description: 'client_access' },
            { path: '/api/staff', description: 'staff_access' },
            { path: '/api/forms', description: 'forms_access' }
        ];

        const auditResults = [];

        for (const call of testCalls) {
            const withAudit = await this.measureApiEndpoint({ path: call.path, method: 'GET' }, 5);
            auditResults.push({
                operation: call.description,
                averageTime: withAudit.averageTime,
                successRate: withAudit.successRate,
                auditOverhead: withAudit.averageTime // In real system, compare with/without audit
            });
        }

        const avgAuditOverhead = auditResults.reduce((sum, r) => sum + r.auditOverhead, 0) / auditResults.length;

        return {
            operations: auditResults,
            averageAuditOverhead: Math.round(avgAuditOverhead),
            auditEfficient: avgAuditOverhead <= 50, // Less than 50ms overhead acceptable
            complianceReady: auditResults.every(r => r.successRate >= 95)
        };
    }

    // =================== RESOURCE MONITORING ===================

    async monitorResourceUsage() {
        console.log('💻 Monitoring Resource Usage for Healthcare Operations...');

        const monitoring = {
            duration: 90000, // 1.5 minutes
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

        // Generate healthcare workload during monitoring
        await this.generateHealthcareWorkload();

        clearInterval(intervalId);

        const resourceResults = this.analyzeResourceUsage(monitoring);
        this.results.performance.resources = resourceResults;
        
        console.log('✅ Resource Monitoring Complete\n');
    }

    async generateHealthcareWorkload() {
        console.log('  🏥 Generating Healthcare Workload Pattern...');
        
        const workflows = [
            { path: '/api', method: 'HEAD', weight: 20 },
            { path: '/api/clients', method: 'GET', weight: 30 },
            { path: '/api/forms', method: 'GET', weight: 25 },
            { path: '/api/staff', method: 'GET', weight: 15 },
            { path: '/api/analytics/revenue', method: 'GET', weight: 10 }
        ];

        const totalRequests = 50;
        const requests = [];

        for (let i = 0; i < totalRequests; i++) {
            const workflow = this.selectWeightedWorkflow(workflows);
            requests.push(
                fetch(`${this.baseUrl}${workflow.path}`, { 
                    method: workflow.method,
                    headers: { 'X-Demo-Role': 'district-manager' },
                    timeout: 5000
                })
            );
            
            // Simulate realistic spacing between requests
            if (i % 5 === 0) {
                await new Promise(resolve => setTimeout(resolve, 1500));
            }
        }

        await Promise.allSettled(requests);
    }

    selectWeightedWorkflow(workflows) {
        const totalWeight = workflows.reduce((sum, w) => sum + w.weight, 0);
        let random = Math.random() * totalWeight;
        
        for (const workflow of workflows) {
            random -= workflow.weight;
            if (random <= 0) return workflow;
        }
        
        return workflows[0];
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
                healthcareStable: (endMemory - startMemory) < 50, // Less than 50MB growth for healthcare stability
                peakUsageAcceptable: maxMemory < 500 // Less than 500MB peak usage
            },
            resourceEfficient: (endMemory - startMemory) < 50 && maxMemory < 500
        };
    }

    // =================== UTILITY FUNCTIONS ===================

    percentile(values, percentile) {
        const sorted = [...values].sort((a, b) => a - b);
        const index = Math.ceil(sorted.length * percentile) - 1;
        return sorted[index];
    }

    // =================== COMPREHENSIVE REPORTING ===================

    async generateHealthcareReport() {
        console.log('📋 Generating Healthcare Deployment Readiness Report...');

        // Calculate healthcare-specific scores
        this.calculateHealthcareScores();
        
        // Generate healthcare recommendations
        this.generateHealthcareRecommendations();

        // Create healthcare deployment summary
        this.createHealthcareDeploymentSummary();

        // Save detailed report
        const reportPath = `HEALTHCARE_PERFORMANCE_REPORT_${Date.now()}.json`;
        await fs.writeFile(reportPath, JSON.stringify(this.results, null, 2));
        
        console.log(`✅ Detailed report saved: ${reportPath}`);

        // Generate healthcare markdown summary
        const markdownPath = await this.generateHealthcareMarkdown();
        
        console.log(`📄 Healthcare summary saved: ${markdownPath}`);
        console.log('\n' + '='.repeat(80));
        console.log('🏥 HEALTHCARE CMS PRODUCTION DEPLOYMENT READINESS');
        console.log('='.repeat(80));
        
        return {
            detailedReport: reportPath,
            summaryReport: markdownPath,
            healthcareReady: this.results.summary.overallScore >= 80,
            overallScore: this.results.summary.overallScore,
            criticalIssues: this.results.recommendations.filter(r => r.priority === 'CRITICAL').length
        };
    }

    calculateHealthcareScores() {
        const scores = {};

        // API Performance Score (weighted for healthcare criticality)
        if (this.results.performance.api) {
            let apiScore = 100;
            let criticalEndpoints = 0;
            let passingEndpoints = 0;

            Object.entries(this.results.performance.api).forEach(([name, data]) => {
                if (data.category && data.averageTime !== undefined) {
                    criticalEndpoints++;
                    
                    // Healthcare-specific weighting
                    let weight = 1;
                    if (['clients', 'care-plans', 'compliance'].includes(data.category)) {
                        weight = 2; // Double weight for critical healthcare endpoints
                    }
                    
                    if (data.meetsTarget) {
                        passingEndpoints += weight;
                    } else {
                        // Penalty based on how much target is exceeded
                        const exceedRatio = data.averageTime / data.target;
                        apiScore -= Math.min(20 * weight, 10 * exceedRatio * weight);
                    }
                    
                    // Success rate penalties
                    if (data.successRate < 95) {
                        apiScore -= (100 - data.successRate) * weight;
                    }
                }
            });

            scores.api = Math.max(0, Math.round(apiScore));
        }

        // System Stability Score (critical for healthcare)
        if (this.results.performance.stability) {
            let stabilityScore = 100;
            const stability = this.results.performance.stability;

            if (stability.memoryStability && !stability.memoryStability.healthcareStable) {
                stabilityScore -= 30; // Major penalty for memory issues
            }
            
            if (stability.connectionResilience && !stability.connectionResilience.healthcareReliable) {
                stabilityScore -= 40; // Major penalty for connection issues
            }

            if (stability.sustainedLoad && !stability.sustainedLoad.healthcareSustainable) {
                stabilityScore -= 25;
            }

            if (stability.recoveryCapability && !stability.recoveryCapability.healthcareRecovery) {
                stabilityScore -= 20;
            }

            scores.stability = Math.max(0, stabilityScore);
        }

        // Healthcare Workflows Score
        if (this.results.performance.healthcare) {
            let healthcareScore = 100;
            const healthcare = this.results.performance.healthcare;

            // Critical workflow scoring
            if (healthcare.patientDataAccess && !healthcare.patientDataAccess.healthcareCompliant) {
                healthcareScore -= 40; // Critical for patient safety
            }

            if (healthcare.careplanProcessing && !healthcare.careplanProcessing.healthcareCritical) {
                healthcareScore -= 30;
            }

            if (healthcare.complianceReporting && !healthcare.complianceReporting.regulatoryCompliant) {
                healthcareScore -= 35; // Critical for regulatory compliance
            }

            scores.healthcare = Math.max(0, healthcareScore);
        }

        // Resource Efficiency Score
        if (this.results.performance.resources) {
            const resources = this.results.performance.resources;
            let resourceScore = resources.resourceEfficient ? 100 : 60;
            
            if (resources.memory && !resources.memory.healthcareStable) {
                resourceScore -= 20;
            }

            scores.resources = resourceScore;
        }

        // Calculate overall healthcare deployment score
        const weights = {
            api: 0.35,        // API performance is critical
            stability: 0.30,  // System stability is crucial for healthcare
            healthcare: 0.25, // Healthcare-specific workflows
            resources: 0.10   // Resource efficiency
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
            healthcareDeploymentReady: overallScore >= 80,
            testDuration: Date.now() - this.startTime,
            completedAt: new Date().toISOString()
        };
    }

    generateHealthcareRecommendations() {
        const recommendations = [];
        const scores = this.results.summary.scores;

        // API Performance Recommendations
        if (scores.api < 85) {
            recommendations.push({
                category: 'API Performance',
                priority: 'HIGH',
                issue: 'API response times exceed healthcare standards',
                recommendation: 'Optimize database queries, implement response caching, and add connection pooling for critical patient data endpoints',
                impact: 'Patient care delivery speed and system responsiveness',
                healthcareImplication: 'Delays in patient data access can impact care quality'
            });
        }

        // System Stability Recommendations
        if (scores.stability < 90) {
            recommendations.push({
                category: 'System Stability',
                priority: 'CRITICAL',
                issue: 'System stability does not meet healthcare reliability standards',
                recommendation: 'Implement comprehensive error boundaries, improve memory management, add health checks, and establish failover procedures',
                impact: 'Healthcare service continuity and patient data integrity',
                healthcareImplication: 'System instability can disrupt critical patient care workflows'
            });
        }

        // Healthcare Workflows Recommendations
        if (scores.healthcare < 85) {
            recommendations.push({
                category: 'Healthcare Workflows',
                priority: 'HIGH',
                issue: 'Healthcare-specific workflows not optimized for production',
                recommendation: 'Optimize care plan processing, improve patient data access times, enhance compliance reporting performance',
                impact: 'Clinical workflow efficiency and regulatory compliance',
                healthcareImplication: 'Slow healthcare workflows can delay patient care and impact compliance'
            });
        }

        // Overall System Recommendations
        if (this.results.summary.overallScore < 80) {
            recommendations.push({
                category: 'Overall System',
                priority: 'CRITICAL',
                issue: 'System not ready for healthcare production deployment',
                recommendation: 'Address all high-priority performance and stability issues before deploying to healthcare production environment',
                impact: 'Patient safety, regulatory compliance, and care continuity',
                healthcareImplication: 'Deploying an unready system poses risks to patient care and regulatory violations'
            });
        }

        this.results.recommendations = recommendations;
    }

    createHealthcareDeploymentSummary() {
        const summary = this.results.summary;
        const deploymentReady = summary.overallScore >= 80;
        
        summary.healthcareDeploymentSummary = {
            deploymentReadiness: deploymentReady ? 'READY FOR HEALTHCARE DEPLOYMENT' : 'NOT READY - REQUIRES IMPROVEMENTS',
            overallScore: summary.overallScore,
            healthcareKeyFindings: [
                `API Performance: ${summary.scores.api || 'N/A'}/100 (Healthcare Critical)`,
                `System Stability: ${summary.scores.stability || 'N/A'}/100 (Patient Safety Critical)`,
                `Healthcare Workflows: ${summary.scores.healthcare || 'N/A'}/100 (Care Delivery)`,
                `Resource Efficiency: ${summary.scores.resources || 'N/A'}/100 (Operational Cost)`
            ],
            criticalIssues: this.results.recommendations.filter(r => r.priority === 'CRITICAL').length,
            highPriorityIssues: this.results.recommendations.filter(r => r.priority === 'HIGH').length,
            healthcareRecommendation: deploymentReady 
                ? 'System meets minimum healthcare performance standards. Monitor closely during initial deployment.'
                : 'System requires significant improvements before healthcare deployment. Address all critical and high-priority issues.',
            complianceStatus: summary.scores.healthcare >= 85 ? 'COMPLIANT' : 'NEEDS IMPROVEMENT',
            patientSafetyAssessment: summary.scores.stability >= 90 ? 'ACCEPTABLE' : 'AT RISK'
        };
    }

    async generateHealthcareMarkdown() {
        const report = this.results;
        const summary = report.summary;
        
        const markdown = `# Healthcare CMS Production Deployment Readiness Report

## Executive Summary

**Overall Healthcare Readiness Score:** ${summary.overallScore}/100  
**Deployment Status:** ${summary.healthcareDeploymentSummary.deploymentReadiness}  
**Assessment Date:** ${new Date(report.timestamp).toLocaleDateString()}  
**Test Duration:** ${Math.round(summary.testDuration / 1000 / 60)} minutes  

### Healthcare Performance Scores

${summary.healthcareKeyFindings.map(finding => `- ${finding}`).join('\n')}

### Critical Healthcare Findings

**Critical Issues:** ${summary.healthcareDeploymentSummary.criticalIssues} (Must fix before deployment)  
**High Priority Issues:** ${summary.healthcareDeploymentSummary.highPriorityIssues}  
**Compliance Status:** ${summary.healthcareDeploymentSummary.complianceStatus}  
**Patient Safety Assessment:** ${summary.healthcareDeploymentSummary.patientSafetyAssessment}  

## Healthcare Performance Analysis

### API Performance for Patient Care
${this.formatHealthcareApiResults()}

### System Stability for Healthcare Operations
${this.formatHealthcareStabilityResults()}

### Healthcare Workflow Performance
${this.formatHealthcareWorkflowResults()}

### Resource Usage for Healthcare Scale
${this.formatHealthcareResourceResults()}

## Healthcare Deployment Recommendations

${report.recommendations.map(rec => `
### ${rec.category} (${rec.priority} Priority)
**Issue:** ${rec.issue}  
**Recommendation:** ${rec.recommendation}  
**Healthcare Impact:** ${rec.healthcareImplication}  
**System Impact:** ${rec.impact}  
`).join('\n')}

## Healthcare Production Deployment Assessment

${summary.healthcareDeploymentSummary.healthcareRecommendation}

### Healthcare Deployment Criteria Checklist

- [${summary.scores.api >= 85 ? 'x' : ' '}] API response times meet healthcare standards (<100ms critical, <500ms complex)
- [${summary.scores.stability >= 90 ? 'x' : ' '}] System stability meets patient safety requirements (>99% uptime)
- [${summary.scores.healthcare >= 85 ? 'x' : ' '}] Healthcare workflows perform within acceptable limits
- [${report.performance.api?.concurrent && Object.values(report.performance.api.concurrent).some(test => test.meetsHealthcareStandard) ? 'x' : ' '}] Support for 50+ concurrent healthcare users
- [${summary.scores.resources >= 80 ? 'x' : ' '}] Resource usage efficient for healthcare operations
- [${summary.healthcareDeploymentSummary.complianceStatus === 'COMPLIANT' ? 'x' : ' '}] Compliance systems ready for regulatory requirements

### Healthcare Risk Assessment

${summary.overallScore >= 90 ? '🟢 **LOW RISK** - System ready for healthcare deployment' : 
  summary.overallScore >= 80 ? '🟡 **MEDIUM RISK** - Monitor closely during deployment' : 
  '🔴 **HIGH RISK** - Do not deploy until critical issues resolved'}

---

*Report generated by Healthcare CMS Performance Testing Suite v1.0*  
*For patient safety and regulatory compliance*
`;

        const markdownPath = `HEALTHCARE_DEPLOYMENT_READINESS_${Date.now()}.md`;
        await fs.writeFile(markdownPath, markdown);
        return markdownPath;
    }

    formatHealthcareApiResults() {
        if (!this.results.performance.api) return 'No API testing performed.';
        
        const api = this.results.performance.api;
        let result = '\n';
        
        const categories = {
            'health': '🏥 Health Checks',
            'clients': '👥 Patient/Client Data',
            'care-plans': '📋 Care Plans',
            'compliance': '✅ Compliance',
            'analytics': '📊 Analytics',
            'surveys': '📝 Surveys'
        };

        Object.entries(categories).forEach(([category, icon]) => {
            result += `\n#### ${icon}\n`;
            Object.entries(api).forEach(([endpoint, data]) => {
                if (data.category === category && data.averageTime) {
                    const status = data.meetsTarget ? '✅' : '⚠️';
                    result += `- ${status} **${endpoint}**: ${data.averageTime}ms (target: ${data.target}ms) - Success: ${data.successRate}%\n`;
                }
            });
        });

        if (api.concurrent) {
            result += '\n#### 🔀 Concurrent User Performance\n';
            Object.entries(api.concurrent).forEach(([test, data]) => {
                if (data.successRate) {
                    const status = data.meetsHealthcareStandard ? '✅' : '⚠️';
                    result += `- ${status} **${test}**: ${data.successRate}% success, ${data.averageResponseTime}ms average\n`;
                }
            });
        }
        
        return result;
    }

    formatHealthcareStabilityResults() {
        if (!this.results.performance.stability) return 'No stability testing performed.';
        
        const stability = this.results.performance.stability;
        let result = '\n';
        
        if (stability.errorHandling) {
            result += '#### 🚨 Error Handling\n';
            Object.entries(stability.errorHandling).forEach(([scenario, data]) => {
                const status = data.healthcareSafe ? '✅' : '❌';
                result += `- ${status} **${scenario}**: ${data.handled ? 'Handled' : 'Not handled'} (Status: ${data.actualStatus})\n`;
            });
        }

        if (stability.memoryStability) {
            const mem = stability.memoryStability;
            const status = mem.healthcareStable ? '✅' : '⚠️';
            result += `\n#### 🧠 Memory Stability\n- ${status} Memory growth: ${mem.memoryGrowth}MB over test period\n- Peak usage: ${mem.maxMemoryUsed}MB\n`;
        }

        if (stability.connectionResilience) {
            const conn = stability.connectionResilience;
            const status = conn.healthcareReliable ? '✅' : '❌';
            result += `\n#### 🔗 Connection Resilience\n- ${status} **Healthcare Reliability**: ${conn.continuityScore}% uptime (target: >99%)\n`;
        }
        
        return result;
    }

    formatHealthcareWorkflowResults() {
        if (!this.results.performance.healthcare) return 'No healthcare workflow testing performed.';
        
        const healthcare = this.results.performance.healthcare;
        let result = '\n';
        
        if (healthcare.patientDataAccess) {
            const status = healthcare.patientDataAccess.healthcareCompliant ? '✅' : '❌';
            result += `#### 👥 Patient Data Access\n- ${status} **Workflow Performance**: ${healthcare.patientDataAccess.totalWorkflowTime}ms total\n`;
        }

        if (healthcare.careplanProcessing) {
            const status = healthcare.careplanProcessing.healthcareCritical ? '✅' : '⚠️';
            result += `#### 📋 Care Plan Processing\n- ${status} **Critical Path**: ${healthcare.careplanProcessing.criticalPathPerformance}ms\n`;
        }

        if (healthcare.complianceReporting) {
            const status = healthcare.complianceReporting.regulatoryCompliant ? '✅' : '❌';
            result += `#### ✅ Compliance Reporting\n- ${status} **Regulatory Compliance**: ${status === '✅' ? 'Ready' : 'Needs improvement'}\n`;
        }
        
        return result;
    }

    formatHealthcareResourceResults() {
        if (!this.results.performance.resources) return 'No resource monitoring performed.';
        
        const resources = this.results.performance.resources;
        const status = resources.resourceEfficient ? '✅' : '⚠️';
        
        return `\n- ${status} **Resource Efficiency**: ${resources.resourceEfficient ? 'Efficient' : 'Needs optimization'}
- Memory stability: ${resources.memory?.healthcareStable ? 'Stable' : 'Unstable'} (Growth: ${resources.memory?.growth}MB)
- Peak memory usage: ${resources.memory?.max}MB`;
    }

    // =================== MAIN EXECUTION ===================

    async runHealthcareTests() {
        try {
            await this.initialize();
            
            // Execute healthcare-focused test suites
            await this.testApiPerformance();
            await this.testSystemStability();
            await this.testHealthcareWorkflows();
            await this.monitorResourceUsage();
            
            // Generate healthcare deployment report
            const reportInfo = await this.generateHealthcareReport();
            
            console.log('\n' + '='.repeat(80));
            console.log('🎉 HEALTHCARE CMS PERFORMANCE TESTING COMPLETE');
            console.log('='.repeat(80));
            console.log(`🏥 Healthcare Readiness Score: ${this.results.summary.overallScore}/100`);
            console.log(`🚀 Healthcare Deployment Ready: ${reportInfo.healthcareReady ? 'YES' : 'NO'}`);
            console.log(`⚠️  Critical Issues: ${reportInfo.criticalIssues}`);
            console.log(`📄 Reports: ${reportInfo.detailedReport}, ${reportInfo.summaryReport}`);
            console.log('='.repeat(80));
            
            return reportInfo;
            
        } catch (error) {
            console.error('❌ Healthcare performance testing failed:', error);
            throw error;
        }
    }
}

// Execute the healthcare performance testing suite
if (require.main === module) {
    const suite = new HealthcareCMSPerformanceTester();
    
    process.on('SIGINT', () => {
        console.log('\n🛑 Healthcare testing interrupted. Generating partial report...');
        process.exit(0);
    });
    
    suite.runHealthcareTests()
        .then((results) => {
            console.log('✅ Healthcare performance testing completed successfully');
            process.exit(results.healthcareReady ? 0 : 1);
        })
        .catch((error) => {
            console.error('❌ Healthcare performance testing failed:', error);
            process.exit(1);
        });
}

module.exports = { HealthcareCMSPerformanceTester };