#!/bin/bash

# Comprehensive API Testing Suite for In-Home Care CMS
# Tests all endpoints for functionality, security, and performance

set -e

BASE_URL="http://localhost:5000"
COOKIE_JAR="/tmp/auth_cookies.txt"
RESULTS_FILE="/tmp/api_test_results.json"
LOG_FILE="/tmp/api_test_log.txt"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Initialize results
echo '{"test_summary": {"total": 0, "passed": 0, "failed": 0, "warnings": 0}, "tests": []}' > "$RESULTS_FILE"

# Logging function
log() {
    echo -e "${BLUE}[$(date '+%Y-%m-%d %H:%M:%S')]${NC} $1" | tee -a "$LOG_FILE"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1" | tee -a "$LOG_FILE"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1" | tee -a "$LOG_FILE"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1" | tee -a "$LOG_FILE"
}

# Test result tracking
add_test_result() {
    local endpoint="$1"
    local method="$2"
    local status="$3"
    local expected_status="$4"
    local response_time="$5"
    local message="$6"
    
    local result
    if [ "$status" = "$expected_status" ]; then
        result="PASS"
        ((PASSED++))
    else
        result="FAIL"
        ((FAILED++))
    fi
    
    ((TOTAL++))
    
    # Add to results JSON
    local test_entry="{
        \"endpoint\": \"$endpoint\",
        \"method\": \"$method\",
        \"expected_status\": $expected_status,
        \"actual_status\": $status,
        \"response_time_ms\": $response_time,
        \"result\": \"$result\",
        \"message\": \"$message\",
        \"timestamp\": \"$(date -Iseconds)\"
    }"
    
    # Update results file
    jq ".tests += [$test_entry] | .test_summary.total = $TOTAL | .test_summary.passed = $PASSED | .test_summary.failed = $FAILED" "$RESULTS_FILE" > "$RESULTS_FILE.tmp" && mv "$RESULTS_FILE.tmp" "$RESULTS_FILE"
}

# Test function with rate limiting awareness
api_test() {
    local method="$1"
    local endpoint="$2"
    local expected_status="$3"
    local data="$4"
    local description="$5"
    local auth_required="${6:-true}"
    
    log "Testing: $method $endpoint - $description"
    
    # Add small delay to avoid rate limiting
    sleep 0.5
    
    local curl_cmd="curl -s -w '%{http_code}|%{time_total}' -o /tmp/response_body.json"
    
    # Add authentication if required
    if [ "$auth_required" = "true" ]; then
        curl_cmd="$curl_cmd -b $COOKIE_JAR"
    fi
    
    # Add method and data
    if [ "$method" = "POST" ] || [ "$method" = "PUT" ] || [ "$method" = "PATCH" ]; then
        curl_cmd="$curl_cmd -X $method -H 'Content-Type: application/json'"
        if [ -n "$data" ]; then
            curl_cmd="$curl_cmd -d '$data'"
        fi
    else
        curl_cmd="$curl_cmd -X $method"
    fi
    
    # Execute request
    local response=$(eval "$curl_cmd '$BASE_URL$endpoint'")
    local status_code=$(echo "$response" | cut -d'|' -f1)
    local response_time=$(echo "$response" | cut -d'|' -f2)
    local response_time_ms=$(echo "$response_time * 1000" | bc -l | cut -d'.' -f1)
    
    # Get response body
    local response_body=""
    if [ -f "/tmp/response_body.json" ]; then
        response_body=$(cat /tmp/response_body.json)
    fi
    
    # Check result
    if [ "$status_code" = "$expected_status" ]; then
        success "$method $endpoint: $status_code (${response_time_ms}ms) - $description"
        add_test_result "$endpoint" "$method" "$status_code" "$expected_status" "$response_time_ms" "$description - SUCCESS"
    else
        error "$method $endpoint: Expected $expected_status, got $status_code (${response_time_ms}ms) - $description"
        error "Response: $response_body"
        add_test_result "$endpoint" "$method" "$status_code" "$expected_status" "$response_time_ms" "$description - FAILED: $response_body"
    fi
    
    # Performance check
    if [ "$response_time_ms" -gt 1000 ]; then
        warning "$method $endpoint: Slow response time ${response_time_ms}ms (>1000ms)"
    fi
}

