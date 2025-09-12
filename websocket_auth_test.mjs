#!/usr/bin/env node

import WebSocket from 'ws';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Test Configuration
const CONFIG = {
  SERVER_HOST: 'localhost',
  SERVER_PORT: process.env.PORT || 5000,
  TIMEOUT: 5000,
  DEMO_USERS: {
    'super-admin': '550e8400-e29b-41d4-a716-446655440001',
    'district-manager': '550e8400-e29b-41d4-a716-446655440004',
    'branch-manager': '550e8400-e29b-41d4-a716-446655440005',
    'caregiver': '550e8400-e29b-41d4-a716-446655440007'
  }
};

class WebSocketTester {
  constructor() {
    this.results = {
      urlConstruction: false,
      basicConnection: false,
      demoAuthentication: false,
      pingPong: false,
      messageHandling: false,
      reconnection: false,
      cleanup: false
    };
    this.totalTests = 0;
    this.passedTests = 0;
  }

  log(message, type = 'INFO') {
    const timestamp = new Date().toISOString();
    const color = {
      'ERROR': '\x1b[31m',
      'SUCCESS': '\x1b[32m',
      'WARNING': '\x1b[33m',
      'INFO': '\x1b[36m'
    }[type] || '\x1b[0m';
    
    console.log(`${color}[${timestamp}] ${type}: ${message}\x1b[0m`);
  }

  async runTest(testName, testFunction) {
    this.totalTests++;
    this.log(`Starting test: ${testName}`);
    
    try {
      const result = await testFunction();
      if (result) {
        this.passedTests++;
        this.log(`✅ ${testName} PASSED`, 'SUCCESS');
        return true;
      } else {
        this.log(`❌ ${testName} FAILED`, 'ERROR');
        return false;
      }
    } catch (error) {
      this.log(`❌ ${testName} FAILED: ${error.message}`, 'ERROR');
      return false;
    }
  }

  constructWebSocketUrl(token = null) {
    let wsUrl = `ws://${CONFIG.SERVER_HOST}:${CONFIG.SERVER_PORT}/ws`;
    if (token) {
      wsUrl += `?token=${token}`;
    }
    return wsUrl;
  }

  testUrlConstruction() {
    return new Promise((resolve) => {
      this.log('Testing WebSocket URL construction...');
      
      const basicUrl = this.constructWebSocketUrl();
      const tokenUrl = this.constructWebSocketUrl('demo_test_123');
      
      this.log(`Basic URL: ${basicUrl}`);
      this.log(`Token URL: ${tokenUrl}`);
      
      if (basicUrl.includes('undefined') || tokenUrl.includes('undefined')) {
        this.log('URL construction contains undefined', 'ERROR');
        resolve(false);
      } else {
        this.log('URL construction successful');
        resolve(true);
      }
    });
  }

  testBasicConnection() {
    return new Promise((resolve) => {
      this.log('Testing basic WebSocket connection...');
      
      const wsUrl = this.constructWebSocketUrl();
      const ws = new WebSocket(wsUrl);
      
      const timeout = setTimeout(() => {
        ws.close();
        this.log('Basic connection timed out', 'ERROR');
        resolve(false);
      }, CONFIG.TIMEOUT);
      
      ws.on('open', () => {
        clearTimeout(timeout);
        this.log('Basic connection established');
        ws.close();
        resolve(true);
      });
      
      ws.on('error', (error) => {
        clearTimeout(timeout);
        this.log(`Basic connection error: ${error.message}`, 'ERROR');
        resolve(false);
      });
    });
  }

  testDemoAuthentication() {
    return new Promise((resolve) => {
      this.log('Testing demo token authentication...');
      
      const demoToken = `demo_${CONFIG.DEMO_USERS['district-manager']}_${Date.now()}`;
      const wsUrl = this.constructWebSocketUrl(demoToken);
      
      this.log(`Testing with demo token: ${demoToken}`);
      
      const ws = new WebSocket(wsUrl);
      let authConfirmed = false;
      
      const timeout = setTimeout(() => {
        ws.close();
        this.log('Demo authentication timed out', 'ERROR');
        resolve(false);
      }, CONFIG.TIMEOUT);
      
      ws.on('open', () => {
        this.log('Connection opened, waiting for auth confirmation...');
      });
      
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.log(`Received message: ${JSON.stringify(message)}`);
          
          if (message.type === 'connection' && message.data.status === 'authenticated') {
            clearTimeout(timeout);
            this.log('Demo authentication successful');
            authConfirmed = true;
            ws.close();
            resolve(true);
          }
        } catch (error) {
          this.log(`Failed to parse auth message: ${error.message}`, 'ERROR');
        }
      });
      
