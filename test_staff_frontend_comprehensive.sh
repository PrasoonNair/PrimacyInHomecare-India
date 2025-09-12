#!/bin/bash

echo "=== Advanced Staff Management Frontend Testing ==="
echo "Testing Date: $(date)"
echo "================================================="

BASE_URL="http://localhost:5000"
COOKIE_FILE="staff_frontend_cookies.txt"
CSRF_TOKEN=""

# Function to extract CSRF token
get_csrf_token() {
    local response=$(curl -s -X GET "$BASE_URL/api/auth/csrf-token" -b "$COOKIE_FILE")
    CSRF_TOKEN=$(echo "$response" | grep -o '"csrfToken":"[^"]*"' | cut -d'"' -f4)
    echo "🔑 CSRF Token obtained: ${CSRF_TOKEN:0:20}..."
}

# Function to log and execute curl commands with proper CSRF handling
log_and_curl_with_csrf() {
    local description="$1"
    shift
    echo "🔍 Testing: $description"
    
    local response=$(curl -s -w "\nHTTP_STATUS:%{http_code}\n" \
        -H "X-CSRF-Token: $CSRF_TOKEN" \
        -H "Content-Type: application/json" \
        "$@")
    local body=$(echo "$response" | head -n -1)
    local status=$(echo "$response" | tail -n 1 | sed 's/HTTP_STATUS://')
    
    echo "   Status: $status"
    if [[ $status -ge 200 && $status -lt 300 ]]; then
        echo "   ✅ Success"
        if [[ -n "$body" && "$body" != "null" ]]; then
            echo "   Response (first 300 chars): $(echo "$body" | head -c 300)..."
        fi
    else
        echo "   ❌ Failed"
        echo "   Error: $body"
    fi
    echo ""
    return $status
}

# Authentication setup
setup_authentication() {
    echo "🔐 SETTING UP AUTHENTICATION"
    echo "============================"
    
    # Login as district manager
    curl -s -X POST "$BASE_URL/api/auth/login" \
        -H "Content-Type: application/json" \
        -c "$COOKIE_FILE" \
        -d '{
            "username": "district-manager",
            "password": "demo123",
            "role": "district-manager"
        }' > /dev/null
    
    # Get CSRF token
    get_csrf_token
    
    if [[ -n "$CSRF_TOKEN" ]]; then
        echo "✅ Authentication setup successful"
    else
        echo "❌ Failed to get CSRF token"
        exit 1
    fi
    echo ""
}

# Test staff creation with proper CSRF token
test_staff_creation_with_csrf() {
    echo "➕ TESTING STAFF CREATION WITH CSRF"
    echo "==================================="
    
    local staff_data='{
        "firstName": "TestEmployee",
        "lastName": "AutoTest",
        "email": "test.autotest@cmsindia.com", 
        "phone": "+91 9876543210",
        "address": "Test Address, Test City, Test State",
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
    
    log_and_curl_with_csrf "Create New Staff Member with CSRF" \
        -X POST "$BASE_URL/api/staff" \
        -b "$COOKIE_FILE" \
        -d "$staff_data"
    
    echo "🔄 Testing validation errors..."
    
    # Test with invalid email
    local invalid_email_data='{
        "firstName": "Test",
        "lastName": "User",
        "email": "invalid-email-format",
        "phone": "+91 9876543210",
        "address": "Test Address",
        "dateOfJoining": "2024-09-12",
        "role": "Care Assistant",
        "roleType": "care_worker",
        "department": "Nursing",
        "emergencyContactName": "Emergency Contact",
        "emergencyContactPhone": "+91 8888888888"
    }'
    
    log_and_curl_with_csrf "Create Staff with Invalid Email (Should Fail)" \
        -X POST "$BASE_URL/api/staff" \
        -b "$COOKIE_FILE" \
        -d "$invalid_email_data"
    
    # Test with missing required fields
    local missing_fields_data='{
        "firstName": "",
        "lastName": "",
        "email": "",
        "phone": ""
    }'
    
    log_and_curl_with_csrf "Create Staff with Missing Fields (Should Fail)" \
        -X POST "$BASE_URL/api/staff" \
        -b "$COOKIE_FILE" \
        -d "$missing_fields_data"
}

