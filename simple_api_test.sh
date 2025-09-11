#!/bin/bash

# Simple API Testing Script for In-Home Care CMS
BASE_URL="http://localhost:5000"
RESULTS_FILE="/tmp/api_simple_results.txt"

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

log() {
    echo -e "${BLUE}[$(date '+%H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}[PASS]${NC} $1" | tee -a "$RESULTS_FILE"
}

error() {
    echo -e "${RED}[FAIL]${NC} $1" | tee -a "$RESULTS_FILE"
}

warning() {
    echo -e "${YELLOW}[WARN]${NC} $1" | tee -a "$RESULTS_FILE"
}

# Simple test function
test_endpoint() {
    local method="$1"
    local endpoint="$2"
    local expected_status="$3"
    local description="$4"
    local data="${5:-}"
    
    log "Testing: $method $endpoint - $description"
    
    local cmd="curl -s -w '%{http_code}' -o /tmp/response.json"
    
    if [ "$method" = "POST" ] && [ -n "$data" ]; then
        cmd="$cmd -X POST -H 'Content-Type: application/json' -d '$data'"
    elif [ "$method" = "POST" ]; then
        cmd="$cmd -X POST -H 'Content-Type: application/json' -d '{}'"
    else
        cmd="$cmd -X $method"
    fi
    
    local status=$(eval "$cmd '$BASE_URL$endpoint'")
    
    if [ "$status" = "$expected_status" ]; then
        success "$method $endpoint: $status - $description"
        return 0
    else
        error "$method $endpoint: Expected $expected_status, got $status - $description"
        if [ -f "/tmp/response.json" ]; then
            error "Response: $(cat /tmp/response.json)"
        fi
        return 1
    fi
}

# Initialize results
echo "=== API Testing Results $(date) ===" > "$RESULTS_FILE"
echo "" >> "$RESULTS_FILE"

TOTAL=0
PASSED=0

run_test() {
    ((TOTAL++))
    if test_endpoint "$@"; then
        ((PASSED++))
    fi
}

log "=== Starting Simple API Testing ==="

# Phase 1: Basic Setup and Authentication
log "=== Phase 1: Setup and Auth ==="
run_test "POST" "/api/init-demo-data" "200" "Initialize demo data"

# Phase 2: Authentication Testing
log "=== Phase 2: Authentication ==="
# Test login with different roles
run_test "POST" "/api/auth/login" "200" "Login as super-admin" '{"username":"admin@test.com","password":"password","role":"super-admin"}'
run_test "POST" "/api/auth/login" "200" "Login as district-manager" '{"username":"district@test.com","password":"password","role":"district-manager"}'

# Phase 3: Dashboard Endpoints
log "=== Phase 3: Dashboard Tests ==="
run_test "GET" "/api/dashboard/metrics" "200" "Get dashboard metrics"
run_test "GET" "/api/nurse/metrics" "200" "Get nurse metrics"
run_test "GET" "/api/carer/metrics" "200" "Get carer metrics"
run_test "GET" "/api/coordinator/metrics" "200" "Get coordinator metrics"
run_test "GET" "/api/admin/metrics" "200" "Get admin metrics"
run_test "GET" "/api/franchise/metrics" "200" "Get franchise metrics"
run_test "GET" "/api/branch/metrics" "200" "Get branch metrics"
run_test "GET" "/api/district/metrics" "200" "Get district metrics"
run_test "GET" "/api/family/metrics" "200" "Get family metrics"

# Phase 4: Core Business Endpoints
log "=== Phase 4: Core Business ==="
run_test "GET" "/api/clients" "200" "Get all clients"
run_test "GET" "/api/staff" "200" "Get staff members"
run_test "GET" "/api/rosters" "200" "Get rosters"
run_test "GET" "/api/rosters/today" "200" "Get today's rosters"
run_test "GET" "/api/forms" "200" "Get all forms"
run_test "GET" "/api/care-packages" "200" "Get care packages"

# Phase 5: Geographic Data
log "=== Phase 5: Geographic Data ==="
run_test "GET" "/api/franchises" "200" "Get franchises"
run_test "GET" "/api/districts" "200" "Get districts"
run_test "GET" "/api/branches" "200" "Get branches"

# Phase 6: Analytics Endpoints
log "=== Phase 6: Analytics ==="
run_test "GET" "/api/analytics/revenue" "200" "Get revenue analytics"
run_test "GET" "/api/analytics/service-utilization" "200" "Get service utilization"
run_test "GET" "/api/analytics/client-analytics" "200" "Get client analytics"
run_test "GET" "/api/analytics/staff-performance" "200" "Get staff performance"

# Phase 7: Security Tests
log "=== Phase 7: Security Tests ==="
run_test "GET" "/api/nonexistent" "404" "Non-existent endpoint"
run_test "GET" "/api/clients?search='; DROP TABLE clients;--" "400" "SQL injection test"

# Phase 8: Error Handling
log "=== Phase 8: Error Handling ==="
run_test "POST" "/api/clients" "400" "Invalid client data" '{"fullName":""}'

# Generate Summary
log "=== Testing Complete ==="
PASS_RATE=$(( PASSED * 100 / TOTAL ))

echo "" >> "$RESULTS_FILE"
echo "=== SUMMARY ===" >> "$RESULTS_FILE"
echo "Total Tests: $TOTAL" >> "$RESULTS_FILE"
echo "Passed: $PASSED" >> "$RESULTS_FILE"
echo "Failed: $(( TOTAL - PASSED ))" >> "$RESULTS_FILE"
echo "Pass Rate: ${PASS_RATE}%" >> "$RESULTS_FILE"

log "Total Tests: $TOTAL"
log "Passed: $PASSED"
log "Failed: $(( TOTAL - PASSED ))"
log "Pass Rate: ${PASS_RATE}%"

success "Results saved to $RESULTS_FILE"

if [ $PASSED -eq $TOTAL ]; then
    exit 0
else
    exit 1
fi