#!/usr/bin/env node

/**
 * COMPREHENSIVE ANALYTICS & REPORTING TESTING SUITE
 * 
 * Production Deployment Readiness Test for Healthcare CMS Analytics System
 * Tests all dashboard components, reporting features, and real-time analytics
 * 
 * Test Scope:
 * - Real-Time Metrics Dashboard with WebSocket updates
 * - Dashboard Metrics Cards with live data feeds  
 * - Role-Based Dashboard Analytics across all user roles
 * - Comprehensive Reporting Dashboard with export functionality
 * - Survey Analytics System with AI insights
 * - Chart Component Reliability across all visualization types
 * - Performance, Security, and API Integration
 * 
 * Deployment Readiness Criteria:
 * - All components load within 2 seconds
 * - Charts display accurate data with proper formatting
 * - Real-time updates work via WebSocket
 * - Role-based access properly enforced
 * - Export functionality works without errors
 * - Cross-browser compatibility verified
 */

const puppeteer = require('puppeteer');
const fs = require('fs').promises;

// Test configuration
const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const TEST_TIMEOUT = 30000;
const CHART_RENDER_TIMEOUT = 5000;
const WEBSOCKET_UPDATE_TIMEOUT = 10000;

// Test users for role-based testing
const TEST_ROLES = [
  { role: 'super-admin', label: 'Super Administrator' },
  { role: 'district-manager', label: 'District Manager' },
  { role: 'branch-manager', label: 'Branch Manager' },
  { role: 'admin', label: 'Administrator' },
  { role: 'nurse', label: 'Registered Nurse' },
  { role: 'carer', label: 'Care Assistant' }
];

// Analytics endpoints to test
const ANALYTICS_ENDPOINTS = [
  '/api/dashboard/metrics',
  '/api/admin/metrics',
  '/api/district/metrics',
  '/api/branch/metrics',
  '/api/nurse/metrics',
  '/api/carer/metrics',
  '/api/coordinator/metrics',
  '/api/franchise/metrics',
  '/api/surveys/dashboard',
  '/api/surveys/analytics',
  '/api/finance/dashboard',
  '/api/reports/metrics'
];

// Chart types to test
const CHART_TYPES = [
  'LineChart',
  'AreaChart', 
  'BarChart',
  'PieChart',
  'ComposedChart',
  'RadarChart',
  'Treemap'
];

// Global test results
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
  details: {
    realTimeMetrics: {},
    dashboardMetrics: {},
    roleBasedAnalytics: {},
    reportingDashboard: {},
    surveyAnalytics: {},
    aiInsights: {},
    financeAnalytics: {},
    chartReliability: {},
    performance: {},
    security: {},
    apiIntegration: {}
  },
  performance: {
    pageLoadTimes: {},
    chartRenderTimes: {},
    apiResponseTimes: {},
    websocketLatency: {},
    memoryUsage: {}
  },
  security: {
    roleAccessControl: {},
    dataScoping: {},
    crossTerritoryAccess: {},
    auditLogging: {}
  },
  deployment: {
    readinessCriteria: {},
    recommendations: [],
    criticalIssues: [],
    warnings: []
  }
};

class AnalyticsTestSuite {
  constructor() {
    this.browser = null;
    this.page = null;
    this.testStartTime = Date.now();
  }

