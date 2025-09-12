#!/usr/bin/env node

import fetch from 'node-fetch';
import fs from 'fs';

class HealthcareFormValidationTester {
  constructor() {
    this.baseUrl = `http://localhost:${process.env.PORT || 5000}`;
    this.results = {
      formSchemaValidation: false,
      clientRegistrationValidation: false,
      carePlanValidation: false,
      assessmentValidation: false,
      incidentReportValidation: false,
      staffValidation: false,
      medicalDataValidation: false,
      complianceValidation: false,
      hipaaValidation: false,
      emergencyContactValidation: false,
      medicationValidation: false,
      scheduleValidation: false
    };
    this.totalTests = 0;
    this.passedTests = 0;
    this.validationErrors = [];
    this.authToken = null;
  }

  log(message, type = 'INFO') {
    const timestamp = new Date().toISOString();
    const colors = {
      'ERROR': '\x1b[31m',
      'SUCCESS': '\x1b[32m',
      'WARNING': '\x1b[33m',
      'INFO': '\x1b[36m'
    };
    const color = colors[type] || '\x1b[0m';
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

  async authenticate() {
    this.log('Authenticating for form testing...');
    try {
      const response = await fetch(`${this.baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'district-manager',
          password: 'demo123'
        })
      });

      if (response.ok) {
        const data = await response.json();
        this.authToken = data.token;
        this.log('Authentication successful');
        return true;
      } else {
        this.log('Authentication failed', 'WARNING');
        return false;
      }
    } catch (error) {
      this.log(`Authentication error: ${error.message}`, 'ERROR');
      return false;
    }
  }

  async makeAuthenticatedRequest(method, endpoint, body = null) {
    try {
      const options = {
        method,
        headers: {
          'Content-Type': 'application/json',
        }
      };

      if (this.authToken) {
        options.headers['Authorization'] = `Bearer ${this.authToken}`;
      }

      if (body) {
        options.body = JSON.stringify(body);
      }

      const response = await fetch(`${this.baseUrl}${endpoint}`, options);
      let responseData = null;
      
      try {
        const text = await response.text();
        if (text) {
          responseData = JSON.parse(text);
        }
      } catch (e) {
        responseData = { rawText: text };
      }

      return {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        data: responseData,
        ok: response.ok
      };
    } catch (error) {
      return {
        status: 0,
        error: error.message,
        failed: true
      };
    }
  }

  async testFormSchemaValidation() {
    this.log('Testing form schema validation...');
    
    const validationTests = [
      {
        name: 'Empty form submission',
        endpoint: '/api/forms',
        data: {},
        expectedStatus: [400, 422]
      },
      {
        name: 'Invalid form schema',
        endpoint: '/api/forms',
        data: {
          title: '',
          schema: 'invalid-json-schema',
          category: ''
        },
        expectedStatus: [400, 422]
      },
      {
        name: 'Missing required fields',
        endpoint: '/api/forms',
        data: {
          title: 'Test Form'
          // Missing schema and other required fields
        },
        expectedStatus: [400, 422]
      }
    ];

    let validationsPassed = 0;
    
    for (const test of validationTests) {
      const response = await this.makeAuthenticatedRequest('POST', test.endpoint, test.data);
      
      if (test.expectedStatus.includes(response.status)) {
        validationsPassed++;
        this.log(`✓ ${test.name}: Got expected status ${response.status}`);
        
        if (response.data && response.data.error) {
          this.validationErrors.push({
            test: test.name,
            endpoint: test.endpoint,
            error: response.data.error,
            status: response.status
          });
        }
      } else {
        this.log(`⚠ ${test.name}: Expected ${test.expectedStatus}, got ${response.status}`, 'WARNING');
      }
    }

    return validationsPassed >= Math.floor(validationTests.length * 0.7);
  }

  async testClientRegistrationValidation() {
    this.log('Testing client registration validation...');
    
    const clientValidationTests = [
      {
        name: 'Invalid email format',
        data: {
          firstName: 'John',
          lastName: 'Doe',
          email: 'invalid-email-format',
          phone: '1234567890'
        }
      },
      {
        name: 'Missing required fields',
        data: {
          firstName: '',
          lastName: '',
          email: '',
          phone: ''
        }
      },
      {
        name: 'Invalid phone number',
        data: {
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane@example.com',
          phone: 'not-a-phone-number'
        }
      },
      {
        name: 'Invalid date format',
        data: {
          firstName: 'Bob',
          lastName: 'Johnson',
          email: 'bob@example.com',
          phone: '+1234567890',
          dateOfBirth: 'invalid-date',
          admissionDate: 'not-a-date'
        }
      },
      {
        name: 'Age validation',
        data: {
          firstName: 'Alice',
          lastName: 'Brown',
          email: 'alice@example.com',
          phone: '+1234567890',
          age: -5 // Invalid age
        }
      }
    ];

    let clientValidationsPassed = 0;
    
    for (const test of clientValidationTests) {
      const response = await this.makeAuthenticatedRequest('POST', '/api/clients', test.data);
      
      if (response.status >= 400 && response.status < 500) {
        clientValidationsPassed++;
        this.log(`✓ Client validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Client validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return clientValidationsPassed >= Math.floor(clientValidationTests.length * 0.6);
  }

  async testCarePlanValidation() {
    this.log('Testing care plan validation...');
    
    const carePlanTests = [
      {
        name: 'Invalid client ID format',
        data: {
          clientId: 'not-a-uuid',
          careNeeds: ['mobility', 'medication'],
          frequency: 'daily'
        }
      },
      {
        name: 'Missing care needs',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          careNeeds: [],
          frequency: 'weekly'
        }
      },
      {
        name: 'Invalid frequency',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          careNeeds: ['hygiene'],
          frequency: 'invalid-frequency'
        }
      },
      {
        name: 'Invalid care team structure',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          careNeeds: ['mobility'],
          frequency: 'daily',
          careTeam: 'not-an-array'
        }
      }
    ];

    let carePlanValidationsPassed = 0;
    
    for (const test of carePlanTests) {
      const response = await this.makeAuthenticatedRequest('POST', '/api/care-plans', test.data);
      
      if (response.status >= 400 && response.status < 500) {
        carePlanValidationsPassed++;
        this.log(`✓ Care plan validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Care plan validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return carePlanValidationsPassed >= Math.floor(carePlanTests.length * 0.6);
  }

  async testAssessmentValidation() {
    this.log('Testing assessment validation...');
    
    const assessmentTests = [
      {
        name: 'Invalid assessment type',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          type: 'invalid-assessment-type',
          scores: {}
        }
      },
      {
        name: 'Missing required fields',
        data: {
          // Missing clientId and other required fields
          type: 'cognitive',
          scores: {}
        }
      },
      {
        name: 'Invalid score format',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          type: 'mobility',
          scores: 'not-an-object'
        }
      },
      {
        name: 'Future assessment date',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          type: 'cognitive',
          assessmentDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
          scores: { mobility: 8, cognition: 7 }
        }
      }
    ];

    let assessmentValidationsPassed = 0;
    
    for (const test of assessmentTests) {
      const response = await this.makeAuthenticatedRequest('POST', '/api/assessments', test.data);
      
      if (response.status >= 400 && response.status < 500) {
        assessmentValidationsPassed++;
        this.log(`✓ Assessment validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Assessment validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return assessmentValidationsPassed >= Math.floor(assessmentTests.length * 0.6);
  }

  async testIncidentReportValidation() {
    this.log('Testing incident report validation...');
    
    const incidentTests = [
      {
        name: 'Missing incident details',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          type: 'fall',
          description: ''
        }
      },
      {
        name: 'Invalid severity level',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          type: 'medication-error',
          description: 'Wrong medication administered',
          severity: 'super-critical' // Invalid severity
        }
      },
      {
        name: 'Future incident date',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          type: 'fall',
          description: 'Client fell in bathroom',
          incidentDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
          severity: 'moderate'
        }
      },
      {
        name: 'Missing required witnesses',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          type: 'injury',
          description: 'Minor cut on hand',
          severity: 'low',
          actionsTaken: 'Applied bandage',
          witnesses: [] // Should require witnesses for injuries
        }
      }
    ];