# Initialize counters
TOTAL=0
PASSED=0
FAILED=0

# Start testing
log "=== Starting Comprehensive API Testing ==="
log "Base URL: $BASE_URL"
echo "" > "$LOG_FILE"

# 1. Authentication and Setup Tests
log "=== Phase 1: Authentication and Setup ==="

# Wait for rate limit to reset (login has 15-minute window, 5 attempts max)
log "Waiting 60 seconds for rate limit reset..."
sleep 60

# Initialize demo data
api_test "POST" "/api/init-demo-data" "200" '{}' "Initialize demo data" "false"

# Authentication tests - Test different roles
roles=("super-admin" "district-manager" "branch-manager" "care-coordinator" "caregiver" "family-member")

for role in "${roles[@]}"; do
    log "Testing authentication for role: $role"
    sleep 2 # Rate limiting protection
    
    # Login
    login_data="{\"username\":\"${role}@test.com\",\"password\":\"password\",\"role\":\"${role}\"}"
    api_test "POST" "/api/auth/login" "200" "$login_data" "Login as $role" "false"
    
    # Test authenticated endpoint
    api_test "GET" "/api/auth/me" "200" "" "Get current user info" "true"
    
    # Store this cookie jar for role-specific tests
    cp "$COOKIE_JAR" "/tmp/cookies_${role}.txt"
done

# 2. Dashboard and Metrics Tests
log "=== Phase 2: Dashboard and Metrics Testing ==="

# Use super-admin cookies for comprehensive testing
cp "/tmp/cookies_super-admin.txt" "$COOKIE_JAR"

# Dashboard endpoints
api_test "GET" "/api/dashboard/metrics" "200" "" "Get dashboard metrics"
api_test "GET" "/api/dashboard/recent-activities" "200" "" "Get recent activities"
api_test "GET" "/api/dashboard/urgent-alerts" "200" "" "Get urgent alerts"

# Role-specific metrics
metrics_endpoints=(
    "/api/nurse/metrics"
    "/api/carer/metrics"
    "/api/coordinator/metrics"
    "/api/admin/metrics"
    "/api/franchise/metrics"
    "/api/branch/metrics"
    "/api/district/metrics"
    "/api/family/metrics"
)

for endpoint in "${metrics_endpoints[@]}"; do
    api_test "GET" "$endpoint" "200" "" "Get role-specific metrics"
done

# 3. Client Management Tests
log "=== Phase 3: Client Management Testing ==="

# Client CRUD operations
api_test "GET" "/api/clients" "200" "" "Get all clients"

# Create a test client
client_data='{
    "fullName": "Test Client API",
    "email": "testclient@example.com",
    "phone": "1234567890",
    "address": "123 Test Street",
    "postcode": "12345",
    "dateOfBirth": "1950-01-01",
    "emergencyContactName": "Emergency Contact",
    "emergencyContactPhone": "0987654321"
}'
api_test "POST" "/api/clients" "201" "$client_data" "Create new client"

# If client creation successful, get the ID and test other operations
if [ -f "/tmp/response_body.json" ]; then
    client_id=$(jq -r '.id // empty' /tmp/response_body.json)
    if [ -n "$client_id" ] && [ "$client_id" != "null" ]; then
        api_test "GET" "/api/clients/$client_id" "200" "" "Get specific client"
        api_test "GET" "/api/clients/$client_id/care-plans" "200" "" "Get client care plans"
        api_test "GET" "/api/clients/$client_id/care-notes" "200" "" "Get client care notes"
        api_test "GET" "/api/clients/$client_id/packages" "200" "" "Get client packages"
    fi
fi

# 4. Forms Management Tests
log "=== Phase 4: Forms Management Testing ==="

api_test "GET" "/api/forms" "200" "" "Get all forms"
api_test "POST" "/api/forms/initialize" "200" "" "Initialize default forms"

# 5. Staff and Roster Management Tests
log "=== Phase 5: Staff and Roster Management Testing ==="

api_test "GET" "/api/staff" "200" "" "Get staff members"
api_test "GET" "/api/rosters" "200" "" "Get rosters"
api_test "GET" "/api/rosters/today" "200" "" "Get today's rosters"
api_test "GET" "/api/users" "200" "" "Get all users"

# 6. Geographic and Structure Tests
log "=== Phase 6: Geographic Data Testing ==="

