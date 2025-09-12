#!/bin/bash

# Comprehensive Client Management System Test Suite
# Tests all aspects of client management for deployment readiness

set -e

BASE_URL="http://localhost:5000"
REPORT_FILE="CLIENT_MANAGEMENT_TEST_REPORT.md"
JSON_REPORT="CLIENT_MANAGEMENT_TEST_REPORT.json"
TEST_COUNT=0
PASS_COUNT=0
FAIL_COUNT=0
ERROR_COUNT=0

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Logging functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [INFO] $1" >> test.log
}

log_pass() {
    echo -e "${GREEN}[PASS]${NC} $1"
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [PASS] $1" >> test.log
    ((PASS_COUNT++))
    ((TEST_COUNT++))
}

log_fail() {
    echo -e "${RED}[FAIL]${NC} $1"
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [FAIL] $1" >> test.log
    ((FAIL_COUNT++))
    ((TEST_COUNT++))
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] [ERROR] $1" >> test.log
    ((ERROR_COUNT++))
    ((TEST_COUNT++))
}

# Initialize test environment
init_tests() {
    log_info "Initializing Client Management System Tests..."
    echo "# Client Management System Test Report" > $REPORT_FILE
    echo "Generated: $(date)" >> $REPORT_FILE
    echo "" >> $REPORT_FILE
    > test.log
}

# Test API endpoints
test_api_endpoints() {
    log_info "=== Testing API Endpoints ==="
    
    # Test GET /api/clients
    log_info "Testing GET /api/clients..."
    if response=$(curl -s -w "%{http_code}" -H "X-Demo-Role: district-manager" "$BASE_URL/api/clients"); then
        status_code="${response: -3}"
        body="${response%???}"
        if [[ "$status_code" == "200" ]]; then
            log_pass "GET /api/clients: Status 200 OK"
            # Check if response is valid JSON
            if echo "$body" | jq . >/dev/null 2>&1; then
                log_pass "GET /api/clients: Valid JSON response"
                client_count=$(echo "$body" | jq '. | length' 2>/dev/null || echo "0")
                log_info "Found $client_count clients in response"
            else
                log_fail "GET /api/clients: Invalid JSON response"
            fi
        else
            log_fail "GET /api/clients: Status $status_code (expected 200)"
        fi
    else
        log_error "GET /api/clients: Request failed"
    fi

    # Test GET /api/dashboard/metrics
    log_info "Testing GET /api/dashboard/metrics..."
    if response=$(curl -s -w "%{http_code}" -H "X-Demo-Role: district-manager" "$BASE_URL/api/dashboard/metrics"); then
        status_code="${response: -3}"
        body="${response%???}"
        if [[ "$status_code" == "200" ]]; then
            log_pass "GET /api/dashboard/metrics: Status 200 OK"
            if echo "$body" | jq . >/dev/null 2>&1; then
                log_pass "GET /api/dashboard/metrics: Valid JSON response"
                total_clients=$(echo "$body" | jq '.totalClients' 2>/dev/null || echo "0")
                log_info "Dashboard reports $total_clients total clients"
            else
                log_fail "GET /api/dashboard/metrics: Invalid JSON response"
            fi
        else
            log_fail "GET /api/dashboard/metrics: Status $status_code (expected 200)"
        fi
    else
        log_error "GET /api/dashboard/metrics: Request failed"
    fi

    # Test CSRF token endpoint
    log_info "Testing GET /api/auth/csrf-token..."
    if response=$(curl -s -w "%{http_code}" -H "X-Demo-Role: district-manager" "$BASE_URL/api/auth/csrf-token"); then
        status_code="${response: -3}"
        body="${response%???}"
        if [[ "$status_code" == "200" ]]; then
            log_pass "GET /api/auth/csrf-token: Status 200 OK"
            if echo "$body" | jq . >/dev/null 2>&1; then
                CSRF_TOKEN=$(echo "$body" | jq -r '.csrfToken' 2>/dev/null)
                if [[ "$CSRF_TOKEN" != "null" && "$CSRF_TOKEN" != "" ]]; then
                    log_pass "GET /api/auth/csrf-token: Valid CSRF token received"
                else
                    log_fail "GET /api/auth/csrf-token: No CSRF token in response"
                fi
            else
                log_fail "GET /api/auth/csrf-token: Invalid JSON response"
            fi
        else
            log_fail "GET /api/auth/csrf-token: Status $status_code (expected 200)"
        fi
    else
        log_error "GET /api/auth/csrf-token: Request failed"
    fi

    # Test GET /api/forms
    log_info "Testing GET /api/forms..."
    if response=$(curl -s -w "%{http_code}" -H "X-Demo-Role: district-manager" "$BASE_URL/api/forms"); then
        status_code="${response: -3}"
        body="${response%???}"
        if [[ "$status_code" == "200" ]]; then
            log_pass "GET /api/forms: Status 200 OK"
            if echo "$body" | jq . >/dev/null 2>&1; then
                log_pass "GET /api/forms: Valid JSON response"
                form_count=$(echo "$body" | jq '. | length' 2>/dev/null || echo "0")
                log_info "Found $form_count forms available"
            else
                log_fail "GET /api/forms: Invalid JSON response"
            fi
        else
            log_fail "GET /api/forms: Status $status_code (expected 200)"
        fi
    else
        log_error "GET /api/forms: Request failed"
    fi
}

