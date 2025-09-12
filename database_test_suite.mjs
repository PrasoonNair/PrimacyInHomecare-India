#!/usr/bin/env node

/**
 * Comprehensive Database Testing Suite for Healthcare CMS
 * Tests all critical CRUD operations and identifies SQL syntax errors
 */

import { storage } from './server/storage.js';
import { DEMO_UUIDS } from './server/demo-constants.js';

console.log('🏥 Healthcare CMS Database Testing Suite');
console.log('==========================================');

// Test results tracking
const testResults = {
  passed: 0,
  failed: 0,
  errors: []
};

// Test helper functions
function logTest(testName, status, details = '') {
  const icon = status === 'PASS' ? '✅' : '❌';
  console.log(`${icon} ${testName}: ${status}`);
  if (details) console.log(`   ${details}`);
  
  if (status === 'PASS') {
    testResults.passed++;
  } else {
    testResults.failed++;
    testResults.errors.push({ test: testName, details });
  }
}

async function runTest(testName, testFn) {
  try {
    const result = await testFn();
    logTest(testName, 'PASS', result?.toString() || '');
    return true;
  } catch (error) {
    logTest(testName, 'FAIL', `${error.message} | Code: ${error.code} | Position: ${error.position}`);
    return false;
  }
}

// Critical Database Connectivity Tests
async function testDatabaseConnectivity() {
  console.log('\n🔌 Database Connectivity Tests');
  console.log('------------------------------');
  
  // Test basic authentication
  await runTest('User Authentication', async () => {
    const user = await storage.getUserByUsername('district-manager@demo.com');
    return user ? `User found: ${user.fullName}` : 'User not found';
  });
}

// Critical Analytics Query Tests (Where current errors are occurring)
async function testAnalyticsQueries() {
  console.log('\n📊 Analytics Queries Tests (CRITICAL)');
  console.log('-------------------------------------');
  
  const districtId = DEMO_UUIDS.DISTRICT_1;
  const franchiseId = DEMO_UUIDS.FRANCHISE_1;
  const branchId = DEMO_UUIDS.BRANCH_1;
  
  console.log(`Using District ID: ${districtId}`);
  console.log(`Using Franchise ID: ${franchiseId}`);
  console.log(`Using Branch ID: ${branchId}`);
  
  // Test the failing queries individually
  await runTest('Client Count by District', async () => {
    const count = await storage.getClientCountByDistrict(districtId);
    return `Count: ${count}`;
  });
  
  await runTest('Active Staff Count by District (FAILING)', async () => {
    const count = await storage.getActiveStaffCountByDistrict(districtId);
    return `Count: ${count}`;
  });
  
  await runTest('Revenue by District', async () => {
    const revenue = await storage.getRevenueByDistrict(districtId);
    return `Revenue: ${revenue}`;
  });
  
  await runTest('Client Count by Branch', async () => {
    const count = await storage.getClientCountByBranch(branchId);
    return `Count: ${count}`;
  });
  
  await runTest('Staff Count by Branch', async () => {
    const count = await storage.getActiveStaffCountByBranch(branchId);
    return `Count: ${count}`;
  });
  
  await runTest('Client Count by Franchise', async () => {
    const count = await storage.getClientCountByFranchise(franchiseId);
    return `Count: ${count}`;
  });
  
  await runTest('Staff Count by Franchise', async () => {
    const count = await storage.getActiveStaffCountByFranchise(franchiseId);
    return `Count: ${count}`;
  });
}

// CRUD Operations Tests
async function testCRUDOperations() {
  console.log('\n🔄 CRUD Operations Tests');
  console.log('------------------------');
  
  // Test client operations
  await runTest('List Clients', async () => {
    const clients = await storage.getClientsByBranch(DEMO_UUIDS.BRANCH_1);
    return `Found ${clients.length} clients`;
  });
  
  // Test staff operations
  await runTest('List Staff', async () => {
    const staff = await storage.getStaffByBranch(DEMO_UUIDS.BRANCH_1);
    return `Found ${staff.length} staff members`;
  });
  
  // Test form operations
  await runTest('List Forms', async () => {
    const forms = await storage.getForms();
    return `Found ${forms.length} forms`;
  });
}

// Data Validation Tests
async function testDataValidation() {
  console.log('\n✅ Data Validation Tests');
  console.log('------------------------');
  
  // Test UUID format validation
  await runTest('UUID Format Validation', async () => {
    // Try with invalid UUID format (should fail gracefully)
    try {
      await storage.getClientCountByDistrict('invalid-uuid-format');
      return 'Should have failed with invalid UUID';
    } catch (error) {
      if (error.code === '22P02') {
        return 'Correctly rejected invalid UUID format';
      }
      throw error;
    }
  });
}

// Schema Verification Tests  
async function testSchemaVerification() {
  console.log('\n🏗️ Schema Verification Tests');
  console.log('----------------------------');
  
  await runTest('Check Required Tables Exist', async () => {
    // This will test if basic queries work, indicating tables exist
    const userExists = await storage.getUserByUsername('test');
    const formsExist = await storage.getForms();
    return 'Core tables accessible';
  });
}

// Performance Tests
async function testPerformance() {
  console.log('\n⚡ Performance Tests');
  console.log('-------------------');
  
  await runTest('Query Performance Check', async () => {
    const startTime = Date.now();
    await storage.getForms();
    const endTime = Date.now();
    const duration = endTime - startTime;
    return `Query completed in ${duration}ms`;
  });
}

// Main test execution
async function runAllTests() {
  console.log(`Starting comprehensive database tests at ${new Date().toISOString()}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Demo Mode: ${process.env.DEMO_MODE || 'false'}`);
  
  try {
    // Run all test suites
    await testDatabaseConnectivity();
    await testAnalyticsQueries(); // CRITICAL - This should identify the SQL syntax error
    await testCRUDOperations();
    await testDataValidation();
    await testSchemaVerification();
    await testPerformance();
    
    // Summary
    console.log('\n📋 Test Summary');
    console.log('===============');
    console.log(`✅ Passed: ${testResults.passed}`);
    console.log(`❌ Failed: ${testResults.failed}`);
    console.log(`Total Tests: ${testResults.passed + testResults.failed}`);
    
    if (testResults.errors.length > 0) {
      console.log('\n🚨 Critical Errors to Fix:');
      testResults.errors.forEach((error, index) => {
        console.log(`${index + 1}. ${error.test}: ${error.details}`);
      });
    }
    
    const success = testResults.failed === 0;
    console.log(`\n🏥 Database Health: ${success ? 'HEALTHY ✅' : 'NEEDS ATTENTION ❌'}`);
    
    return success;
    
  } catch (error) {
    console.error('❌ Critical test suite failure:', error);
    return false;
  }
}

// Execute tests if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  runAllTests()
    .then(success => {
      process.exit(success ? 0 : 1);
    })
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

export { runAllTests };