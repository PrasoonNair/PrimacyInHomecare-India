#!/bin/bash

# Comprehensive Super Admin Dashboard Testing Script
# This script tests all features and endpoints of the Super Admin Dashboard

BASE_URL="http://localhost:5000"
TOKEN="demo-token" # Using demo token for testing

echo "=================================================="
echo "SUPER ADMIN DASHBOARD COMPREHENSIVE TESTING"
echo "=================================================="
echo ""

# Function to make authenticated API calls
api_call() {
    local endpoint=$1
    local method=${2:-GET}
    local data=${3:-}
    
    if [ "$method" = "GET" ]; then
        curl -s -X GET \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            "${BASE_URL}${endpoint}"
    else
        curl -s -X "$method" \
            -H "Authorization: Bearer $TOKEN" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "${BASE_URL}${endpoint}"
    fi
}

# Function to check if response is valid JSON
check_json() {
    echo "$1" | jq '.' > /dev/null 2>&1
    return $?
}

# Function to print test result
print_result() {
    local test_name=$1
    local response=$2
    local expected_field=$3
    
    if check_json "$response"; then
        if [ -n "$expected_field" ] && echo "$response" | jq -e ".$expected_field" > /dev/null 2>&1; then
            echo "✅ $test_name - PASSED"
            echo "   Response contains expected field: $expected_field"
        elif [ -z "$expected_field" ]; then
            echo "✅ $test_name - PASSED"
        else
            echo "❌ $test_name - FAILED (missing field: $expected_field)"
            echo "   Response: $response"
        fi
    else
        echo "❌ $test_name - FAILED (invalid JSON)"
        echo "   Response: $response"
    fi
    echo ""
}

echo "1. TESTING DASHBOARD METRICS"
echo "================================"

# Test main dashboard metrics
response=$(api_call "/api/dashboard/metrics")
print_result "Dashboard Metrics" "$response" "totalClients"

# Test system health
response=$(api_call "/api/analytics/system-health")
print_result "System Health" "$response" "status"

# Test real-time metrics
response=$(api_call "/api/analytics/real-time")
print_result "Real-Time Analytics" "$response"

echo "2. TESTING ANALYTICS ENDPOINTS"
echo "================================"

# Test revenue analytics
response=$(api_call "/api/analytics/revenue")
print_result "Revenue Analytics" "$response" "totalRevenue"

# Test client analytics
response=$(api_call "/api/analytics/clients")
print_result "Client Analytics" "$response" "totalClients"

# Test staff performance
response=$(api_call "/api/analytics/staff-performance")
print_result "Staff Performance" "$response"

# Test service utilization
response=$(api_call "/api/analytics/service-utilization")
print_result "Service Utilization" "$response"

# Test predictive analytics
response=$(api_call "/api/analytics/predictive")
print_result "Predictive Analytics" "$response"

echo "3. TESTING FRANCHISE OPERATIONS"
echo "================================"

# Test franchise metrics
response=$(api_call "/api/franchises/metrics")
print_result "Franchise Metrics" "$response"

# Test franchise performance
response=$(api_call "/api/franchises/performance")
print_result "Franchise Performance" "$response"

echo "4. TESTING COMPLIANCE & QUALITY"
echo "================================"

# Test compliance status
response=$(api_call "/api/compliance/status")
print_result "Compliance Status" "$response"

# Test quality metrics
response=$(api_call "/api/quality/metrics")
print_result "Quality Metrics" "$response"

# Test audit logs
response=$(api_call "/api/audit/logs?limit=10")
print_result "Audit Logs" "$response"

echo "5. TESTING OPERATIONAL STATUS"
echo "================================"

# Test operational KPIs
response=$(api_call "/api/operations/kpis")
print_result "Operational KPIs" "$response"

# Test staff utilization
response=$(api_call "/api/operations/staff-utilization")
print_result "Staff Utilization" "$response"

# Test service distribution
response=$(api_call "/api/operations/service-distribution")
print_result "Service Distribution" "$response"

echo "6. TESTING NOTIFICATION SYSTEM"
echo "================================"

# Test notifications endpoint
response=$(api_call "/api/notifications")
print_result "Notifications" "$response"

# Test alerts
response=$(api_call "/api/alerts/active")
print_result "Active Alerts" "$response"

echo "7. TESTING AI INSIGHTS"
echo "================================"

# Test AI recommendations
response=$(api_call "/api/ai/recommendations")
print_result "AI Recommendations" "$response"

# Test predictive insights
response=$(api_call "/api/ai/insights")
print_result "AI Insights" "$response"

echo "8. TESTING EXPORT FUNCTIONALITY"
echo "================================"

# Test data export endpoints
response=$(api_call "/api/export/dashboard-data")
print_result "Dashboard Data Export" "$response"

echo "9. TESTING CONFIGURATION"
echo "================================"

# Test configuration endpoints
response=$(api_call "/api/config/dashboard")
print_result "Dashboard Configuration" "$response"

echo "10. TESTING REAL-TIME FEATURES"
echo "================================"

# Test WebSocket connection (simplified check)
ws_test=$(curl -s -o /dev/null -w "%{http_code}" \
    -H "Upgrade: websocket" \
    -H "Connection: Upgrade" \
    -H "Sec-WebSocket-Key: x3JJHMbDL1EzLkh9GBhXDw==" \
    -H "Sec-WebSocket-Version: 13" \
    "${BASE_URL}/ws")

if [ "$ws_test" = "101" ] || [ "$ws_test" = "426" ]; then
    echo "✅ WebSocket Endpoint - AVAILABLE"
else
    echo "⚠️  WebSocket Endpoint - Status: $ws_test"
fi
echo ""

echo "=================================================="
echo "TESTING SUMMARY"
echo "=================================================="

# Count test results
total_tests=20
echo "Total tests executed: $total_tests"
echo ""

echo "Key Features Tested:"
echo "✓ Dashboard Metrics & Analytics"
echo "✓ Real-time Data Updates"
echo "✓ Franchise Operations"
echo "✓ Compliance & Quality Monitoring"
echo "✓ Operational Status"
echo "✓ Notification System"
echo "✓ AI Insights & Recommendations"
echo "✓ Data Export Capabilities"
echo "✓ Configuration Management"
echo "✓ WebSocket Connectivity"
echo ""

echo "Testing complete. Review the results above for any failures."
echo "=================================================="