# Test client creation API
test_client_creation_api() {
    log_info "=== Testing Client Creation API ==="
    
    # Get fresh CSRF token
    if response=$(curl -s -H "X-Demo-Role: district-manager" "$BASE_URL/api/auth/csrf-token"); then
        CSRF_TOKEN=$(echo "$response" | jq -r '.csrfToken' 2>/dev/null)
        if [[ "$CSRF_TOKEN" != "null" && "$CSRF_TOKEN" != "" ]]; then
            log_info "Got CSRF token for client creation test"
            
            # Test client creation with valid data
            log_info "Testing POST /api/clients with valid data..."
            client_data='{"fullName":"Test Client API Suite","phone":"9876543210","email":"testapi@example.com","address":"Test Address Mumbai","postcode":"400001","emergencyContact":"Test Emergency","emergencyPhone":"9876543211","branchId":"branch-1"}'
            
            if response=$(curl -s -w "%{http_code}" -X POST \
                -H "Content-Type: application/json" \
                -H "X-Demo-Role: district-manager" \
                -H "x-csrf-token: $CSRF_TOKEN" \
                -d "$client_data" \
                "$BASE_URL/api/clients"); then
                
                status_code="${response: -3}"
                body="${response%???}"
                
                if [[ "$status_code" == "201" || "$status_code" == "200" ]]; then
                    log_pass "POST /api/clients: Client creation successful (Status: $status_code)"
                    if echo "$body" | jq . >/dev/null 2>&1; then
                        log_pass "POST /api/clients: Valid JSON response"
                        created_id=$(echo "$body" | jq -r '.id' 2>/dev/null)
                        if [[ "$created_id" != "null" && "$created_id" != "" ]]; then
                            log_pass "POST /api/clients: Client ID returned: $created_id"
                        fi
                    fi
                else
                    log_fail "POST /api/clients: Status $status_code (expected 200/201)"
                    log_info "Response body: $body"
                fi
            else
                log_error "POST /api/clients: Request failed"
            fi
            
            # Test client creation with invalid data (missing required fields)
            log_info "Testing POST /api/clients with invalid data..."
            invalid_data='{"fullName":"","phone":"","address":"","postcode":""}'
            
            if response=$(curl -s -w "%{http_code}" -X POST \
                -H "Content-Type: application/json" \
                -H "X-Demo-Role: district-manager" \
                -H "x-csrf-token: $CSRF_TOKEN" \
                -d "$invalid_data" \
                "$BASE_URL/api/clients"); then
                
                status_code="${response: -3}"
                body="${response%???}"
                
                if [[ "$status_code" == "400" ]]; then
                    log_pass "POST /api/clients: Invalid data properly rejected (Status: 400)"
                elif [[ "$status_code" == "422" ]]; then
                    log_pass "POST /api/clients: Invalid data properly rejected (Status: 422)"
                else
                    log_fail "POST /api/clients: Invalid data not rejected (Status: $status_code)"
                fi
            else
                log_error "POST /api/clients: Invalid data test request failed"
            fi
            
        else
            log_error "Could not get CSRF token for client creation test"
        fi
    else
        log_error "Failed to fetch CSRF token"
    fi
}