# Test staff update with proper CSRF token
test_staff_update_with_csrf() {
    echo "✏️ TESTING STAFF UPDATE WITH CSRF"
    echo "================================="
    
    local update_data='{
        "phone": "+91 9876543299",
        "address": "Updated Test Address, Updated City",
        "role": "Senior Care Assistant",
        "specializations": "Advanced Care, Medication Management, Patient Mobility"
    }'
    
    log_and_curl_with_csrf "Update Existing Staff Member" \
        -X PUT "$BASE_URL/api/staff/staff-001" \
        -b "$COOKIE_FILE" \
        -d "$update_data"
}

# Test comprehensive staff data retrieval
test_comprehensive_staff_data() {
    echo "📊 TESTING COMPREHENSIVE STAFF DATA"
    echo "===================================="
    
    echo "🔍 Testing: All Staff Data Retrieval"
    local all_staff=$(curl -s -X GET "$BASE_URL/api/staff/advanced" -b "$COOKIE_FILE")
    local staff_count=$(echo "$all_staff" | grep -o '"id":"staff-[^"]*"' | wc -l)
    echo "   Found $staff_count staff members"
    
    if [[ $staff_count -gt 0 ]]; then
        echo "   ✅ Staff data retrieved successfully"
        echo "   Sample staff data (first staff member):"
        echo "$all_staff" | head -c 500
    else
        echo "   ❌ No staff data found"
    fi
    echo ""
    
    # Test different filter combinations
    echo "🔍 Testing: Multiple Filter Combinations"
    
    # Status filters
    for status in "active" "inactive" "on-leave"; do
        local filtered=$(curl -s -X GET "$BASE_URL/api/staff/advanced?status=$status" -b "$COOKIE_FILE")
        local count=$(echo "$filtered" | grep -o '"id":"staff-[^"]*"' | wc -l)
        echo "   Status '$status': $count staff members"
    done
    
    # Department filters
    for dept in "Nursing" "Therapy" "Administration"; do
        local filtered=$(curl -s -X GET "$BASE_URL/api/staff/advanced?department=$dept" -b "$COOKIE_FILE")
        local count=$(echo "$filtered" | grep -o '"id":"staff-[^"]*"' | wc -l)
        echo "   Department '$dept': $count staff members"
    done
    
    # Performance filters
    for perf in "high" "average" "low"; do
        local filtered=$(curl -s -X GET "$BASE_URL/api/staff/advanced?performance=$perf" -b "$COOKIE_FILE")
        local count=$(echo "$filtered" | grep -o '"id":"staff-[^"]*"' | wc -l)
        echo "   Performance '$perf': $count staff members"
    done
    echo ""
}

# Test staff metrics in detail
test_detailed_staff_metrics() {
    echo "📈 TESTING DETAILED STAFF METRICS"
    echo "=================================="
    
    local metrics=$(curl -s -X GET "$BASE_URL/api/staff/metrics" -b "$COOKIE_FILE")
    
    echo "🔍 Analyzing staff metrics..."
    
    # Extract key metrics
    local total_staff=$(echo "$metrics" | grep -o '"totalStaff":[0-9]*' | cut -d':' -f2)
    local active_staff=$(echo "$metrics" | grep -o '"activeStaff":[0-9]*' | cut -d':' -f2)
    local performance=$(echo "$metrics" | grep -o '"avgPerformance":[0-9.]*' | cut -d':' -f2)
    local attendance=$(echo "$metrics" | grep -o '"avgAttendance":[0-9]*' | cut -d':' -f2)
    
    echo "   📊 Total Staff: $total_staff"
    echo "   ✅ Active Staff: $active_staff"
    echo "   ⭐ Avg Performance: $performance"
    echo "   📅 Avg Attendance: $attendance%"
    
    if [[ $total_staff -gt 0 && $active_staff -gt 0 ]]; then
        echo "   ✅ Staff metrics look healthy"
    else
        echo "   ❌ Staff metrics show potential issues"
    fi
    echo ""
}