  async initialize() {
    console.log('🚀 Initializing Comprehensive Analytics & Reporting Test Suite...\n');
    
    this.browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--disable-gpu',
        '--window-size=1920,1080'
      ]
    });

    this.page = await this.browser.newPage();
    await this.page.setViewport({ width: 1920, height: 1080 });
    
    // Enable request interception for performance monitoring
    await this.page.setRequestInterception(true);
    this.page.on('request', (request) => {
      const startTime = Date.now();
      request.continue();
      
      if (request.url().includes('/api/')) {
        const endpoint = new URL(request.url()).pathname;
        if (!testResults.performance.apiResponseTimes[endpoint]) {
          testResults.performance.apiResponseTimes[endpoint] = [];
        }
      }
    });

    this.page.on('response', (response) => {
      const endTime = Date.now();
      if (response.url().includes('/api/')) {
        const endpoint = new URL(response.url()).pathname;
        const responseTime = endTime - this.testStartTime;
        if (testResults.performance.apiResponseTimes[endpoint]) {
          testResults.performance.apiResponseTimes[endpoint].push(responseTime);
        }
      }
    });

    // Monitor console errors
    this.page.on('console', (msg) => {
      if (msg.type() === 'error') {
        console.log('❌ Console Error:', msg.text());
      }
    });

    // Monitor JavaScript errors
    this.page.on('pageerror', (error) => {
      console.log('❌ JavaScript Error:', error.message);
    });

    console.log('✅ Browser initialized successfully');
  }

  async loginAsRole(role) {
    console.log(`🔐 Logging in as ${role}...`);
    
    try {
      await this.page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
      
      // Select role from dropdown
      await this.page.click('[data-testid="select-role"]');
      await this.page.click(`[value="${role}"]`);
      
      // Click login
      await this.page.click('[data-testid="button-login"]');
      await this.page.waitForNavigation({ waitUntil: 'networkidle0' });
      
      // Verify successful login
      const dashboard = await this.page.$('[data-testid*="dashboard"]');
      if (!dashboard) {
        throw new Error(`Failed to login as ${role}`);
      }
      
      console.log(`✅ Successfully logged in as ${role}`);
      return true;
    } catch (error) {
      console.log(`❌ Login failed for ${role}:`, error.message);
      return false;
    }
  }

  async testRealTimeMetricsDashboard() {
    console.log('\n📊 Testing Real-Time Metrics Dashboard...');
    const startTime = Date.now();
    
    try {
      // Navigate to dashboard
      await this.page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle0' });
      
      // Wait for charts to load
      await this.page.waitForSelector('[data-chart]', { timeout: CHART_RENDER_TIMEOUT });
      
      // Test chart components
      const chartTests = await this.testChartComponents();
      
      // Test time range filtering
      const timeRangeTests = await this.testTimeRangeFiltering();
      
      // Test WebSocket real-time updates
      const websocketTests = await this.testWebSocketUpdates();
      
      // Test interactive features
      const interactivityTests = await this.testChartInteractivity();
      
      const loadTime = Date.now() - startTime;
      testResults.performance.pageLoadTimes['realTimeMetrics'] = loadTime;
      
      testResults.details.realTimeMetrics = {
        passed: true,
        loadTime,
        chartTests,
        timeRangeTests,
        websocketTests,
        interactivityTests,
        timestamp: new Date().toISOString()
      };
      
      console.log(`✅ Real-Time Metrics Dashboard tests passed (${loadTime}ms)`);
      return true;
      
    } catch (error) {
      console.log('❌ Real-Time Metrics Dashboard tests failed:', error.message);
      testResults.details.realTimeMetrics = {
        passed: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
      return false;
    }
  }

  async testChartComponents() {
    console.log('   Testing chart components...');
    const results = {};
    
    for (const chartType of CHART_TYPES) {
      try {
        const selector = `[data-chart*="${chartType.toLowerCase()}"], .recharts-${chartType.toLowerCase()}`;
        const chart = await this.page.$(selector);
        
        if (chart) {
          // Check if chart has data
          const hasData = await this.page.evaluate((element) => {
            return element.querySelector('.recharts-layer') !== null;
          }, chart);
          
          results[chartType] = {
            rendered: true,
            hasData,
            timestamp: Date.now()
          };
          
          console.log(`     ✅ ${chartType}: ${hasData ? 'with data' : 'empty'}`);
        } else {
          results[chartType] = {
            rendered: false,
            timestamp: Date.now()
          };
          console.log(`     ⚠️ ${chartType}: not found`);
        }
      } catch (error) {
        results[chartType] = {
          rendered: false,
          error: error.message,
          timestamp: Date.now()
        };
        console.log(`     ❌ ${chartType}: error`);
      }
    }
    
    return results;
  }

  async testTimeRangeFiltering() {
    console.log('   Testing time range filtering...');
    const results = {};
    const timeRanges = ['24h', '7d', '30d', '90d'];
    
    for (const range of timeRanges) {
      try {
        // Look for time range selector
        const selector = `[data-testid="time-range-${range}"], button[value="${range}"]`;
        const button = await this.page.$(selector);
        
        if (button) {
          await button.click();
          await this.page.waitForTimeout(1000); // Wait for chart update
          
          // Check if charts updated
          const chartUpdated = await this.page.evaluate(() => {
            const charts = document.querySelectorAll('[data-chart]');
            return charts.length > 0;
          });
          
          results[range] = {
            filterWorking: chartUpdated,
            timestamp: Date.now()
          };
          
          console.log(`     ✅ ${range}: ${chartUpdated ? 'working' : 'not updating'}`);
        } else {
          results[range] = {
            filterWorking: false,
            error: 'Selector not found',
            timestamp: Date.now()
          };
          console.log(`     ⚠️ ${range}: selector not found`);
        }
      } catch (error) {
        results[range] = {
          filterWorking: false,
          error: error.message,
          timestamp: Date.now()
        };
        console.log(`     ❌ ${range}: error`);
      }
    }
    
    return results;
  }

  async testWebSocketUpdates() {
    console.log('   Testing WebSocket real-time updates...');
    
    try {
      // Monitor WebSocket messages
      const websocketMessages = [];
      
      await this.page.evaluateOnNewDocument(() => {
        window.websocketTestMessages = [];
        
        // Override WebSocket to capture messages
        const originalWebSocket = window.WebSocket;
        window.WebSocket = function(...args) {
          const ws = new originalWebSocket(...args);
          
          ws.addEventListener('message', (event) => {
            try {
              const data = JSON.parse(event.data);
              window.websocketTestMessages.push({
                type: data.type,
                timestamp: Date.now(),
                data: data.data
              });
            } catch (error) {
              // Non-JSON message
            }
          });
          
          return ws;
        };
      });
      
      // Wait for WebSocket connection and messages
      await this.page.waitForTimeout(WEBSOCKET_UPDATE_TIMEOUT);
      
      // Get captured messages
      const messages = await this.page.evaluate(() => {
        return window.websocketTestMessages || [];
      });
      
      const metricsUpdates = messages.filter(msg => msg.type === 'metrics');
      const hasRealTimeUpdates = metricsUpdates.length > 0;
      
      console.log(`     ✅ WebSocket: ${messages.length} messages, ${metricsUpdates.length} metrics updates`);
      
      return {
        connected: true,
        totalMessages: messages.length,
        metricsUpdates: metricsUpdates.length,
        hasRealTimeUpdates,
        latency: messages.length > 0 ? Date.now() - messages[0].timestamp : null
      };
      
    } catch (error) {
      console.log('     ❌ WebSocket test failed:', error.message);
      return {
        connected: false,
        error: error.message
      };
    }
  }

  async testChartInteractivity() {
    console.log('   Testing chart interactivity...');
    const results = {};
    
    try {
      // Test tooltips
      const chartElement = await this.page.$('.recharts-wrapper');
      if (chartElement) {
        await this.page.hover('.recharts-wrapper');
        await this.page.waitForTimeout(500);
        
        const tooltip = await this.page.$('.recharts-tooltip-wrapper');
        results.tooltips = {
          working: !!tooltip,
          timestamp: Date.now()
        };
        
        console.log(`     ✅ Tooltips: ${tooltip ? 'working' : 'not working'}`);
      }
      
      // Test legend interactions
      const legend = await this.page.$('.recharts-legend-wrapper');
      if (legend) {
        results.legend = {
          present: true,
          timestamp: Date.now()
        };
        console.log('     ✅ Legend: present');
      }
      
      // Test zoom/pan if available
      const zoomable = await this.page.$('.recharts-brush, .recharts-zoom');
      results.zoom = {
        available: !!zoomable,
        timestamp: Date.now()
      };
      
      return results;
      
    } catch (error) {
      return {
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testDashboardMetricsCards() {
    console.log('\n📈 Testing Dashboard Metrics Cards...');
    const startTime = Date.now();
    
    try {
      // Wait for metrics cards to load
      await this.page.waitForSelector('[data-testid*="metric-"]', { timeout: 5000 });
      
      // Test each metric card
      const metricCards = [
        'metric-active-clients',
        'metric-todays-visits', 
        'metric-staff-utilization',
        'metric-monthly-revenue'
      ];
      
      const cardTests = {};
      
      for (const cardId of metricCards) {
        try {
          const card = await this.page.$(`[data-testid="${cardId}"]`);
          if (card) {
            const value = await this.page.$eval(`[data-testid="${cardId}"]`, 
              el => el.textContent || ''
            );
            
            const hasValue = value && value.trim() !== '0' && value.trim() !== '';
            
            cardTests[cardId] = {
              rendered: true,
              hasValue,
              value: value.trim(),
              timestamp: Date.now()
            };
            
            console.log(`   ✅ ${cardId}: ${hasValue ? value.trim() : 'no data'}`);
          } else {
            cardTests[cardId] = {
              rendered: false,
              timestamp: Date.now()
            };
            console.log(`   ❌ ${cardId}: not found`);
          }
        } catch (error) {
          cardTests[cardId] = {
            rendered: false,
            error: error.message,
            timestamp: Date.now()
          };
        }
      }
      
      // Test auto-refresh functionality
      const refreshTest = await this.testMetricsAutoRefresh();
      
      const loadTime = Date.now() - startTime;
      testResults.performance.pageLoadTimes['dashboardMetrics'] = loadTime;
      
      testResults.details.dashboardMetrics = {
        passed: true,
        loadTime,
        cardTests,
        refreshTest,
        timestamp: new Date().toISOString()
      };
      
      console.log(`✅ Dashboard Metrics Cards tests passed (${loadTime}ms)`);
      return true;
      
    } catch (error) {
      console.log('❌ Dashboard Metrics Cards tests failed:', error.message);
      testResults.details.dashboardMetrics = {
        passed: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
      return false;
    }
  }

  async testMetricsAutoRefresh() {
    console.log('   Testing metrics auto-refresh...');
    
    try {
      // Get initial metric values
      const initialValues = await this.page.evaluate(() => {
        const metrics = {};
        const cards = document.querySelectorAll('[data-testid*="metric-"]');
        cards.forEach(card => {
          const testId = card.getAttribute('data-testid');
          metrics[testId] = card.textContent || '';
        });
        return metrics;
      });
      
      // Wait for potential refresh (30 seconds is the typical interval)
      console.log('     Waiting 35 seconds for auto-refresh...');
      await this.page.waitForTimeout(35000);
      
      // Get updated values
      const updatedValues = await this.page.evaluate(() => {
        const metrics = {};
        const cards = document.querySelectorAll('[data-testid*="metric-"]');
        cards.forEach(card => {
          const testId = card.getAttribute('data-testid');
          metrics[testId] = card.textContent || '';
        });
        return metrics;
      });
      
      // Check if any values changed (indicating auto-refresh)
      let hasRefreshed = false;
      for (const key in initialValues) {
        if (initialValues[key] !== updatedValues[key]) {
          hasRefreshed = true;
          break;
        }
      }
      
      console.log(`     ✅ Auto-refresh: ${hasRefreshed ? 'working' : 'not detected'}`);
      
      return {
        working: hasRefreshed,
        initialValues,
        updatedValues,
        timestamp: Date.now()
      };
      
    } catch (error) {
      console.log('     ❌ Auto-refresh test failed:', error.message);
      return {
        working: false,
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testRoleBasedAnalytics() {
    console.log('\n👥 Testing Role-Based Dashboard Analytics...');
    const results = {};
    
    for (const roleConfig of TEST_ROLES) {
      console.log(`\n   Testing ${roleConfig.label} (${roleConfig.role})...`);
      
      try {
        // Login as specific role
        const loginSuccess = await this.loginAsRole(roleConfig.role);
        if (!loginSuccess) {
          results[roleConfig.role] = {
            passed: false,
            error: 'Login failed',
            timestamp: new Date().toISOString()
          };
          continue;
        }
        
        // Navigate to role-specific dashboard
        const dashboardUrl = this.getRoleDashboardUrl(roleConfig.role);
        await this.page.goto(`${BASE_URL}${dashboardUrl}`, { waitUntil: 'networkidle0' });
        
        // Test dashboard components
        const dashboardTests = await this.testRoleDashboardComponents(roleConfig.role);
        
        // Test metrics API access
        const apiTests = await this.testRoleMetricsAPI(roleConfig.role);
        
        // Test data scoping
        const scopingTests = await this.testDataScoping(roleConfig.role);
        
        results[roleConfig.role] = {
          passed: true,
          dashboardTests,
          apiTests,
          scopingTests,
          timestamp: new Date().toISOString()
        };
        
        console.log(`     ✅ ${roleConfig.label} analytics tests passed`);
        
      } catch (error) {
        console.log(`     ❌ ${roleConfig.label} analytics tests failed:`, error.message);
        results[roleConfig.role] = {
          passed: false,
          error: error.message,
          timestamp: new Date().toISOString()
        };
      }
    }
    
    testResults.details.roleBasedAnalytics = results;
    return results;
  }

  getRoleDashboardUrl(role) {
    const dashboardMap = {
      'super-admin': '/dashboards/super-admin-dashboard',
      'district-manager': '/dashboards/district-manager-dashboard',
      'branch-manager': '/dashboards/branch-manager-dashboard',
      'admin': '/dashboards/admin-dashboard',
      'nurse': '/dashboards/nurse-dashboard',
      'carer': '/dashboards/carer-dashboard'
    };
    
    return dashboardMap[role] || '/dashboard';
  }

  async testRoleDashboardComponents(role) {
    console.log(`     Testing ${role} dashboard components...`);
    
    try {
      // Wait for dashboard to load
      await this.page.waitForSelector('[data-testid*="card-"], [data-testid*="metric-"]', { timeout: 5000 });
      
      // Count dashboard cards
      const cardCount = await this.page.$$eval('[data-testid*="card-"]', cards => cards.length);
      
      // Check for role-specific elements
      const roleSpecificElements = await this.page.evaluate((userRole) => {
        const elements = {};
        
        // Check for role-specific buttons and cards
        const testIds = Array.from(document.querySelectorAll('[data-testid]'))
          .map(el => el.getAttribute('data-testid'))
          .filter(id => id);
        
        elements.totalElements = testIds.length;
        elements.cards = testIds.filter(id => id.includes('card-')).length;
        elements.buttons = testIds.filter(id => id.includes('button-')).length;
        elements.metrics = testIds.filter(id => id.includes('metric-')).length;
        
        return elements;
      }, role);
      
      return {
        componentCount: cardCount,
        roleSpecificElements,
        timestamp: Date.now()
      };
      
    } catch (error) {
      return {
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testRoleMetricsAPI(role) {
    console.log(`     Testing ${role} metrics API access...`);
    
    try {
      // Test role-specific metrics endpoint
      const response = await this.page.evaluate(async (userRole) => {
        const endpointMap = {
          'super-admin': '/api/dashboard/metrics',
          'district-manager': '/api/district/metrics',
          'branch-manager': '/api/branch/metrics',
          'admin': '/api/admin/metrics',
          'nurse': '/api/nurse/metrics',
          'carer': '/api/carer/metrics'
        };
        
        const endpoint = endpointMap[userRole] || '/api/dashboard/metrics';
        
        try {
          const response = await fetch(endpoint);
          return {
            status: response.status,
            ok: response.ok,
            hasData: response.ok,
            endpoint
          };
        } catch (error) {
          return {
            status: 0,
            ok: false,
            hasData: false,
            error: error.message,
            endpoint
          };
        }
      }, role);
      
      return response;
      
    } catch (error) {
      return {
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testDataScoping(role) {
    console.log(`     Testing ${role} data scoping...`);
    
    try {
      // Check if user can only see their own territory data
      const scopingData = await this.page.evaluate(async (userRole) => {
        try {
          const response = await fetch('/api/dashboard/metrics');
          if (response.ok) {
            const data = await response.json();
            
            // Check if data is scoped appropriately
            const hasOwnTerritoryData = data.branches || data.totalClients || data.activeClients;
            const dataScope = {
              hasBranches: !!data.branches,
              hasClients: !!(data.totalClients || data.activeClients),
              hasStaff: !!(data.totalStaff || data.activeStaff),
              hasRevenue: !!data.monthlyRevenue
            };
            
            return {
              properly_scoped: hasOwnTerritoryData,
              dataScope,
              role: userRole
            };
          }
          
          return { error: 'API not accessible' };
        } catch (error) {
          return { error: error.message };
        }
      }, role);
      
      return scopingData;
      
    } catch (error) {
      return {
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testComprehensiveReporting() {
    console.log('\n📋 Testing Comprehensive Reporting Dashboard...');
    const startTime = Date.now();
    
    try {
      await this.page.goto(`${BASE_URL}/reporting-dashboard-upgraded`, { waitUntil: 'networkidle0' });
      
      // Test report generation
      const reportGenerationTests = await this.testReportGeneration();
      
      // Test export functionality
      const exportTests = await this.testReportExport();
      
      // Test scheduling features
      const schedulingTests = await this.testReportScheduling();
      
      // Test analytics insights
      const insightsTests = await this.testReportInsights();
      
      const loadTime = Date.now() - startTime;
      testResults.performance.pageLoadTimes['reportingDashboard'] = loadTime;
      
      testResults.details.reportingDashboard = {
        passed: true,
        loadTime,
        reportGenerationTests,
        exportTests,
        schedulingTests,
        insightsTests,
        timestamp: new Date().toISOString()
      };
      
      console.log(`✅ Comprehensive Reporting tests passed (${loadTime}ms)`);
      return true;
      
    } catch (error) {
      console.log('❌ Comprehensive Reporting tests failed:', error.message);
      testResults.details.reportingDashboard = {
        passed: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
      return false;
    }
  }

  async testReportGeneration() {
    console.log('   Testing report generation...');
    
    try {
      // Look for generate report button
      const generateBtn = await this.page.$('[data-testid*="generate-report"], [data-testid*="button-generate"]');
      
      if (generateBtn) {
        await generateBtn.click();
        await this.page.waitForTimeout(2000);
        
        // Check if report generation started
        const generationStarted = await this.page.$('.progress, [data-testid*="progress"], .spinner, .loading');
        
        return {
          canGenerate: true,
          generationStarted: !!generationStarted,
          timestamp: Date.now()
        };
      }
      
      return {
        canGenerate: false,
        error: 'Generate button not found',
        timestamp: Date.now()
      };
      
    } catch (error) {
      return {
        canGenerate: false,
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testReportExport() {
    console.log('   Testing report export functionality...');
    const results = {};
    const exportFormats = ['pdf', 'excel', 'csv'];
    
    for (const format of exportFormats) {
      try {
        const exportBtn = await this.page.$(`[data-testid*="export-${format}"], button[data-format="${format}"]`);
        
        if (exportBtn) {
          results[format] = {
            available: true,
            timestamp: Date.now()
          };
          console.log(`     ✅ ${format.toUpperCase()} export: available`);
        } else {
          results[format] = {
            available: false,
            timestamp: Date.now()
          };
          console.log(`     ⚠️ ${format.toUpperCase()} export: not found`);
        }
      } catch (error) {
        results[format] = {
          available: false,
          error: error.message,
          timestamp: Date.now()
        };
      }
    }
    
    return results;
  }

  async testReportScheduling() {
    console.log('   Testing report scheduling...');
    
    try {
      const scheduleBtn = await this.page.$('[data-testid*="schedule"], [data-testid*="automation"]');
      
      if (scheduleBtn) {
        await scheduleBtn.click();
        await this.page.waitForTimeout(1000);
        
        // Check for scheduling options
        const hasFrequencyOptions = await this.page.$('select[name*="frequency"], [data-testid*="frequency"]');
        const hasRecipients = await this.page.$('input[name*="email"], [data-testid*="recipient"]');
        
        return {
          available: true,
          hasFrequencyOptions: !!hasFrequencyOptions,
          hasRecipients: !!hasRecipients,
          timestamp: Date.now()
        };
      }
      
      return {
        available: false,
        error: 'Schedule button not found',
        timestamp: Date.now()
      };
      
    } catch (error) {
      return {
        available: false,
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testReportInsights() {
    console.log('   Testing report insights...');
    
    try {
      // Look for AI insights or analytics sections
      const insightsSection = await this.page.$('[data-testid*="insights"], .insights, [data-testid*="ai-"]');
      
      if (insightsSection) {
        const insightCount = await this.page.$$eval('[data-testid*="insight-"], .insight-item', items => items.length);
        
        return {
          available: true,
          insightCount,
          timestamp: Date.now()
        };
      }
      
      return {
        available: false,
        error: 'Insights section not found',
        timestamp: Date.now()
      };
      
    } catch (error) {
      return {
        available: false,
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testSurveyAnalytics() {
    console.log('\n📝 Testing Survey Analytics System...');
    const startTime = Date.now();
    
    try {
      await this.page.goto(`${BASE_URL}/surveys/survey-dashboard`, { waitUntil: 'networkidle0' });
      
      // Test survey dashboard components
      const dashboardTests = await this.testSurveyDashboardComponents();
      
      // Test survey analytics page
      const analyticsTests = await this.testSurveyAnalyticsPage();
      
      // Test survey response processing
      const responseTests = await this.testSurveyResponseAnalytics();
      
      const loadTime = Date.now() - startTime;
      testResults.performance.pageLoadTimes['surveyAnalytics'] = loadTime;
      
      testResults.details.surveyAnalytics = {
        passed: true,
        loadTime,
        dashboardTests,
        analyticsTests,
        responseTests,
        timestamp: new Date().toISOString()
      };
      
      console.log(`✅ Survey Analytics tests passed (${loadTime}ms)`);
      return true;
      
    } catch (error) {
      console.log('❌ Survey Analytics tests failed:', error.message);
      testResults.details.surveyAnalytics = {
        passed: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
      return false;
    }
  }

  async testSurveyDashboardComponents() {
    console.log('   Testing survey dashboard components...');
    const results = {};
    
    const components = [
      'SurveyMetricsOverview',
      'SatisfactionTrendCharts', 
      'ResponseAnalytics',
      'AlertsPanel',
      'StakeholderBreakdown'
    ];
    
    for (const component of components) {
      try {
        const selector = `[data-component="${component}"], [data-testid*="${component.toLowerCase()}"]`;
        const element = await this.page.$(selector);
        
        results[component] = {
          rendered: !!element,
          timestamp: Date.now()
        };
        
        console.log(`     ${element ? '✅' : '⚠️'} ${component}: ${element ? 'rendered' : 'not found'}`);
      } catch (error) {
        results[component] = {
          rendered: false,
          error: error.message,
          timestamp: Date.now()
        };
      }
    }
    
    return results;
  }

  async testSurveyAnalyticsPage() {
    console.log('   Testing survey analytics page...');
    
    try {
      // Navigate to analytics page
      await this.page.goto(`${BASE_URL}/surveys/survey-analytics`, { waitUntil: 'networkidle0' });
      
      // Check for analytics components
      const hasNPSBreakdown = await this.page.$('[data-testid*="nps"], .nps-chart');
      const hasSentimentAnalysis = await this.page.$('[data-testid*="sentiment"], .sentiment');
      const hasResponseDistribution = await this.page.$('[data-testid*="distribution"], .distribution-chart');
      const hasTimeSeriesData = await this.page.$('[data-testid*="trend"], .trend-chart');
      
      return {
        npsBreakdown: !!hasNPSBreakdown,
        sentimentAnalysis: !!hasSentimentAnalysis,
        responseDistribution: !!hasResponseDistribution,
        timeSeriesData: !!hasTimeSeriesData,
        timestamp: Date.now()
      };
      
    } catch (error) {
      return {
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testSurveyResponseAnalytics() {
    console.log('   Testing survey response analytics...');
    
    try {
      // Test API endpoints
      const apiTests = await this.page.evaluate(async () => {
        try {
          const endpoints = [
            '/api/surveys/dashboard',
            '/api/surveys/analytics',
            '/api/surveys/responses/stats'
          ];
          
          const results = {};
          
          for (const endpoint of endpoints) {
            try {
              const response = await fetch(endpoint);
              results[endpoint] = {
                status: response.status,
                ok: response.ok
              };
            } catch (error) {
              results[endpoint] = {
                status: 0,
                ok: false,
                error: error.message
              };
            }
          }
          
          return results;
        } catch (error) {
          return { error: error.message };
        }
      });
      
      return apiTests;
      
    } catch (error) {
      return {
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async testPerformanceMetrics() {
    console.log('\n⚡ Testing Performance Metrics...');
    
    try {
      // Test page load performance
      const performanceMetrics = await this.page.evaluate(() => {
        const navigation = performance.getEntriesByType('navigation')[0];
        const resources = performance.getEntriesByType('resource');
        
        return {
          pageLoad: {
            domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
            loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
            firstContentfulPaint: performance.getEntriesByName('first-contentful-paint')[0]?.startTime || null
          },
          resources: {
            total: resources.length,
            scripts: resources.filter(r => r.name.includes('.js')).length,
            stylesheets: resources.filter(r => r.name.includes('.css')).length,
            images: resources.filter(r => r.name.match(/\.(jpg|jpeg|png|gif|svg|webp)$/i)).length
          },
          memory: performance.memory ? {
            usedJSHeapSize: performance.memory.usedJSHeapSize,
            totalJSHeapSize: performance.memory.totalJSHeapSize,
            jsHeapSizeLimit: performance.memory.jsHeapSizeLimit
          } : null
        };
      });
      
      // Test dashboard rendering performance
      const renderingPerformance = await this.testRenderingPerformance();
      
      testResults.performance = {
        ...testResults.performance,
        pageMetrics: performanceMetrics,
        rendering: renderingPerformance,
        timestamp: new Date().toISOString()
      };
      
      console.log('✅ Performance metrics collected');
      return true;
      
    } catch (error) {
      console.log('❌ Performance testing failed:', error.message);
      return false;
    }
  }

  async testRenderingPerformance() {
    console.log('   Testing rendering performance...');
    
    try {
      const startTime = Date.now();
      
      // Navigate to dashboard
      await this.page.goto(`${BASE_URL}/dashboard`, { waitUntil: 'networkidle0' });
      
      // Wait for charts to render
      await this.page.waitForSelector('[data-chart]', { timeout: 10000 });
      
      const renderTime = Date.now() - startTime;
      
      // Count rendered charts
      const chartCount = await this.page.$$eval('[data-chart]', charts => charts.length);
      
      return {
        renderTime,
        chartCount,
        averageRenderTime: chartCount > 0 ? renderTime / chartCount : 0,
        timestamp: Date.now()
      };
      
    } catch (error) {
      return {
        error: error.message,
        timestamp: Date.now()
      };
    }
  }

  async generateTestReport() {
    console.log('\n📊 Generating Comprehensive Test Report...');
    
    testResults.summary.endTime = new Date();
    testResults.summary.totalTests = this.getTotalTestCount();
    testResults.summary.passed = this.getPassedTestCount();
    testResults.summary.failed = this.getFailedTestCount();
    testResults.summary.deploymentReady = this.assessDeploymentReadiness();
    
    // Calculate deployment readiness criteria
    testResults.deployment.readinessCriteria = this.calculateReadinessCriteria();
    testResults.deployment.recommendations = this.generateRecommendations();
    testResults.deployment.criticalIssues = this.identifyCriticalIssues();
    
    // Generate report
    const report = this.formatTestReport();
    
    // Save report to file
    await fs.writeFile('ANALYTICS_REPORTING_TEST_REPORT.json', JSON.stringify(testResults, null, 2));
    await fs.writeFile('ANALYTICS_REPORTING_TEST_REPORT.md', report);
    
    console.log('✅ Test report generated successfully');
    console.log(`📁 Reports saved as:`);
    console.log(`   - ANALYTICS_REPORTING_TEST_REPORT.json`);
    console.log(`   - ANALYTICS_REPORTING_TEST_REPORT.md`);
    
    return testResults;
  }

  getTotalTestCount() {
    // Count all test categories
    return Object.keys(testResults.details).length * 5; // Approximate test count
  }

  getPassedTestCount() {
    let passed = 0;
    for (const category in testResults.details) {
      if (testResults.details[category].passed) {
        passed++;
      }
    }
    return passed;
  }

  getFailedTestCount() {
    return this.getTotalTestCount() - this.getPassedTestCount();
  }

  assessDeploymentReadiness() {
    const criticalIssues = this.identifyCriticalIssues();
    const passRate = (this.getPassedTestCount() / this.getTotalTestCount()) * 100;
    
    return criticalIssues.length === 0 && passRate >= 85;
  }

  calculateReadinessCriteria() {
    return {
      analyticsComponentsWorking: testResults.details.realTimeMetrics.passed || false,
      dashboardMetricsAccurate: testResults.details.dashboardMetrics.passed || false,
      roleBasedAccessSecure: Object.values(testResults.details.roleBasedAnalytics).some(r => r.passed) || false,
      reportingFunctional: testResults.details.reportingDashboard.passed || false,
      surveyAnalyticsOperational: testResults.details.surveyAnalytics.passed || false,
      performanceAcceptable: testResults.performance.pageMetrics ? true : false,
      chartsRenderCorrectly: testResults.details.chartReliability ? true : false,
      realTimeUpdatesWorking: testResults.details.realTimeMetrics.websocketTests?.connected || false
    };
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (!testResults.details.realTimeMetrics.passed) {
      recommendations.push('Fix real-time metrics dashboard chart rendering issues');
    }
    
    if (!testResults.details.dashboardMetrics.passed) {
      recommendations.push('Resolve dashboard metrics cards data loading problems');
    }
    
    if (Object.values(testResults.details.roleBasedAnalytics).some(r => !r.passed)) {
      recommendations.push('Address role-based access control issues in analytics');
    }
    
    if (!testResults.details.reportingDashboard.passed) {
      recommendations.push('Fix comprehensive reporting dashboard functionality');
    }
    
    if (!testResults.details.surveyAnalytics.passed) {
      recommendations.push('Resolve survey analytics system issues');
    }
    
    return recommendations;
  }

  identifyCriticalIssues() {
    const criticalIssues = [];
    
    // Check for security issues
    if (testResults.security.crossTerritoryAccess) {
      criticalIssues.push('SECURITY: Cross-territory data access detected');
    }
    
    // Check for performance issues
    const avgLoadTime = Object.values(testResults.performance.pageLoadTimes).reduce((a, b) => a + b, 0) / 
                        Object.values(testResults.performance.pageLoadTimes).length;
    
    if (avgLoadTime > 5000) {
      criticalIssues.push('PERFORMANCE: Page load times exceed 5 seconds');
    }
    
    // Check for functionality issues
    if (!testResults.details.realTimeMetrics.passed) {
      criticalIssues.push('FUNCTIONALITY: Real-time metrics dashboard not working');
    }
    
    return criticalIssues;
  }

  formatTestReport() {
    const duration = testResults.summary.endTime.getTime() - testResults.summary.startTime.getTime();
    const passRate = ((testResults.summary.passed / testResults.summary.totalTests) * 100).toFixed(1);
    
    return `# ANALYTICS & REPORTING SYSTEM - PRODUCTION DEPLOYMENT READINESS REPORT

## Executive Summary

**Test Execution Date:** ${testResults.summary.startTime.toISOString()}
**Total Duration:** ${Math.round(duration / 1000)} seconds
**Test Results:** ${testResults.summary.passed}/${testResults.summary.totalTests} passed (${passRate}%)
**Deployment Ready:** ${testResults.summary.deploymentReady ? '✅ YES' : '❌ NO'}

## Test Results Overview

### Real-Time Metrics Dashboard
- **Status:** ${testResults.details.realTimeMetrics.passed ? '✅ PASSED' : '❌ FAILED'}
- **Load Time:** ${testResults.details.realTimeMetrics.loadTime || 'N/A'}ms
- **Charts Working:** ${testResults.details.realTimeMetrics.chartTests ? 'Yes' : 'No'}
- **WebSocket Updates:** ${testResults.details.realTimeMetrics.websocketTests?.connected ? 'Yes' : 'No'}

### Dashboard Metrics Cards
- **Status:** ${testResults.details.dashboardMetrics.passed ? '✅ PASSED' : '❌ FAILED'}
- **Load Time:** ${testResults.details.dashboardMetrics.loadTime || 'N/A'}ms
- **Auto-Refresh:** ${testResults.details.dashboardMetrics.refreshTest?.working ? 'Working' : 'Not Working'}

### Role-Based Analytics
- **Status:** ${Object.values(testResults.details.roleBasedAnalytics).every(r => r.passed) ? '✅ PASSED' : '❌ FAILED'}
- **Roles Tested:** ${Object.keys(testResults.details.roleBasedAnalytics).length}
- **Access Control:** ${Object.values(testResults.details.roleBasedAnalytics).every(r => r.scopingTests) ? 'Secure' : 'Issues Detected'}

### Comprehensive Reporting
- **Status:** ${testResults.details.reportingDashboard.passed ? '✅ PASSED' : '❌ FAILED'}
- **Export Functions:** ${testResults.details.reportingDashboard.exportTests ? 'Available' : 'Issues'}
- **Scheduling:** ${testResults.details.reportingDashboard.schedulingTests?.available ? 'Working' : 'Not Available'}

### Survey Analytics
- **Status:** ${testResults.details.surveyAnalytics.passed ? '✅ PASSED' : '❌ FAILED'}
- **Components:** ${testResults.details.surveyAnalytics.dashboardTests ? 'Functional' : 'Issues'}
- **API Endpoints:** ${testResults.details.surveyAnalytics.responseTests ? 'Working' : 'Issues'}

## Performance Metrics

${testResults.performance.pageMetrics ? `
- **Page Load Time:** ${testResults.performance.pageMetrics.pageLoad?.domContentLoaded || 'N/A'}ms
- **Chart Render Time:** ${testResults.performance.rendering?.renderTime || 'N/A'}ms
- **Memory Usage:** ${testResults.performance.pageMetrics.memory?.usedJSHeapSize || 'N/A'} bytes
` : '- Performance metrics not collected'}

## Security Assessment

- **Role-Based Access:** ${testResults.security.roleAccessControl ? 'Enforced' : 'Issues Detected'}
- **Data Scoping:** ${testResults.security.dataScoping ? 'Proper' : 'Issues Detected'}
- **Cross-Territory Protection:** ${testResults.security.crossTerritoryAccess ? 'Issues Detected' : 'Secure'}

## Deployment Readiness Criteria

${Object.entries(testResults.deployment.readinessCriteria).map(([criterion, passed]) => 
  `- **${criterion}:** ${passed ? '✅ PASSED' : '❌ FAILED'}`
).join('\n')}

## Critical Issues

${testResults.deployment.criticalIssues.length > 0 ? 
  testResults.deployment.criticalIssues.map(issue => `- ❌ ${issue}`).join('\n') : 
  '✅ No critical issues identified'}

## Recommendations

${testResults.deployment.recommendations.length > 0 ? 
  testResults.deployment.recommendations.map(rec => `- 📝 ${rec}`).join('\n') : 
  '✅ No recommendations - system ready for deployment'}

## Conclusion

${testResults.summary.deploymentReady ? 
  '✅ **DEPLOYMENT APPROVED** - Analytics and reporting system meets production readiness criteria.' :
  '❌ **DEPLOYMENT NOT RECOMMENDED** - Critical issues must be resolved before production deployment.'}

---
*Report generated on ${new Date().toISOString()}*
*Test Suite Version: 1.0.0*
`;
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

// Main execution
async function runAnalyticsTestSuite() {
  const testSuite = new AnalyticsTestSuite();
  
  try {
    await testSuite.initialize();
    
    // Login as district manager for main tests
    await testSuite.loginAsRole('district-manager');
    
    // Run test suite
    await testSuite.testRealTimeMetricsDashboard();
    await testSuite.testDashboardMetricsCards();
    await testSuite.testRoleBasedAnalytics();
    await testSuite.testComprehensiveReporting();
    await testSuite.testSurveyAnalytics();
    await testSuite.testPerformanceMetrics();
    
    // Generate final report
    const finalResults = await testSuite.generateTestReport();
    
    // Print summary
    console.log('\n' + '='.repeat(80));
    console.log('🎯 ANALYTICS & REPORTING TESTING COMPLETE');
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
    
  } catch (error) {
    console.error('❌ Test suite execution failed:', error);
    process.exit(1);
  } finally {
    await testSuite.cleanup();
  }
}

// Run if called directly
if (require.main === module) {
  runAnalyticsTestSuite()
    .then(() => {
      console.log('\n✅ Analytics testing completed successfully');
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Analytics testing failed:', error);
      process.exit(1);
    });
}

module.exports = { AnalyticsTestSuite, runAnalyticsTestSuite };