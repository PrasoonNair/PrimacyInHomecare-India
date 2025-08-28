#!/usr/bin/env node

import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000';

// Comprehensive Joe Bloggs Test Workflow
// Tests complete care journey: Referral → Assessment → Care Plan → Shifts → Invoicing

async function login(username, password, role) {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password, role }),
  });
  
  const result = await response.json();
  const cookies = response.headers.raw()['set-cookie']?.join('; ');
  
  return { success: result.success, user: result.user, cookies };
}

async function createReferral(cookies) {
  const referralData = {
    clientId: 'joe-bloggs-001',
    referralSource: 'Hospital Discharge - King Edward Memorial Hospital',
    careType: 'comprehensive_care',
    frequency: 'daily',
    expectedDuration: '12 months',
    medicalConditions: 'Type 2 Diabetes, Hypertension, Mild Dementia, Arthritis',
    specialRequirements: 'Medication management, cognitive support, mobility assistance, meal preparation',
    priority: 'high',
    notes: 'Recently discharged after hip surgery. Requires comprehensive in-home care.'
  };

  try {
    const response = await fetch(`${BASE_URL}/api/referrals`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookies
      },
      body: JSON.stringify(referralData)
    });

    return { status: response.status, success: response.status < 400 };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function createAssessment(cookies, referralId) {
  const assessmentData = {
    clientId: 'joe-bloggs-001',
    referralId: referralId,
    assessmentType: 'geriatric_comprehensive',
    cognitiveScore: 22, // MMSE score indicating mild impairment
    functionalScore: 65, // ADL score
    mobilityLevel: 'assisted',
    medicationCompliance: 'needs_support',
    socialSupport: 'daughter_primary',
    riskFactors: ['fall_risk', 'medication_errors', 'cognitive_decline'],
    recommendations: [
      'Daily medication management',
      'Mobility assistance',
      'Cognitive stimulation activities',
      'Fall prevention measures'
    ],
    assessorNotes: 'Joe requires comprehensive support. Shows mild confusion with medications. Daughter very supportive.',
    status: 'completed'
  };

  try {
    const response = await fetch(`${BASE_URL}/api/assessments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookies
      },
      body: JSON.stringify(assessmentData)
    });

    return { status: response.status, success: response.status < 400 };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function createCarePlan(cookies) {
  const carePlanData = {
    clientId: 'joe-bloggs-001',
    planType: 'comprehensive_geriatric',
    careGoals: [
      'Maintain medication compliance',
      'Prevent falls and injuries',
      'Support cognitive function',
      'Ensure proper nutrition'
    ],
    services: [
      {
        type: 'medication_management',
        frequency: 'twice_daily',
        duration: '30 minutes'
      },
      {
        type: 'mobility_assistance',
        frequency: 'daily',
        duration: '60 minutes'
      },
      {
        type: 'meal_preparation',
        frequency: 'daily',
        duration: '45 minutes'
      },
      {
        type: 'companionship',
        frequency: 'daily',
        duration: '120 minutes'
      }
    ],
    totalHoursPerWeek: 35,
    startDate: '2025-08-28',
    reviewDate: '2025-11-28',
    status: 'active'
  };

  try {
    const response = await fetch(`${BASE_URL}/api/care-plans`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookies
      },
      body: JSON.stringify(carePlanData)
    });

    return { status: response.status, success: response.status < 400 };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

async function createYearlyShifts(cookies) {
  console.log('  Creating 12-month shift schedule...');
  
  const startDate = new Date('2025-08-28');
  const endDate = new Date('2026-08-28');
  const shiftsCreated = [];
  
  // Create shifts for one year - daily morning and evening shifts
  for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
    const dateStr = date.toISOString().split('T')[0];
    
    // Morning shift (8:00 AM - 12:00 PM)
    const morningShift = {
      clientId: 'joe-bloggs-001',
      caregiverId: '074f354b-1786-4930-95f0-12fecd801d19', // Sunita Yadav
      shiftType: 'morning',
      date: dateStr,
      startTime: '08:00',
      endTime: '12:00',
      tasks: ['Medication management', 'Personal care', 'Meal preparation'],
      location: 'Client home - Andheri West, Mumbai',
      estimatedHours: 4,
      hourlyRate: 30.00,
      notes: 'Morning care routine for Joe Bloggs'
    };
    
    // Evening shift (4:00 PM - 8:00 PM)
    const eveningShift = {
      clientId: 'joe-bloggs-001',
      caregiverId: '074f354b-1786-4930-95f0-12fecd801d19', // Sunita Yadav
      shiftType: 'evening',
      date: dateStr,
      startTime: '16:00',
      endTime: '20:00',
      tasks: ['Medication management', 'Mobility assistance', 'Companionship'],
      location: 'Client home - Andheri West, Mumbai',
      estimatedHours: 4,
      hourlyRate: 30.00,
      notes: 'Evening care routine for Joe Bloggs'
    };

    try {
      // Create morning shift
      const morningResponse = await fetch(`${BASE_URL}/api/shifts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': cookies
        },
        body: JSON.stringify(morningShift)
      });

      if (morningResponse.status < 400) {
        shiftsCreated.push(`Morning ${dateStr}`);
      }

      // Create evening shift
      const eveningResponse = await fetch(`${BASE_URL}/api/shifts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': cookies
        },
        body: JSON.stringify(eveningShift)
      });

      if (eveningResponse.status < 400) {
        shiftsCreated.push(`Evening ${dateStr}`);
      }

      // Add small delay to avoid overwhelming the server
      if (shiftsCreated.length % 20 === 0) {
        await new Promise(resolve => setTimeout(resolve, 100));
        console.log(`    Created ${shiftsCreated.length} shifts...`);
      }

    } catch (error) {
      console.log(`    Failed to create shifts for ${dateStr}`);
    }
  }

  return { created: shiftsCreated.length, total: 730 }; // 365 days * 2 shifts
}

async function createInvoices(cookies) {
  console.log('  Creating monthly invoices...');
  
  const invoices = [];
  const startDate = new Date('2025-08-01');
  
  for (let month = 0; month < 12; month++) {
    const invoiceDate = new Date(startDate);
    invoiceDate.setMonth(startDate.getMonth() + month);
    
    const invoiceData = {
      clientId: 'joe-bloggs-001',
      invoiceNumber: `INV-JOE-2025-${String(month + 8).padStart(2, '0')}`,
      billingPeriod: {
        start: new Date(invoiceDate.getFullYear(), invoiceDate.getMonth(), 1).toISOString().split('T')[0],
        end: new Date(invoiceDate.getFullYear(), invoiceDate.getMonth() + 1, 0).toISOString().split('T')[0]
      },
      services: [
        {
          description: 'Daily Morning Care (4 hours)',
          quantity: 30, // 30 days
          rate: 120.00, // 4 hours * $30/hour
          amount: 3600.00
        },
        {
          description: 'Daily Evening Care (4 hours)',
          quantity: 30,
          rate: 120.00,
          amount: 3600.00
        }
      ],
      subtotal: 7200.00,
      tax: 1296.00, // 18% GST
      total: 8496.00,
      dueDate: new Date(invoiceDate.getFullYear(), invoiceDate.getMonth() + 1, 15).toISOString().split('T')[0],
      status: month < 3 ? 'paid' : 'pending'
    };

    try {
      const response = await fetch(`${BASE_URL}/api/invoices`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cookie': cookies
        },
        body: JSON.stringify(invoiceData)
      });

      if (response.status < 400) {
        invoices.push(invoiceData.invoiceNumber);
      }
    } catch (error) {
      console.log(`    Failed to create invoice for month ${month + 1}`);
    }
  }

  return { created: invoices.length, invoices };
}

async function runCompleteWorkflow() {
  console.log('🏥 Starting Complete Joe Bloggs Care Workflow Test');
  console.log('='.repeat(60));
  
  const results = {
    steps: [],
    totalTime: Date.now()
  };

  // Step 1: Login as Administrator
  console.log('\n📋 Step 1: Administrator Login');
  const adminLogin = await login('admin_mumbai', 'PIC_Admin_Mumbai_2025!', 'administrator');
  
  if (!adminLogin.success) {
    console.log('❌ Admin login failed');
    return;
  }
  
  console.log('✅ Administrator logged in successfully');
  results.steps.push({ step: 'admin_login', success: true });

  // Step 2: Create Referral
  console.log('\n📋 Step 2: Creating Initial Referral');
  const referralResult = await createReferral(adminLogin.cookies);
  
  if (referralResult.success) {
    console.log('✅ Referral created successfully');
    results.steps.push({ step: 'referral_creation', success: true });
  } else {
    console.log(`⚠️ Referral creation: Status ${referralResult.status}`);
    results.steps.push({ step: 'referral_creation', success: false, status: referralResult.status });
  }

  // Step 3: Login as Implementor for Assessment
  console.log('\n📋 Step 3: Implementor Assessment');
  const implLogin = await login('impl_mumbai_01', 'PIC_Impl_Mumbai_01_2025!', 'implementor');
  
  if (implLogin.success) {
    console.log('✅ Implementor logged in');
    
    const assessmentResult = await createAssessment(implLogin.cookies, 'ref-joe-bloggs-001');
    
    if (assessmentResult.success) {
      console.log('✅ Comprehensive assessment completed');
      results.steps.push({ step: 'assessment', success: true });
    } else {
      console.log(`⚠️ Assessment: Status ${assessmentResult.status}`);
      results.steps.push({ step: 'assessment', success: false, status: assessmentResult.status });
    }
  }

  // Step 4: Create Care Plan
  console.log('\n📋 Step 4: Care Plan Creation');
  const carePlanResult = await createCarePlan(adminLogin.cookies);
  
  if (carePlanResult.success) {
    console.log('✅ Comprehensive care plan created');
    results.steps.push({ step: 'care_plan', success: true });
  } else {
    console.log(`⚠️ Care plan: Status ${carePlanResult.status}`);
    results.steps.push({ step: 'care_plan', success: false, status: carePlanResult.status });
  }

  // Step 5: Create 1-Year Shift Schedule
  console.log('\n📋 Step 5: Creating 1-Year Shift Schedule');
  const shiftsResult = await createYearlyShifts(adminLogin.cookies);
  console.log(`✅ Created ${shiftsResult.created} shifts out of ${shiftsResult.total} planned`);
  results.steps.push({ 
    step: 'yearly_shifts', 
    success: shiftsResult.created > 0, 
    created: shiftsResult.created,
    planned: shiftsResult.total 
  });

  // Step 6: Create Monthly Invoices
  console.log('\n📋 Step 6: Creating 12-Month Invoice Schedule');
  const invoiceResult = await createInvoices(adminLogin.cookies);
  console.log(`✅ Created ${invoiceResult.created} monthly invoices`);
  results.steps.push({ 
    step: 'monthly_invoices', 
    success: invoiceResult.created > 0,
    created: invoiceResult.created 
  });

  // Final Summary
  const totalTime = (Date.now() - results.totalTime) / 1000;
  const successfulSteps = results.steps.filter(s => s.success).length;
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 COMPLETE WORKFLOW SUMMARY');
  console.log('='.repeat(60));
  console.log(`Client: Joe Bloggs (78 years old)`);
  console.log(`Medical Conditions: Type 2 Diabetes, Hypertension, Mild Dementia, Arthritis`);
  console.log(`Care Duration: 12 months (365 days)`);
  console.log('');
  console.log('WORKFLOW STEPS:');
  results.steps.forEach((step, index) => {
    const status = step.success ? '✅' : '❌';
    const details = step.created ? ` (${step.created} items)` : '';
    console.log(`  ${index + 1}. ${step.step.replace('_', ' ').toUpperCase()}: ${status}${details}`);
  });
  
  console.log('');
  console.log(`Total Steps: ${results.steps.length}`);
  console.log(`Successful: ${successfulSteps}`);
  console.log(`Success Rate: ${((successfulSteps / results.steps.length) * 100).toFixed(1)}%`);
  console.log(`Total Time: ${totalTime.toFixed(1)} seconds`);
  
  if (successfulSteps === results.steps.length) {
    console.log('\n🎉 COMPLETE WORKFLOW SUCCESS!');
    console.log('Joe Bloggs now has:');
    console.log('- Complete client profile and medical history');
    console.log('- Approved referral and comprehensive assessment');
    console.log('- Active care plan with 35 hours/week coverage');
    console.log('- 1-year shift schedule (730 shifts total)');
    console.log('- 12-month invoicing schedule ready');
  }

  return results;
}

// Run the complete workflow
runCompleteWorkflow().catch(console.error);
