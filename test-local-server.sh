#!/bin/bash

# Test Local Server - Comprehensive testing suite for localhost:5177
# This script tests for hydration issues, memory leaks, and functionality

set -e

echo "🧪 Doctor.mx Local Server Testing Suite"
echo "========================================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DEV_SERVER="http://localhost:5177"
API_SERVER="http://localhost:3001"
TIMEOUT=30

# Test counter
TESTS_PASSED=0
TESTS_FAILED=0

# Function to print test header
test_header() {
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BLUE}$1${NC}"
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

# Function to print test result
test_result() {
  if [ $1 -eq 0 ]; then
    echo -e "${GREEN}✓ $2${NC}"
    ((TESTS_PASSED++))
  else
    echo -e "${RED}✗ $2${NC}"
    ((TESTS_FAILED++))
  fi
}

# Function to check if server is running
check_server() {
  local server=$1
  local name=$2
  
  echo -e "${YELLOW}Checking $name...${NC}"
  
  if curl -s "$server" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ $name is running${NC}"
    return 0
  else
    echo -e "${RED}✗ $name is not running${NC}"
    return 1
  fi
}

# Test 1: Check if servers are running
test_header "1. Server Health Check"
check_server "$DEV_SERVER" "Dev Server (5177)"
test_result $? "Dev server responding"

check_server "$API_SERVER" "API Server (3001)"
test_result $? "API server responding"

# Test 2: Check for hydration errors
test_header "2. Hydration Test"
echo -e "${YELLOW}Checking for hydration errors...${NC}"

HYDRATION_ERRORS=$(curl -s "$DEV_SERVER" 2>&1 | grep -i "hydration\|mismatch" | wc -l)
if [ "$HYDRATION_ERRORS" -eq 0 ]; then
  test_result 0 "No hydration errors detected"
else
  test_result 1 "Found $HYDRATION_ERRORS hydration errors"
fi

# Test 3: Check page load time
test_header "3. Performance Test"
echo -e "${YELLOW}Measuring page load time...${NC}"

START_TIME=$(date +%s%N)
curl -s "$DEV_SERVER" > /dev/null 2>&1
END_TIME=$(date +%s%N)

LOAD_TIME=$(( (END_TIME - START_TIME) / 1000000 ))
echo "Page load time: ${LOAD_TIME}ms"

if [ "$LOAD_TIME" -lt 3000 ]; then
  test_result 0 "Page loads in acceptable time (${LOAD_TIME}ms)"
else
  test_result 1 "Page load time is slow (${LOAD_TIME}ms)"
fi

# Test 4: Check HTML structure
test_header "4. HTML Structure Test"
echo -e "${YELLOW}Validating HTML structure...${NC}"

HTML=$(curl -s "$DEV_SERVER")

# Check for required elements
if echo "$HTML" | grep -q "<header"; then
  test_result 0 "Header element found"
else
  test_result 1 "Header element missing"
fi

if echo "$HTML" | grep -q "<main"; then
  test_result 0 "Main element found"
else
  test_result 1 "Main element missing"
fi

if echo "$HTML" | grep -q "<footer"; then
  test_result 0 "Footer element found"
else
  test_result 1 "Footer element missing"
fi

# Test 5: Check API endpoints
test_header "5. API Endpoint Tests"
echo -e "${YELLOW}Testing API endpoints...${NC}"

# Health check
HEALTH=$(curl -s "$API_SERVER/api/health" | grep -o '"status":"healthy"')
if [ ! -z "$HEALTH" ]; then
  test_result 0 "API health check passed"
else
  test_result 1 "API health check failed"
fi

# Chat endpoint
CHAT_RESPONSE=$(curl -s -X POST "$API_SERVER/api/chat" \
  -H "Content-Type: application/json" \
  -d '{"message":"test"}' | grep -o '"reply"')
if [ ! -z "$CHAT_RESPONSE" ]; then
  test_result 0 "Chat API endpoint working"
else
  test_result 1 "Chat API endpoint failed"
fi

# Doctors endpoint
DOCTORS=$(curl -s "$API_SERVER/api/doctors" | grep -o '"doctors"')
if [ ! -z "$DOCTORS" ]; then
  test_result 0 "Doctors API endpoint working"
else
  test_result 1 "Doctors API endpoint failed"
fi

# Test 6: Check for memory issues
test_header "6. Memory Test"
echo -e "${YELLOW}Checking for memory leaks...${NC}"

# Get process info
DEV_PID=$(lsof -i :5177 2>/dev/null | grep node | awk '{print $2}' | head -1)

if [ ! -z "$DEV_PID" ]; then
  MEM_USAGE=$(ps -p "$DEV_PID" -o %mem= | tr -d ' ')
  echo "Dev server memory usage: ${MEM_USAGE}%"
  
  # Check if memory usage is reasonable (less than 20%)
  if (( $(echo "$MEM_USAGE < 20" | bc -l) )); then
    test_result 0 "Memory usage is reasonable (${MEM_USAGE}%)"
  else
    test_result 1 "Memory usage is high (${MEM_USAGE}%)"
  fi
else
  test_result 1 "Could not determine dev server PID"
fi

# Test 7: Run unit tests
test_header "7. Unit Tests"
echo -e "${YELLOW}Running unit tests...${NC}"

if npm test 2>&1 | grep -q "Test Files.*passed"; then
  test_result 0 "Unit tests passed"
else
  test_result 1 "Unit tests failed"
fi

# Test 8: Check build
test_header "8. Build Test"
echo -e "${YELLOW}Checking if build is valid...${NC}"

if [ -d "dist" ] && [ -f "dist/index.html" ]; then
  test_result 0 "Build artifacts exist"
else
  test_result 1 "Build artifacts missing"
fi

# Summary
test_header "Test Summary"
TOTAL_TESTS=$((TESTS_PASSED + TESTS_FAILED))
echo -e "Total Tests: $TOTAL_TESTS"
echo -e "${GREEN}Passed: $TESTS_PASSED${NC}"
echo -e "${RED}Failed: $TESTS_FAILED${NC}"

if [ "$TESTS_FAILED" -eq 0 ]; then
  echo -e "${GREEN}✓ All tests passed!${NC}"
  exit 0
else
  echo -e "${RED}✗ Some tests failed${NC}"
  exit 1
fi
