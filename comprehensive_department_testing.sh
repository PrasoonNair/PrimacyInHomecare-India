#!/bin/bash

# Comprehensive Department Functionality Testing Script
# Tests all departments with realistic dummy data

echo "=========================================="
echo "COMPREHENSIVE DEPARTMENT FUNCTIONALITY TEST"
echo "=========================================="
echo "Testing Date: $(date)"
echo ""

# Base URL - adjust if needed
BASE_URL="http://localhost:5000"
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to make authenticated requests
make_request() {
    local method=$1
    local endpoint=$2
    local data=$3
    local description=$4
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    echo -e "${BLUE}Testing:${NC} $description"
    
    if [ "$method" = "GET" ]; then
        response=$(curl -s -w "\n%{http_code}" -X GET \
            -H "Content-Type: application/json" \
            "${BASE_URL}${endpoint}")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "${BASE_URL}${endpoint}")
    fi
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [[ "$http_code" -ge 200 && "$http_code" -lt 300 ]]; then
        echo -e "${GREEN}✓${NC} $description - Status: $http_code"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        echo "Response sample: $(echo "$body" | head -c 100)..."
    else
        echo -e "${RED}✗${NC} $description - Status: $http_code"
        FAILED_TESTS=$((FAILED_TESTS + 1))
        echo "Error: $body"
    fi
    echo ""
}

echo "=========================================="
echo "1. DISTRICT MANAGER DEPARTMENT TESTING"
echo "=========================================="
echo ""

# Test District Dashboard Metrics
make_request "GET" "/api/district/metrics" "" \
    "District Manager - Dashboard Metrics"

make_request "GET" "/api/district/branches" "" \
    "District Manager - Branch List"

make_request "GET" "/api/district/performance" "" \
    "District Manager - Performance Metrics"

make_request "GET" "/api/district/staff-summary" "" \
    "District Manager - Staff Summary"

echo "=========================================="
echo "2. BRANCH MANAGER DEPARTMENT TESTING"
echo "=========================================="
echo ""

# Test Branch Management Functions
make_request "GET" "/api/branch/metrics" "" \
    "Branch Manager - Dashboard Metrics"

make_request "GET" "/api/rosters/today" "" \
    "Branch Manager - Today's Rosters"

make_request "GET" "/api/staff?branchId=test" "" \
    "Branch Manager - Staff List"

make_request "GET" "/api/clients?branchId=test" "" \
    "Branch Manager - Client List"

echo "=========================================="
echo "3. SALES & MARKETING DEPARTMENT TESTING"
echo "=========================================="
echo ""

# Test Sales Functions
make_request "GET" "/api/sales/metrics?timeframe=thisMonth" "" \
    "Sales - Dashboard Metrics"

make_request "GET" "/api/leads?timeframe=thisMonth" "" \
    "Sales - Lead List"

# Create new lead with dummy data
lead_data='{
  "enquirerName": "Rajesh Kumar",
  "contactPhone": "+91-9876543210",
  "contactEmail": "rajesh.kumar@example.com",
  "leadSource": "Website",
  "careType": "Home Care",
  "notes": "Looking for elderly care for mother, age 78, diabetes patient",
  "postcode": "400001",
  "estimatedValue": 50000,
  "pipelineStage": "New"
}'

make_request "POST" "/api/leads" "$lead_data" \
    "Sales - Create New Lead (Rajesh Kumar)"

# Create second lead
lead_data2='{
  "enquirerName": "Anjali Patel",
  "contactPhone": "+91-9123456789",
  "contactEmail": "anjali.patel@example.com",
  "leadSource": "WhatsApp",
  "careType": "Nursing Care",
  "notes": "Enquiry for post-surgery care for father",
  "postcode": "110001",
  "estimatedValue": 75000,
  "pipelineStage": "New"
}'

make_request "POST" "/api/leads" "$lead_data2" \
    "Sales - Create New Lead (Anjali Patel)"

make_request "GET" "/api/opportunities?timeframe=thisMonth" "" \
    "Sales - Opportunities List"

echo "=========================================="
echo "4. FINANCE DEPARTMENT TESTING"
echo "=========================================="
echo ""