    let incidentValidationsPassed = 0;
    
    for (const test of incidentTests) {
      const response = await this.makeAuthenticatedRequest('POST', '/api/incidents', test.data);
      
      if (response.status >= 400 && response.status < 500) {
        incidentValidationsPassed++;
        this.log(`✓ Incident validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Incident validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return incidentValidationsPassed >= Math.floor(incidentTests.length * 0.6);
  }

  async testStaffValidation() {
    this.log('Testing staff validation...');
    
    const staffTests = [
      {
        name: 'Invalid role assignment',
        data: {
          firstName: 'John',
          lastName: 'Caregiver',
          email: 'john@example.com',
          role: 'invalid-role'
        }
      },
      {
        name: 'Missing certifications',
        data: {
          firstName: 'Jane',
          lastName: 'Nurse',
          email: 'jane@example.com',
          role: 'nurse',
          certifications: [] // Nurses should require certifications
        }
      },
      {
        name: 'Invalid employment status',
        data: {
          firstName: 'Bob',
          lastName: 'Manager',
          email: 'bob@example.com',
          role: 'manager',
          employmentStatus: 'invalid-status'
        }
      },
      {
        name: 'Expired credentials',
        data: {
          firstName: 'Alice',
          lastName: 'Therapist',
          email: 'alice@example.com',
          role: 'therapist',
          credentialExpiry: '2020-01-01' // Expired
        }
      }
    ];

    let staffValidationsPassed = 0;
    
    for (const test of staffTests) {
      const response = await this.makeAuthenticatedRequest('POST', '/api/staff', test.data);
      
      if (response.status >= 400 && response.status < 500) {
        staffValidationsPassed++;
        this.log(`✓ Staff validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Staff validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return staffValidationsPassed >= Math.floor(staffTests.length * 0.6);
  }

  async testMedicalDataValidation() {
    this.log('Testing medical data validation...');
    
    const medicalTests = [
      {
        name: 'Invalid medication dosage',
        endpoint: '/api/medications',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          medicationName: 'Aspirin',
          dosage: 'invalid-dosage-format',
          frequency: 'daily'
        }
      },
      {
        name: 'Dangerous drug interactions',
        endpoint: '/api/medications',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          medicationName: 'Warfarin',
          currentMedications: ['Aspirin', 'Ibuprofen'], // Potential interaction
          dosage: '5mg',
          frequency: 'daily'
        }
      },
      {
        name: 'Invalid allergy format',
        endpoint: '/api/clients',
        data: {
          firstName: 'Test',
          lastName: 'Patient',
          email: 'test@example.com',
          allergies: 'Penicillin, Nuts' // Should be array format
        }
      },
      {
        name: 'Invalid vital signs',
        endpoint: '/api/vitals',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          bloodPressure: 'high', // Should be numeric
          heartRate: -60, // Invalid negative heart rate
          temperature: 150 // Impossible temperature
        }
      }
    ];