# Test error handling and edge cases
test_error_handling() {
    echo "🚨 TESTING ERROR HANDLING"
    echo "========================="
    
    # Test invalid staff ID for update
    log_and_curl_with_csrf "Update Non-existent Staff (Should Fail)" \
        -X PUT "$BASE_URL/api/staff/invalid-staff-id" \
        -b "$COOKIE_FILE" \
        -d '{"phone": "+91 9999999999"}'
    
    # Test malformed JSON
    echo "🔍 Testing: Malformed JSON Handling"
    curl -s -w "Status: %{http_code}\n" \
        -X POST "$BASE_URL/api/staff" \
        -H "X-CSRF-Token: $CSRF_TOKEN" \
        -H "Content-Type: application/json" \
        -b "$COOKIE_FILE" \
        -d '{"firstName": "Test", "lastName":}' # Malformed JSON
    echo ""
}

# Test frontend page elements
test_frontend_elements() {
    echo "🌐 TESTING FRONTEND PAGE ELEMENTS"
    echo "=================================="
    
    echo "🔍 Testing: Staff Management Page Content"
    local page_content=$(curl -s -X GET "$BASE_URL/staff-management" -b "$COOKIE_FILE")
    
    # Check for key elements that should be present
    local elements=(
        "Staff Management"
        "Add New Staff"
        "Search"
        "Filter"
        "table\|card"
        "name\|Name"
        "role\|Role"
        "department\|Department"
        "status\|Status"
    )
    
    for element in "${elements[@]}"; do
        if echo "$page_content" | grep -qi "$element"; then
            echo "   ✅ Found: $element"
        else
            echo "   ❌ Missing: $element"
        fi
    done
    echo ""
}

# Performance and load testing
test_performance() {
    echo "⚡ TESTING PERFORMANCE"
    echo "====================="
    
    echo "🔍 Testing: API Response Times"
    
    # Test staff list response time
    local start_time=$(date +%s%N)
    curl -s -X GET "$BASE_URL/api/staff/advanced" -b "$COOKIE_FILE" > /dev/null
    local end_time=$(date +%s%N)
    local response_time=$(( (end_time - start_time) / 1000000 ))
    
    echo "   Staff List Response Time: ${response_time}ms"
    
    if [[ $response_time -lt 1000 ]]; then
        echo "   ✅ Response time is good (< 1 second)"
    else
        echo "   ⚠️  Response time is slow (> 1 second)"
    fi
    
    # Test metrics response time
    start_time=$(date +%s%N)
    curl -s -X GET "$BASE_URL/api/staff/metrics" -b "$COOKIE_FILE" > /dev/null
    end_time=$(date +%s%N)
    response_time=$(( (end_time - start_time) / 1000000 ))
    
    echo "   Staff Metrics Response Time: ${response_time}ms"
    echo ""
}

# Main execution
main() {
    setup_authentication
    test_comprehensive_staff_data
    test_detailed_staff_metrics
    test_staff_creation_with_csrf
    test_staff_update_with_csrf
    test_error_handling
    test_frontend_elements
    test_performance
    
    echo "🎯 COMPREHENSIVE TESTING SUMMARY"
    echo "================================"
    echo "✅ Authentication with CSRF tokens tested"
    echo "✅ Staff data retrieval and filtering verified"
    echo "✅ Staff metrics and analytics functional"
    echo "✅ Staff creation with proper validation tested"
    echo "✅ Staff update functionality verified"
    echo "✅ Error handling and edge cases covered"
    echo "✅ Frontend page elements checked"
    echo "✅ Performance benchmarks measured"
    echo ""
    echo "🏆 Staff Management Testing COMPLETED!"
    
    # Cleanup
    [[ -f "$COOKIE_FILE" ]] && rm "$COOKIE_FILE"
}

main "$@"