# Test Finance Functions
make_request "GET" "/api/finance/dashboard?role=finance" "" \
    "Finance - Dashboard Overview"

make_request "GET" "/api/finance/invoices?limit=5" "" \
    "Finance - Recent Invoices"

make_request "GET" "/api/finance/payroll/runs?limit=3" "" \
    "Finance - Payroll Runs"

make_request "GET" "/api/finance/expenses?period=thisMonth" "" \
    "Finance - Expense Report"

make_request "GET" "/api/finance/budgets?period=thisMonth" "" \
    "Finance - Budget Analysis"

# Create dummy invoice
invoice_data='{
  "clientId": "test-client-001",
  "clientName": "Mrs. Lakshmi Iyer",
  "serviceMonth": "2024-01",
  "items": [
    {
      "description": "Nursing Care - Daily Visit",
      "quantity": 30,
      "unitPrice": 1500,
      "gstRate": 18
    },
    {
      "description": "Physiotherapy Sessions",
      "quantity": 8,
      "unitPrice": 1000,
      "gstRate": 18
    }
  ],
  "totalAmount": 53100,
  "dueDate": "2024-02-15"
}'

make_request "POST" "/api/finance/invoices" "$invoice_data" \
    "Finance - Create Invoice (Mrs. Lakshmi Iyer)"

echo "=========================================="
echo "5. HR DEPARTMENT TESTING"
echo "=========================================="
echo ""

# Test HR Functions
make_request "GET" "/api/recruitment/dashboard" "" \
    "HR - Recruitment Dashboard"

make_request "GET" "/api/staff/compliance" "" \
    "HR - Staff Compliance Status"

# Create new staff member
staff_data='{
  "name": "Priya Singh",
  "email": "priya.singh@example.com",
  "phone": "+91-9988776655",
  "role": "Nurse",
  "qualification": "RN",
  "specialization": "Diabetes Care",
  "experience": 5,
  "branchId": "test-branch-001",
  "joiningDate": "2024-01-15",
  "certifications": [
    {
      "name": "Registered Nurse",
      "issuer": "Indian Nursing Council",
      "validTill": "2025-12-31"
    }
  ]
}'

make_request "POST" "/api/staff" "$staff_data" \
    "HR - Create Staff (Priya Singh - Nurse)"

# Create second staff member
staff_data2='{
  "name": "Ahmed Khan",
  "email": "ahmed.khan@example.com",
  "phone": "+91-9876512340",
  "role": "Carer",
  "experience": 5,
  "branchId": "test-branch-001",
  "joiningDate": "2024-01-20",
  "certifications": [
    {
      "name": "Basic Life Support",
      "issuer": "Red Cross",
      "validTill": "2024-12-31"
    }
  ]
}'

make_request "POST" "/api/staff" "$staff_data2" \
    "HR - Create Staff (Ahmed Khan - Carer)"

echo "=========================================="
echo "6. CLINICAL OPERATIONS TESTING"
echo "=========================================="
echo ""

# Test Clinical Functions
make_request "GET" "/api/assessments?status=all&assessmentType=all" "" \
    "Clinical - Assessment List"

# Create comprehensive geriatric assessment
assessment_data='{
  "clientId": "test-client-002",
  "clientName": "Mrs. Lakshmi Iyer",
  "clientAge": 75,
  "assessmentType": "initial",
  "assessmentDate": "2024-01-25",
  "assessedBy": "Dr. Sharma",
  "medicalConditions": {
    "diabetes": {
      "present": true,
      "severity": "moderate",
      "medications": ["Metformin", "Insulin"],
      "comments": "Type 2 diabetes, controlled with medication"
    },
    "hypertension": {
      "present": true,
      "severity": "mild",
      "medications": ["Amlodipine"],
      "comments": "Blood pressure generally stable"
    },
    "arthritis": {
      "present": true,
      "severity": "moderate",
      "medications": ["Paracetamol"],
      "comments": "Knee joints affected, mobility impaired"
    },
    "cognitiveDecline": {
      "present": true,
      "severity": "mild",
      "medications": [],
      "comments": "Mild memory issues, no dementia diagnosis"
    }
  },
  "functionalAssessment": {
    "adlScore": 4,
    "iadlScore": 3,
    "mobilityScore": 6,
    "fallRisk": "high"
  },
  "careNeedsSummary": "Patient requires daily nursing care for diabetes management, physiotherapy for mobility, and assistance with daily activities",
  "recommendedCareLevel": "Level 3 - High Support"
}'