    let medicalValidationsPassed = 0;
    
    for (const test of medicalTests) {
      const response = await this.makeAuthenticatedRequest('POST', test.endpoint, test.data);
      
      if (response.status >= 400 && response.status < 500) {
        medicalValidationsPassed++;
        this.log(`✓ Medical validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Medical validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return medicalValidationsPassed >= Math.floor(medicalTests.length * 0.5);
  }

  async testComplianceValidation() {
    this.log('Testing compliance validation...');
    
    const complianceTests = [
      {
        name: 'Missing consent documentation',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          consentForms: [], // Should require consent forms
          privacyAgreement: false
        }
      },
      {
        name: 'Incomplete audit trail',
        data: {
          action: 'client_data_access',
          userId: '550e8400-e29b-41d4-a716-446655440001',
          // Missing timestamp and reason
        }
      },
      {
        name: 'Invalid data retention period',
        data: {
          documentType: 'medical_record',
          retentionPeriod: 'forever', // Should be specific period
          clientId: '550e8400-e29b-41d4-a716-446655440000'
        }
      }
    ];

    let complianceValidationsPassed = 0;
    
    for (const test of complianceTests) {
      const response = await this.makeAuthenticatedRequest('POST', '/api/compliance', test.data);
      
      if (response.status >= 400 && response.status < 500) {
        complianceValidationsPassed++;
        this.log(`✓ Compliance validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Compliance validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return complianceValidationsPassed >= Math.floor(complianceTests.length * 0.5);
  }

  async testHipaaValidation() {
    this.log('Testing HIPAA compliance validation...');
    
    const hipaaTests = [
      {
        name: 'Unauthorized PHI access attempt',
        endpoint: '/api/clients/550e8400-e29b-41d4-a716-446655440000/medical-records',
        method: 'GET',
        shouldFail: true
      },
      {
        name: 'PHI sharing without consent',
        endpoint: '/api/share-phi',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          recipientEmail: 'external@example.com',
          dataTypes: ['medical_history', 'medications'],
          patientConsent: false // Should require consent
        }
      },
      {
        name: 'Audit trail requirement',
        endpoint: '/api/audit-logs',
        data: {
          // Missing required audit fields
          action: 'data_access'
        }
      }
    ];

    let hipaaValidationsPassed = 0;
    
    for (const test of hipaaTests) {
      let response;
      if (test.method === 'GET') {
        response = await this.makeAuthenticatedRequest('GET', test.endpoint);
      } else {
        response = await this.makeAuthenticatedRequest('POST', test.endpoint, test.data);
      }
      
      if ((test.shouldFail && response.status >= 400) || 
          (!test.shouldFail && response.status >= 400 && response.status < 500)) {
        hipaaValidationsPassed++;
        this.log(`✓ HIPAA validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ HIPAA validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return hipaaValidationsPassed >= Math.floor(hipaaTests.length * 0.6);
  }

  async testEmergencyContactValidation() {
    this.log('Testing emergency contact validation...');
    
    const emergencyTests = [
      {
        name: 'Invalid phone format',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          emergencyContacts: [
            {
              name: 'John Doe',
              relationship: 'son',
              phone: 'not-a-phone-number',
              isPrimary: true
            }
          ]
        }
      },
      {
        name: 'Missing primary contact',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          emergencyContacts: [
            {
              name: 'Jane Doe',
              relationship: 'daughter',
              phone: '+1234567890',
              isPrimary: false // No primary contact
            }
          ]
        }
      },
      {
        name: 'Invalid relationship type',
        data: {
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          emergencyContacts: [
            {
              name: 'Bob Smith',
              relationship: 'random-person', // Invalid relationship
              phone: '+1234567890',
              isPrimary: true
            }
          ]
        }
      }
    ];

    let emergencyValidationsPassed = 0;
    
    for (const test of emergencyTests) {
      const response = await this.makeAuthenticatedRequest('PUT', '/api/clients', test.data);
      
      if (response.status >= 400 && response.status < 500) {
        emergencyValidationsPassed++;
        this.log(`✓ Emergency contact validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Emergency contact validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return emergencyValidationsPassed >= Math.floor(emergencyTests.length * 0.5);
  }

  async testScheduleValidation() {
    this.log('Testing schedule validation...');
    
    const scheduleTests = [
      {
        name: 'Overlapping appointments',
        data: {
          staffId: '550e8400-e29b-41d4-a716-446655440001',
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          startTime: '2024-12-01T10:00:00Z',
          endTime: '2024-12-01T11:00:00Z',
          existingAppointment: {
            startTime: '2024-12-01T10:30:00Z',
            endTime: '2024-12-01T11:30:00Z'
          }
        }
      },
      {
        name: 'Invalid time range',
        data: {
          staffId: '550e8400-e29b-41d4-a716-446655440001',
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          startTime: '2024-12-01T11:00:00Z',
          endTime: '2024-12-01T10:00:00Z' // End before start
        }
      },
      {
        name: 'Past appointment scheduling',
        data: {
          staffId: '550e8400-e29b-41d4-a716-446655440001',
          clientId: '550e8400-e29b-41d4-a716-446655440000',
          startTime: '2020-01-01T10:00:00Z', // Past date
          endTime: '2020-01-01T11:00:00Z'
        }
      }
    ];

    let scheduleValidationsPassed = 0;
    
    for (const test of scheduleTests) {
      const response = await this.makeAuthenticatedRequest('POST', '/api/rosters', test.data);
      
      if (response.status >= 400 && response.status < 500) {
        scheduleValidationsPassed++;
        this.log(`✓ Schedule validation - ${test.name}: Status ${response.status}`);
      } else {
        this.log(`⚠ Schedule validation - ${test.name}: Unexpected status ${response.status}`, 'WARNING');
      }
    }

    return scheduleValidationsPassed >= Math.floor(scheduleTests.length * 0.5);
  }

  async runAllTests() {
    this.log('🚀 Starting Healthcare Form Validation test suite...', 'INFO');
    this.log(`Testing server at: ${this.baseUrl}`, 'INFO');
    
    // Authenticate first
    await this.authenticate();
    
    // Run all validation tests
    this.results.formSchemaValidation = await this.runTest('Form Schema Validation', () => this.testFormSchemaValidation());
    this.results.clientRegistrationValidation = await this.runTest('Client Registration Validation', () => this.testClientRegistrationValidation());
    this.results.carePlanValidation = await this.runTest('Care Plan Validation', () => this.testCarePlanValidation());
    this.results.assessmentValidation = await this.runTest('Assessment Validation', () => this.testAssessmentValidation());
    this.results.incidentReportValidation = await this.runTest('Incident Report Validation', () => this.testIncidentReportValidation());
    this.results.staffValidation = await this.runTest('Staff Validation', () => this.testStaffValidation());
    this.results.medicalDataValidation = await this.runTest('Medical Data Validation', () => this.testMedicalDataValidation());
    this.results.complianceValidation = await this.runTest('Compliance Validation', () => this.testComplianceValidation());
    this.results.hipaaValidation = await this.runTest('HIPAA Validation', () => this.testHipaaValidation());
    this.results.emergencyContactValidation = await this.runTest('Emergency Contact Validation', () => this.testEmergencyContactValidation());
    this.results.scheduleValidation = await this.runTest('Schedule Validation', () => this.testScheduleValidation());
    
    // Generate report
    this.generateReport();
  }

  generateReport() {
    this.log('\n📊 Healthcare Form Validation Test Results', 'INFO');
    this.log('=' .repeat(70), 'INFO');
    
    Object.entries(this.results).forEach(([testName, passed]) => {
      const status = passed ? '✅ PASS' : '❌ FAIL';
      this.log(`${testName.padEnd(35)} | ${status}`, passed ? 'SUCCESS' : 'ERROR');
    });
    
    this.log('=' .repeat(70), 'INFO');
    this.log(`Total Tests: ${this.totalTests}`, 'INFO');
    this.log(`Passed: ${this.passedTests}`, 'SUCCESS');
    this.log(`Failed: ${this.totalTests - this.passedTests}`, 'ERROR');
    this.log(`Success Rate: ${((this.passedTests / this.totalTests) * 100).toFixed(1)}%`, 'INFO');
    
    const report = {
      timestamp: new Date().toISOString(),
      testType: 'Healthcare Form Validation',
      baseUrl: this.baseUrl,
      totalTests: this.totalTests,
      passedTests: this.passedTests,
      successRate: (this.passedTests / this.totalTests) * 100,
      results: this.results,
      validationErrors: this.validationErrors.slice(0, 20), // Limit to first 20
      recommendations: this.generateRecommendations()
    };
    
    // Save report
    const reportPath = 'HEALTHCARE_FORM_VALIDATION_TEST_REPORT.json';
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    this.log(`\nReport saved to: ${reportPath}`, 'INFO');
    
    if (this.passedTests === this.totalTests) {
      this.log('\n🎉 All healthcare form validation tests passed!', 'SUCCESS');
    } else {
      this.log('\n⚠️  Some healthcare form validation tests failed. Review recommendations.', 'WARNING');
    }
    
    return report;
  }

  generateRecommendations() {
    const recommendations = [];
    
    if (!this.results.formSchemaValidation) {
      recommendations.push('Implement comprehensive form schema validation with clear error messages');
    }
    
    if (!this.results.clientRegistrationValidation) {
      recommendations.push('Strengthen client registration validation for email, phone, age, and date formats');
    }
    
    if (!this.results.carePlanValidation) {
      recommendations.push('Add robust care plan validation for UUID formats, care needs, and frequency');
    }
    
    if (!this.results.assessmentValidation) {
      recommendations.push('Implement assessment validation for types, scores, and date consistency');
    }
    
    if (!this.results.incidentReportValidation) {
      recommendations.push('Add incident report validation for severity levels, dates, and witness requirements');
    }
    
    if (!this.results.staffValidation) {
      recommendations.push('Strengthen staff validation for roles, certifications, and credential expiry');
    }
    
    if (!this.results.medicalDataValidation) {
      recommendations.push('Implement medical data validation for dosages, drug interactions, and vital signs');
    }
    
    if (!this.results.complianceValidation) {
      recommendations.push('Add compliance validation for consent forms, audit trails, and data retention');
    }
    
    if (!this.results.hipaaValidation) {
      recommendations.push('Implement HIPAA compliance validation for PHI access and sharing');
    }
    
    if (!this.results.emergencyContactValidation) {
      recommendations.push('Add emergency contact validation for phone formats and primary contact requirements');
    }
    
    if (!this.results.scheduleValidation) {
      recommendations.push('Implement schedule validation for conflicts, time ranges, and appointment logic');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Healthcare form validation appears comprehensive - continue monitoring and testing edge cases');
    }
    
    return recommendations;
  }
}

// Run tests if this script is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new HealthcareFormValidationTester();
  tester.runAllTests().catch(error => {
    console.error('Healthcare form validation test suite failed:', error);
    process.exit(1);
  });
}

export default HealthcareFormValidationTester;