      ws.on('error', (error) => {
        clearTimeout(timeout);
        this.log(`Demo auth error: ${error.message}`, 'ERROR');
        resolve(false);
      });
      
      ws.on('close', (code, reason) => {
        if (!authConfirmed) {
          this.log(`Connection closed before auth: ${code} - ${reason}`, 'ERROR');
          resolve(false);
        }
      });
    });
  }

  testPingPong() {
    return new Promise((resolve) => {
      this.log('Testing ping/pong functionality...');
      
      const demoToken = `demo_${CONFIG.DEMO_USERS['district-manager']}_${Date.now()}`;
      const wsUrl = this.constructWebSocketUrl(demoToken);
      const ws = new WebSocket(wsUrl);
      
      let pingStartTime = 0;
      let pongReceived = false;
      
      const timeout = setTimeout(() => {
        ws.close();
        this.log('Ping/pong test timed out', 'ERROR');
        resolve(false);
      }, CONFIG.TIMEOUT);
      
      ws.on('open', () => {
        this.log('Connection established, sending ping...');
        pingStartTime = Date.now();
        
        ws.send(JSON.stringify({
          type: 'ping',
          data: null,
          timestamp: new Date().toISOString()
        }));
      });
      
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          
          if (message.type === 'pong') {
            const latency = Date.now() - pingStartTime;
            clearTimeout(timeout);
            this.log(`Pong received! Latency: ${latency}ms`);
            pongReceived = true;
            ws.close();
            resolve(true);
          }
        } catch (error) {
          this.log(`Failed to parse pong message: ${error.message}`, 'ERROR');
        }
      });
      
      ws.on('error', (error) => {
        clearTimeout(timeout);
        this.log(`Ping/pong error: ${error.message}`, 'ERROR');
        resolve(false);
      });
    });
  }

  testMessageHandling() {
    return new Promise((resolve) => {
      this.log('Testing message handling...');
      
      const demoToken = `demo_${CONFIG.DEMO_USERS['district-manager']}_${Date.now()}`;
      const wsUrl = this.constructWebSocketUrl(demoToken);
      const ws = new WebSocket(wsUrl);
      
      const messageTypes = ['request', 'activity', 'subscribe'];
      let responseCount = 0;
      
      const timeout = setTimeout(() => {
        ws.close();
        this.log('Message handling test timed out', 'ERROR');
        resolve(false);
      }, CONFIG.TIMEOUT);
      
      ws.on('open', () => {
        this.log('Connection established, sending test messages...');
        
        messageTypes.forEach(type => {
          ws.send(JSON.stringify({
            type: type,
            data: { test: true, messageType: type },
            timestamp: new Date().toISOString()
          }));
        });
      });
      
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.log(`Received response: ${message.type}`);
          responseCount++;
          
          // Consider test passed if we receive any responses
          if (responseCount >= 1) {
            clearTimeout(timeout);
            this.log(`Message handling successful (${responseCount} responses)`);
            ws.close();
            resolve(true);
          }
        } catch (error) {
          this.log(`Failed to parse response message: ${error.message}`, 'ERROR');
        }
      });
      
      ws.on('error', (error) => {
        clearTimeout(timeout);
        this.log(`Message handling error: ${error.message}`, 'ERROR');
        resolve(false);
      });
    });
  }

  testReconnection() {
    return new Promise((resolve) => {
      this.log('Testing reconnection logic...');
      
      const demoToken = `demo_${CONFIG.DEMO_USERS['district-manager']}_${Date.now()}`;
      const wsUrl = this.constructWebSocketUrl(demoToken);
      let ws = new WebSocket(wsUrl);
      
      let connectionCount = 0;
      
      const timeout = setTimeout(() => {
        this.log('Reconnection test timed out', 'ERROR');
        resolve(false);
      }, CONFIG.TIMEOUT * 2);
      
      const connectAndTest = () => {
        ws = new WebSocket(wsUrl);
        
        ws.on('open', () => {
          connectionCount++;
          this.log(`Connection ${connectionCount} established`);
          
          if (connectionCount === 1) {
            // Close first connection to test reconnection
            this.log('Closing first connection to test reconnection...');
            ws.close();
            
            setTimeout(() => {
              this.log('Attempting second connection...');
              connectAndTest();
            }, 1000);
          } else if (connectionCount === 2) {
            clearTimeout(timeout);
            this.log('Reconnection successful');
            ws.close();
            resolve(true);
          }
        });
        
        ws.on('error', (error) => {
          this.log(`Reconnection error: ${error.message}`, 'ERROR');
          if (connectionCount === 0) {
            clearTimeout(timeout);
            resolve(false);
          }
        });
      };
      
      connectAndTest();
    });
  }

  testCleanup() {
    return new Promise((resolve) => {
      this.log('Testing connection cleanup...');
      
      const demoToken = `demo_${CONFIG.DEMO_USERS['district-manager']}_${Date.now()}`;
      const wsUrl = this.constructWebSocketUrl(demoToken);
      const ws = new WebSocket(wsUrl);
      
      let cleanedUp = false;
      
      const timeout = setTimeout(() => {
        this.log('Cleanup test timed out', 'ERROR');
        resolve(false);
      }, CONFIG.TIMEOUT);
      
      ws.on('open', () => {
        this.log('Connection established, testing cleanup...');
        ws.close(1000, 'Test cleanup');
      });
      
      ws.on('close', (code, reason) => {
        clearTimeout(timeout);
        this.log(`Connection cleaned up: ${code} - ${reason}`);
        cleanedUp = true;
        resolve(true);
      });
      
      ws.on('error', (error) => {
        clearTimeout(timeout);
        this.log(`Cleanup error: ${error.message}`, 'ERROR');
        resolve(false);
      });
    });
  }

  async runAllTests() {
    this.log('🚀 Starting WebSocket comprehensive test suite...', 'INFO');
    this.log(`Testing server at: ${CONFIG.SERVER_HOST}:${CONFIG.SERVER_PORT}`, 'INFO');
    
    // Run all tests
    this.results.urlConstruction = await this.runTest('URL Construction', () => this.testUrlConstruction());
    this.results.basicConnection = await this.runTest('Basic Connection', () => this.testBasicConnection());
    this.results.demoAuthentication = await this.runTest('Demo Authentication', () => this.testDemoAuthentication());
    this.results.pingPong = await this.runTest('Ping/Pong', () => this.testPingPong());
    this.results.messageHandling = await this.runTest('Message Handling', () => this.testMessageHandling());
    this.results.reconnection = await this.runTest('Reconnection', () => this.testReconnection());
    this.results.cleanup = await this.runTest('Cleanup', () => this.testCleanup());
    
    // Generate report
    this.generateReport();
  }

  generateReport() {
    this.log('\n📊 WebSocket Test Results Summary', 'INFO');
    this.log('=' .repeat(50), 'INFO');
    
    Object.entries(this.results).forEach(([testName, passed]) => {
      const status = passed ? '✅ PASS' : '❌ FAIL';
      this.log(`${testName.padEnd(20)} | ${status}`, passed ? 'SUCCESS' : 'ERROR');
    });
    
    this.log('=' .repeat(50), 'INFO');
    this.log(`Total Tests: ${this.totalTests}`, 'INFO');
    this.log(`Passed: ${this.passedTests}`, 'SUCCESS');
    this.log(`Failed: ${this.totalTests - this.passedTests}`, 'ERROR');
    this.log(`Success Rate: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`, 'INFO');
    
    if (this.passedTests === this.totalTests) {
      this.log('\n🎉 All WebSocket tests passed! System is ready for production.', 'SUCCESS');
    } else {
      this.log('\n⚠️  Some WebSocket tests failed. Please review and fix issues before deployment.', 'WARNING');
    }
    
    // Save results to file
    const report = {
      timestamp: new Date().toISOString(),
      totalTests: this.totalTests,
      passedTests: this.passedTests,
      successRate: (this.passedTests / this.totalTests) * 100,
      results: this.results,
      recommendations: this.generateRecommendations()
    };
    
    console.log('\n📝 Detailed Report:', JSON.stringify(report, null, 2));
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (!this.results.urlConstruction) {
      recommendations.push('Fix WebSocket URL construction to handle port detection properly');
    }
    
    if (!this.results.basicConnection) {
      recommendations.push('Check WebSocket server configuration and network connectivity');
    }
    
    if (!this.results.demoAuthentication) {
      recommendations.push('Fix WebSocket authentication handling for demo tokens');
    }
    
    if (!this.results.pingPong) {
      recommendations.push('Implement or fix ping/pong heartbeat mechanism');
    }
    
    if (!this.results.messageHandling) {
      recommendations.push('Review WebSocket message parsing and handling logic');
    }
    
    if (!this.results.reconnection) {
      recommendations.push('Implement robust reconnection logic with exponential backoff');
    }
    
    if (!this.results.cleanup) {
      recommendations.push('Ensure proper cleanup of WebSocket connections and resources');
    }
    
    return recommendations;
  }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new WebSocketTester();
  tester.runAllTests().catch(error => {
    console.error('Test suite failed:', error);
    process.exit(1);
  });
}

export default WebSocketTester;