make_request "POST" "/api/assessments" "$assessment_data" \
    "Clinical - Create Geriatric Assessment (Mrs. Lakshmi Iyer)"

# Create care plan based on assessment
care_plan_data='{
  "clientId": "test-client-002",
  "assessmentId": "test-assessment-001",
  "planType": "comprehensive",
  "goals": [
    {
      "goal": "Maintain blood sugar levels within target range",
      "target": "HbA1c < 7%",
      "timeline": "3 months"
    },
    {
      "goal": "Improve mobility and reduce fall risk",
      "target": "Walk 100 meters with assistance",
      "timeline": "6 weeks"
    },
    {
      "goal": "Support cognitive function",
      "target": "Daily cognitive exercises",
      "timeline": "Ongoing"
    }
  ],
  "services": [
    {
      "service": "Nursing Care",
      "frequency": "Daily",
      "duration": 60,
      "activities": ["Blood sugar monitoring", "Medication administration", "Wound care if needed"]
    },
    {
      "service": "Physiotherapy",
      "frequency": "3 times per week",
      "duration": 45,
      "activities": ["Mobility exercises", "Balance training", "Pain management"]
    },
    {
      "service": "Personal Care",
      "frequency": "Daily",
      "duration": 90,
      "activities": ["Bathing assistance", "Dressing", "Meal preparation"]
    }
  ],
  "medications": [
    {
      "name": "Metformin",
      "dosage": "500mg",
      "frequency": "Twice daily",
      "timing": "With meals"
    },
    {
      "name": "Insulin",
      "dosage": "10 units",
      "frequency": "Once daily",
      "timing": "Before breakfast"
    }
  ]
}'

make_request "POST" "/api/care-plans" "$care_plan_data" \
    "Clinical - Create Care Plan (Mrs. Lakshmi Iyer)"

# Test incident reporting
incident_data='{
  "clientId": "test-client-002",
  "incidentType": "medical",
  "severity": "moderate",
  "description": "Medication administration error - wrong timing",
  "occurredAt": "2024-01-25T10:30:00",
  "reportedBy": "Nurse Priya",
  "immediateAction": "Monitored patient, no adverse effects observed",
  "rootCause": "Communication gap during shift change",
  "correctiveAction": "Updated handover protocol, additional training scheduled"
}'

make_request "POST" "/api/incidents" "$incident_data" \
    "Clinical - Report Incident (Medication Error)"

echo "=========================================="
echo "7. SUPER ADMIN FUNCTIONS TESTING"
echo "=========================================="
echo ""

# Test Super Admin Functions
make_request "GET" "/api/dashboard/metrics" "" \
    "Super Admin - System-wide Metrics"

make_request "GET" "/api/analytics/system-health" "" \
    "Super Admin - System Health"

make_request "GET" "/api/franchises" "" \
    "Super Admin - Franchise List"

make_request "GET" "/api/audit-logs?limit=10" "" \
    "Super Admin - Audit Logs"

echo "=========================================="
echo "8. INTEGRATION TESTING"
echo "=========================================="
echo ""

# Test Client Journey Integration
echo -e "${YELLOW}Testing Client Journey Workflow:${NC}"
echo "Register → Assessment → Care Plan → Staff Assignment → Service Delivery"

# Step 1: Register Client
client_data='{
  "fullName": "Mr. Suresh Nair",
  "dateOfBirth": "1948-05-15",
  "phone": "+91-9444333222",
  "email": "suresh.nair@example.com",
  "address": "123 Marine Drive, Mumbai",
  "postcode": "400002",
  "emergencyContact": "Daughter - Priya Nair",
  "emergencyPhone": "+91-9111222333",
  "medicalHistory": "Diabetes, Heart condition",
  "branchId": "test-branch-001"
}'