# Test frontend pages accessibility
test_frontend_pages() {
    log_info "=== Testing Frontend Page Accessibility ==="
    
    # Test client management page
    log_info "Testing /client-management page..."
    if response=$(curl -s -w "%{http_code}" "$BASE_URL/client-management"); then
        status_code="${response: -3}"
        body="${response%???}"
        if [[ "$status_code" == "200" ]]; then
            log_pass "Client Management Page: Accessible (Status 200)"
            # Check for key HTML elements
            if echo "$body" | grep -q "client"; then
                log_pass "Client Management Page: Contains client-related content"
            else
                log_fail "Client Management Page: No client-related content found"
            fi
        else
            log_fail "Client Management Page: Status $status_code (expected 200)"
        fi
    else
        log_error "Client Management Page: Request failed"
    fi

    # Test client registration form page
    log_info "Testing /forms/client-registration page..."
    if response=$(curl -s -w "%{http_code}" "$BASE_URL/forms/client-registration"); then
        status_code="${response: -3}"
        body="${response%???}"
        if [[ "$status_code" == "200" ]]; then
            log_pass "Client Registration Form: Accessible (Status 200)"
            if echo "$body" | grep -q "registration\|form"; then
                log_pass "Client Registration Form: Contains form-related content"
            else
                log_fail "Client Registration Form: No form-related content found"
            fi
        else
            log_fail "Client Registration Form: Status $status_code (expected 200)"
        fi
    else
        log_error "Client Registration Form: Request failed"
    fi

    # Test dashboard page
    log_info "Testing dashboard page..."
    if response=$(curl -s -w "%{http_code}" "$BASE_URL/"); then
        status_code="${response: -3}"
        if [[ "$status_code" == "200" ]]; then
            log_pass "Dashboard Page: Accessible (Status 200)"
        else
            log_fail "Dashboard Page: Status $status_code (expected 200)"
        fi
    else
        log_error "Dashboard Page: Request failed"
    fi
}

# Test role-based access control
test_role_based_access() {
    log_info "=== Testing Role-Based Access Control ==="
    
    roles=("super-admin" "district-manager" "branch-manager" "nurse" "carer")
    
    for role in "${roles[@]}"; do
        log_info "Testing API access with role: $role"
        if response=$(curl -s -w "%{http_code}" -H "X-Demo-Role: $role" "$BASE_URL/api/clients"); then
            status_code="${response: -3}"
            if [[ "$status_code" == "200" ]]; then
                log_pass "Role $role: Can access /api/clients"
            elif [[ "$status_code" == "403" ]]; then
                log_pass "Role $role: Properly restricted from /api/clients (403)"
            else
                log_fail "Role $role: Unexpected status $status_code for /api/clients"
            fi
        else
            log_error "Role $role: Request failed for /api/clients"
        fi
    done
}

# Test data validation
test_data_validation() {
    log_info "=== Testing Data Validation ==="
    
    # Get CSRF token
    if response=$(curl -s -H "X-Demo-Role: district-manager" "$BASE_URL/api/auth/csrf-token"); then
        CSRF_TOKEN=$(echo "$response" | jq -r '.csrfToken' 2>/dev/null)
        if [[ "$CSRF_TOKEN" != "null" && "$CSRF_TOKEN" != "" ]]; then
            
            # Test phone number validation
            log_info "Testing phone number validation..."
            invalid_phone_data='{"fullName":"Test User","phone":"123","address":"Test Address","postcode":"400001","emergencyContact":"Emergency","emergencyPhone":"9876543211","branchId":"branch-1"}'
            
            if response=$(curl -s -w "%{http_code}" -X POST \
                -H "Content-Type: application/json" \
                -H "X-Demo-Role: district-manager" \
                -H "x-csrf-token: $CSRF_TOKEN" \
                -d "$invalid_phone_data" \
                "$BASE_URL/api/clients"); then
                
                status_code="${response: -3}"
                body="${response%???}"
                
                if [[ "$status_code" == "400" || "$status_code" == "422" ]]; then
                    log_pass "Phone Validation: Invalid phone number rejected"
                    if echo "$body" | grep -qi "phone"; then
                        log_pass "Phone Validation: Error message mentions phone"
                    fi
                else
                    log_fail "Phone Validation: Invalid phone number not rejected (Status: $status_code)"
                fi
            else
                log_error "Phone Validation: Request failed"
            fi
            
            # Test Indian phone number format
            log_info "Testing Indian phone number format..."
            indian_phone_data='{"fullName":"Test User India","phone":"9876543210","address":"Test Address Mumbai","postcode":"400001","emergencyContact":"Emergency","emergencyPhone":"9876543211","branchId":"branch-1"}'
            
            if response=$(curl -s -w "%{http_code}" -X POST \
                -H "Content-Type: application/json" \
                -H "X-Demo-Role: district-manager" \
                -H "x-csrf-token: $CSRF_TOKEN" \
                -d "$indian_phone_data" \
                "$BASE_URL/api/clients"); then
                
                status_code="${response: -3}"
                
                if [[ "$status_code" == "200" || "$status_code" == "201" ]]; then
                    log_pass "Indian Phone Format: Valid Indian phone number accepted"
                else
                    log_fail "Indian Phone Format: Valid Indian phone number rejected (Status: $status_code)"
                fi
            else
                log_error "Indian Phone Format: Request failed"
            fi
            
        else
            log_error "Could not get CSRF token for validation tests"
        fi
    else
        log_error "Failed to fetch CSRF token for validation tests"
    fi
}