api_test "GET" "/api/franchises" "200" "" "Get franchises"
api_test "GET" "/api/districts" "200" "" "Get districts"
api_test "GET" "/api/branches" "200" "" "Get branches"

# 7. Care Management Tests
log "=== Phase 7: Care Management Testing ==="

api_test "GET" "/api/care-packages" "200" "" "Get care packages"
api_test "GET" "/api/package-pricing" "200" "" "Get package pricing"
api_test "GET" "/api/incidents" "200" "" "Get incidents"

# 8. Analytics and Reporting Tests
log "=== Phase 8: Analytics and Reporting Testing ==="

analytics_endpoints=(
    "/api/analytics/revenue"
    "/api/analytics/service-utilization"
    "/api/analytics/client-analytics"
    "/api/analytics/staff-performance"
    "/api/analytics/medication-adherence"
    "/api/analytics/care-planning"
    "/api/analytics/packages"
    "/api/analytics/operational-kpis"
    "/api/analytics/real-time-alerts"
    "/api/analytics/operational-status"
)

for endpoint in "${analytics_endpoints[@]}"; do
    api_test "GET" "$endpoint" "200" "" "Get analytics data"
done

# 9. Security Tests
log "=== Phase 9: Security Testing ==="

# Test without authentication
api_test "GET" "/api/clients" "401" "" "Access protected endpoint without auth" "false"

# Test invalid token
echo "invalid_token" > /tmp/invalid_cookies.txt
api_test "GET" "/api/clients" "401" "" "Access with invalid token" "true"

# Test CSRF protection (should require CSRF token for state-changing operations)
rm -f "$COOKIE_JAR" # Remove auth cookies
api_test "POST" "/api/clients" "401" "$client_data" "POST without auth should fail" "false"

# Test input validation
invalid_client_data='{"fullName": ""}'
api_test "POST" "/api/clients" "400" "$invalid_client_data" "Invalid client data should fail"

# Test SQL injection attempts
api_test "GET" "/api/clients?id=1' OR '1'='1" "400" "" "SQL injection should be blocked"

# 10. Error Handling Tests
log "=== Phase 10: Error Handling Testing ==="

# Test non-existent endpoints
api_test "GET" "/api/nonexistent" "404" "" "Non-existent endpoint"

# Test invalid HTTP methods
api_test "DELETE" "/api/dashboard/metrics" "405" "" "Invalid method on protected endpoint"

# 11. Performance Tests
log "=== Phase 11: Performance Testing ==="

# Test concurrent requests (simplified)
log "Testing concurrent requests..."
start_time=$(date +%s)
for i in {1..5}; do
    api_test "GET" "/api/dashboard/metrics" "200" "" "Concurrent request $i" &
done
wait
end_time=$(date +%s)
duration=$((end_time - start_time))
log "Concurrent requests completed in ${duration} seconds"

# Generate final report
log "=== Testing Complete - Generating Report ==="

# Calculate summary
TOTAL=$(jq '.test_summary.total' "$RESULTS_FILE")
PASSED=$(jq '.test_summary.passed' "$RESULTS_FILE")
FAILED=$(jq '.test_summary.failed' "$RESULTS_FILE")
PASS_RATE=$(echo "scale=2; $PASSED * 100 / $TOTAL" | bc -l)

log "=== FINAL RESULTS ==="
log "Total Tests: $TOTAL"
log "Passed: $PASSED"
log "Failed: $FAILED"
log "Pass Rate: ${PASS_RATE}%"

# Show failed tests
if [ "$FAILED" -gt 0 ]; then
    error "Failed Tests:"
    jq -r '.tests[] | select(.result == "FAIL") | "\(.method) \(.endpoint): \(.message)"' "$RESULTS_FILE" | while read line; do
        error "  $line"
    done
fi

# Show performance warnings
log "Performance Analysis:"
jq -r '.tests[] | select(.response_time_ms > 1000) | "\(.method) \(.endpoint): \(.response_time_ms)ms"' "$RESULTS_FILE" | while read line; do
    warning "  Slow response: $line"
done

success "Testing complete! Detailed results saved to $RESULTS_FILE"
success "Test log saved to $LOG_FILE"

# Return appropriate exit code
if [ "$FAILED" -eq 0 ]; then
    exit 0
else
    exit 1
fi