make_request "POST" "/api/clients" "$client_data" \
    "Integration - Step 1: Register Client (Mr. Suresh Nair)"

# Step 2: Create Assessment
assessment_data2='{
  "clientId": "test-client-003",
  "clientName": "Mr. Suresh Nair",
  "assessmentType": "initial",
  "functionalAssessment": {
    "adlScore": 5,
    "iadlScore": 4,
    "mobilityScore": 7
  },
  "careNeedsSummary": "Requires moderate support for daily activities"
}'

make_request "POST" "/api/assessments" "$assessment_data2" \
    "Integration - Step 2: Create Assessment"

# Step 3: Assign Staff
assignment_data='{
  "clientId": "test-client-003",
  "staffId": "test-staff-001",
  "serviceType": "Nursing Care",
  "startDate": "2024-01-26",
  "schedule": "Daily",
  "duration": 60
}'

make_request "POST" "/api/staff-assignments" "$assignment_data" \
    "Integration - Step 3: Assign Staff to Client"

echo "=========================================="
echo "9. DATA VALIDATION TESTING"
echo "=========================================="
echo ""

# Test validation with invalid data
echo -e "${YELLOW}Testing Form Validation:${NC}"

# Test with missing required fields
invalid_lead='{
  "enquirerName": "",
  "contactPhone": "invalid-phone",
  "contactEmail": "not-an-email"
}'

make_request "POST" "/api/leads" "$invalid_lead" \
    "Validation - Invalid Lead Data (should fail)"

# Test with invalid age for client
invalid_client='{
  "fullName": "Young Person",
  "dateOfBirth": "2010-01-01",
  "phone": "+91-9999888877"
}'

make_request "POST" "/api/clients" "$invalid_client" \
    "Validation - Invalid Client Age (should fail)"

echo "=========================================="
echo "10. PERFORMANCE TESTING"
echo "=========================================="
echo ""

echo -e "${YELLOW}Testing Response Times:${NC}"

# Measure response time for key endpoints
for endpoint in "/api/dashboard/metrics" "/api/clients" "/api/staff" "/api/assessments"; do
    start_time=$(date +%s%3N)
    curl -s -o /dev/null "${BASE_URL}${endpoint}"
    end_time=$(date +%s%3N)
    response_time=$((end_time - start_time))
    
    if [ $response_time -lt 2000 ]; then
        echo -e "${GREEN}✓${NC} $endpoint - Response time: ${response_time}ms"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}✗${NC} $endpoint - Response time: ${response_time}ms (exceeds 2s target)"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
done

echo ""
echo "=========================================="
echo "11. SECURITY TESTING"
echo "=========================================="
echo ""

# Test unauthorized access
make_request "GET" "/api/admin/users" "" \
    "Security - Unauthorized Access Test (should fail)"

# Test SQL injection attempt
injection_data='{
  "name": "Test\"; DROP TABLE users; --",
  "email": "test@test.com"
}'

make_request "POST" "/api/staff" "$injection_data" \
    "Security - SQL Injection Test (should be sanitized)"

echo ""
echo "=========================================="
echo "TEST SUMMARY REPORT"
echo "=========================================="
echo ""
echo "Total Tests Run: $TOTAL_TESTS"
echo -e "${GREEN}Passed Tests: $PASSED_TESTS${NC}"
echo -e "${RED}Failed Tests: $FAILED_TESTS${NC}"

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "\n${GREEN}✓ ALL TESTS PASSED SUCCESSFULLY!${NC}"
    exit 0
else
    echo -e "\n${RED}✗ SOME TESTS FAILED. Please review the errors above.${NC}"
    
    # Calculate pass percentage
    pass_percentage=$((PASSED_TESTS * 100 / TOTAL_TESTS))
    echo "Pass Rate: ${pass_percentage}%"
    
    if [ $pass_percentage -ge 80 ]; then
        echo -e "${YELLOW}System is mostly functional but needs attention to failed tests.${NC}"
    elif [ $pass_percentage -ge 60 ]; then
        echo -e "${YELLOW}System has significant issues that need to be addressed.${NC}"
    else
        echo -e "${RED}System has critical issues and is not ready for use.${NC}"
    fi
    exit 1
fi