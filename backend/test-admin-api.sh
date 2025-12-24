#!/bin/bash
# Test Admin Dashboard API Endpoints
# Make sure to set ADMIN_TOKEN and ADMIN_ID variables

API_URL="http://localhost:5000/api"
ADMIN_TOKEN="your_admin_token_here"  # Replace with actual admin token

echo "================================"
echo "Admin Dashboard API Tests"
echo "================================"
echo ""

# Test 1: Get Dashboard Stats
echo "1. Testing GET /admin/stats/dashboard"
curl -X GET "${API_URL}/admin/stats/dashboard" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  | jq .
echo ""
echo "---"
echo ""

# Test 2: Get All Recipes
echo "2. Testing GET /admin/recipes"
curl -X GET "${API_URL}/admin/recipes" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  | jq .
echo ""
echo "---"
echo ""

# Test 3: Get All Users
echo "3. Testing GET /admin/users"
curl -X GET "${API_URL}/admin/users" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  | jq .
echo ""
echo "---"
echo ""

# Test 4: Get All Chefs
echo "4. Testing GET /admin/chefs"
curl -X GET "${API_URL}/admin/chefs" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  | jq .
echo ""
echo "---"
echo ""

# Test 5: Search Users
echo "5. Testing GET /admin/search?query=test&type=users"
curl -X GET "${API_URL}/admin/search?query=test&type=users" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  | jq .
echo ""
echo "---"
echo ""

# Test 6: Search Recipes
echo "6. Testing GET /admin/search?query=pizza&type=recipes"
curl -X GET "${API_URL}/admin/search?query=pizza&type=recipes" \
  -H "Authorization: Bearer ${ADMIN_TOKEN}" \
  -H "Content-Type: application/json" \
  | jq .
echo ""
echo "---"
echo ""

echo "================================"
echo "Tests Complete!"
echo "================================"
echo ""
echo "Note: Replace ADMIN_TOKEN with your actual admin user's JWT token"
echo "You can get the token from localStorage after logging in as admin"
echo ""
echo "Optional Tests (uncomment and use specific IDs):"
echo "- Get Recipe Details: GET /admin/recipes/{recipe_id}"
echo "- Get User Details: GET /admin/users/{user_id}"
echo "- Get Chef Details: GET /admin/chefs/{chef_id}"
echo "- Update User Role: PUT /admin/users/{user_id}/role -d '{\"role\": \"chef\"}'"
echo "- Delete Recipe: DELETE /admin/recipes/{recipe_id}"
echo "- Delete User: DELETE /admin/users/{user_id}"
echo "- Delete Chef: DELETE /admin/chefs/{chef_id}"
