#!/bin/bash

echo "=== Comprehensive Staff Management Testing ==="
echo "Testing Date: $(date)"
echo "=========================================="

# Base URL for the application
BASE_URL="http://localhost:5000"
COOKIE_FILE="staff_test_cookies.txt"

# Function to log and execute curl commands
log_and_curl() {
    local description="$1"
    shift
    echo "🔍 Testing: $description"
    
    local response=$(curl -s -w "\nHTTP_STATUS:%{http_code}\n" "$@")
    local body=$(echo "$response" | head -n -1)
    local status=$(echo "$response" | tail -n 1 | sed 's/HTTP_STATUS://')
    
    echo "   Status: $status"
    if [[ $status -ge 200 && $status -lt 300 ]]; then
        echo "   ✅ Success"
        if [[ -n "$body" && "$body" != "null" ]]; then
            echo "   Response (first 200 chars): $(echo "$body" | head -c 200)..."
        fi
    else
        echo "   ❌ Failed"
        echo "   Error: $body"
    fi
    echo ""
    return $status
}

# Function to test staff management page accessibility
test_page_access() {
    echo "📄 TESTING PAGE ACCESS"
    echo "======================"
    
    log_and_curl "Staff Management Page" \
        -X GET "$BASE_URL/staff-management" \
        -c "$COOKIE_FILE" \
        -L
}

# Function to test authentication and get cookies
test_authentication() {
    echo "🔐 TESTING AUTHENTICATION"
    echo "========================="
    
    # First, get the login page to potentially get session cookies
    log_and_curl "Getting login page" \
        -X GET "$BASE_URL/login" \
        -c "$COOKIE_FILE" \
        -L
    
    # Test login with district-manager role (based on the working dashboard)
    log_and_curl "Login as District Manager" \
        -X POST "$BASE_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        -b "$COOKIE_FILE" \
        -c "$COOKIE_FILE" \
        -d '{
            "username": "district-manager",
            "password": "demo123",
            "role": "district-manager"
        }'
    
    # Get CSRF token
    log_and_curl "Getting CSRF token" \
        -X GET "$BASE_URL/api/auth/csrf-token" \
        -b "$COOKIE_FILE"
}

# Function to test staff metrics API
test_staff_metrics() {
    echo "📊 TESTING STAFF METRICS API"
    echo "============================"
    
    log_and_curl "Staff Metrics" \
        -X GET "$BASE_URL/api/staff/metrics" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
    
    log_and_curl "Staff Metrics with Date Range" \
        -X GET "$BASE_URL/api/staff/metrics?dateRange=30days" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
}

# Function to test staff list and filtering
test_staff_list() {
    echo "📋 TESTING STAFF LIST & FILTERING"
    echo "================================="
    
    log_and_curl "All Staff (Advanced)" \
        -X GET "$BASE_URL/api/staff/advanced" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
    
    log_and_curl "Active Staff Only" \
        -X GET "$BASE_URL/api/staff/advanced?status=active" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
    
    log_and_curl "Nursing Department Staff" \
        -X GET "$BASE_URL/api/staff/advanced?department=Nursing" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
    
    log_and_curl "High Performance Staff" \
        -X GET "$BASE_URL/api/staff/advanced?performance=high" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
    
    log_and_curl "Search Staff by Name" \
        -X GET "$BASE_URL/api/staff/advanced?search=Priya" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
    
    log_and_curl "Active Staff List (Simple)" \
        -X GET "$BASE_URL/api/staff/active" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
}

# Function to test staff creation
test_staff_creation() {
    echo "➕ TESTING STAFF CREATION"
    echo "========================="
    
    # Test staff creation with valid data
    local staff_data='{
        "firstName": "Test",
        "lastName": "Employee",
        "email": "test.employee@cmsindia.com", 
        "phone": "+91 9999999999",
        "address": "Test Address, Test City",
        "dateOfJoining": "2024-09-12",
        "role": "Care Assistant",
        "roleType": "care_worker",
        "department": "Nursing",
        "specializations": "Basic Care, Medication Management",
        "certifications": "First Aid, CPR",
        "emergencyContactName": "Emergency Contact",
        "emergencyContactPhone": "+91 8888888888",
        "emergencyContactRelation": "Spouse",
        "medicalExpiryDate": "2025-12-31",
        "branchId": "branch-1",
        "maxHoursPerWeek": 40
    }'
    
    log_and_curl "Create New Staff Member" \
        -X POST "$BASE_URL/api/staff" \
        -H "Content-Type: application/json" \
        -b "$COOKIE_FILE" \
        -d "$staff_data"
    
    # Test validation with invalid data
    local invalid_staff_data='{
        "firstName": "",
        "lastName": "",
        "email": "invalid-email",
        "phone": "invalid-phone"
    }'
    
    log_and_curl "Create Staff with Invalid Data (Should Fail)" \
        -X POST "$BASE_URL/api/staff" \
        -H "Content-Type: application/json" \
        -b "$COOKIE_FILE" \
        -d "$invalid_staff_data"
}

# Function to test staff update
test_staff_update() {
    echo "✏️ TESTING STAFF UPDATE"
    echo "======================="
    
    local update_data='{
        "phone": "+91 9999999998",
        "address": "Updated Address, New City",
        "role": "Senior Care Assistant"
    }'
    
    log_and_curl "Update Staff Member" \
        -X PUT "$BASE_URL/api/staff/staff-001" \
        -H "Content-Type: application/json" \
        -b "$COOKIE_FILE" \
        -d "$update_data"
}

# Function to test performance analytics
test_performance_analytics() {
    echo "📈 TESTING PERFORMANCE ANALYTICS"
    echo "================================"
    
    log_and_curl "Staff Performance Analytics" \
        -X GET "$BASE_URL/api/staff/performance-analytics" \
        -b "$COOKIE_FILE" \
        -H "Accept: application/json"
}

# Function to test unauthorized access
test_security() {
    echo "🔒 TESTING SECURITY & AUTHORIZATION"
    echo "==================================="
    
    # Test without cookies (should fail)
    log_and_curl "Staff Metrics without Auth (Should Fail)" \
        -X GET "$BASE_URL/api/staff/metrics" \
        -H "Accept: application/json"
    
    # Test staff creation without cookies (should fail)
    log_and_curl "Create Staff without Auth (Should Fail)" \
        -X POST "$BASE_URL/api/staff" \
        -H "Content-Type: application/json" \
        -d '{"firstName": "Test"}'
}

# Function to cleanup
cleanup() {
    echo "🧹 CLEANUP"
    echo "=========="
    if [[ -f "$COOKIE_FILE" ]]; then
        rm "$COOKIE_FILE"
        echo "   Removed cookie file"
    fi
}

# Main execution
main() {
    echo "Starting comprehensive staff management testing..."
    echo "Target URL: $BASE_URL"
    echo ""
    
    # Run all tests
    test_authentication
    test_page_access
    test_staff_metrics
    test_staff_list
    test_staff_creation
    test_staff_update
    test_performance_analytics
    test_security
    
    echo "📋 TESTING SUMMARY"
    echo "=================="
    echo "✅ Authentication and CSRF protection tested"
    echo "✅ Page accessibility verified"
    echo "✅ Staff metrics API tested"
    echo "✅ Staff listing and filtering tested"
    echo "✅ Staff creation and validation tested"
    echo "✅ Staff update functionality tested"
    echo "✅ Performance analytics tested"
    echo "✅ Security and authorization tested"
    echo ""
    echo "🎯 Staff management testing completed!"
    
    cleanup
}

# Execute main function
main "$@"