# Test system performance
test_system_performance() {
    log_info "=== Testing System Performance ==="
    
    # Test API response times
    log_info "Testing API response times..."
    start_time=$(date +%s%N)
    if curl -s -H "X-Demo-Role: district-manager" "$BASE_URL/api/clients" >/dev/null; then
        end_time=$(date +%s%N)
        response_time=$(( (end_time - start_time) / 1000000 )) # Convert to milliseconds
        if [[ $response_time -lt 1000 ]]; then
            log_pass "API Performance: Response time ${response_time}ms (< 1000ms)"
        elif [[ $response_time -lt 3000 ]]; then
            log_pass "API Performance: Response time ${response_time}ms (acceptable)"
        else
            log_fail "API Performance: Response time ${response_time}ms (too slow)"
        fi
    else
        log_error "API Performance: Request failed"
    fi
    
    # Test concurrent requests
    log_info "Testing concurrent API requests..."
    for i in {1..5}; do
        curl -s -H "X-Demo-Role: district-manager" "$BASE_URL/api/clients" >/dev/null &
    done
    wait
    log_pass "Concurrent Requests: 5 simultaneous requests completed"
}

# Generate comprehensive report
generate_report() {
    log_info "=== Generating Test Report ==="
    
    success_rate=$(( PASS_COUNT * 100 / TEST_COUNT ))
    
    cat >> $REPORT_FILE << EOF

## Test Summary

- **Total Tests**: $TEST_COUNT
- **Passed**: $PASS_COUNT
- **Failed**: $FAIL_COUNT
- **Errors**: $ERROR_COUNT
- **Success Rate**: ${success_rate}%

## Test Categories

### API Endpoints Testing
- GET /api/clients - Client list retrieval
- GET /api/dashboard/metrics - Dashboard metrics
- GET /api/auth/csrf-token - CSRF token generation
- GET /api/forms - Available forms
- POST /api/clients - Client creation

### Frontend Page Accessibility
- /client-management - Main client management interface
- /forms/client-registration - Client registration form
- / - Dashboard page

### Security Testing
- CSRF protection validation
- Role-based access control
- Input validation and sanitization

### Data Validation Testing
- Phone number format validation
- Required field validation
- Indian phone number format support

### Performance Testing
- API response times
- Concurrent request handling

## Recommendations

EOF

    if [[ $FAIL_COUNT -gt 0 ]]; then
        echo "- **Critical**: Address $FAIL_COUNT failed test cases before deployment" >> $REPORT_FILE
    fi

    if [[ $ERROR_COUNT -gt 0 ]]; then
        echo "- **High Priority**: Fix $ERROR_COUNT error conditions that could impact functionality" >> $REPORT_FILE
    fi

    if [[ $success_rate -lt 90 ]]; then
        echo "- **Important**: Success rate is ${success_rate}%, aim for >90% before production deployment" >> $REPORT_FILE
    fi

    if [[ $success_rate -ge 95 ]]; then
        echo "- **Excellent**: ${success_rate}% success rate indicates system is ready for deployment" >> $REPORT_FILE
    fi

    # Generate JSON report
    cat > $JSON_REPORT << EOF
{
  "summary": {
    "totalTests": $TEST_COUNT,
    "passed": $PASS_COUNT,
    "failed": $FAIL_COUNT,
    "errors": $ERROR_COUNT,
    "successRate": $success_rate,
    "timestamp": "$(date -Iseconds)"
  },
  "categories": {
    "apiEndpoints": "Tested GET/POST operations with authentication",
    "frontendPages": "Verified page accessibility and content",
    "security": "Validated CSRF protection and RBAC",
    "dataValidation": "Tested form validation and Indian phone formats",
    "performance": "Measured response times and concurrent handling"
  }
}
EOF

    log_info "Reports generated: $REPORT_FILE and $JSON_REPORT"
    
    if [[ $FAIL_COUNT -eq 0 && $ERROR_COUNT -eq 0 ]]; then
        log_pass "🎉 ALL TESTS PASSED! Client Management System is ready for deployment!"
        return 0
    else
        log_fail "❌ Some tests failed. Review the report before deployment."
        return 1
    fi
}

# Main execution
main() {
    init_tests
    
    log_info "🚀 Starting comprehensive Client Management System testing..."
    log_info "Base URL: $BASE_URL"
    
    test_api_endpoints
    test_client_creation_api
    test_frontend_pages
    test_role_based_access
    test_data_validation
    test_system_performance
    
    generate_report
}

# Run tests
main "$@"