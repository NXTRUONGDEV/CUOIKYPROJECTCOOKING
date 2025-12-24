#!/bin/bash
# Simple curl test for favorite endpoint

echo "🧪 Testing Favorite Endpoint with cURL"
echo "======================================="
echo ""

# Check if backend is running
echo "1️⃣ Checking if backend is running..."
if ! curl -s http://localhost:5000/api/recipes > /dev/null 2>&1; then
  echo "❌ Backend is not running on port 5000"
  echo "   Please start backend with: npm start"
  exit 1
fi
echo "✅ Backend is running"
echo ""

# Get first recipe ID from database
echo "2️⃣ Fetching first recipe..."
RECIPE_ID=$(curl -s http://localhost:5000/api/recipes | jq -r '.[0]._id')
if [ -z "$RECIPE_ID" ] || [ "$RECIPE_ID" = "null" ]; then
  echo "❌ No recipes found in database"
  echo "   Please create test data with: node create-test-data.js"
  exit 1
fi
echo "✅ Recipe ID: $RECIPE_ID"
echo ""

# Get first user ID from database via Node
echo "3️⃣ Creating test token..."
TOKEN=$(node -e "
const jwt = require('jsonwebtoken');
const User = require('./src/models/User');
const mongoose = require('mongoose');
mongoose.connect('mongodb://localhost:27017/cooking_blog');
setTimeout(async () => {
  const user = await User.findOne();
  if (!user) {
    console.log('null');
    process.exit();
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '7d' });
  console.log(token);
  process.exit();
}, 500);
")

if [ "$TOKEN" = "null" ] || [ -z "$TOKEN" ]; then
  echo "❌ No users found in database"
  echo "   Please create test data with: node create-test-data.js"
  exit 1
fi
echo "✅ Token created: ${TOKEN:0:30}..."
echo ""

# Test the favorite endpoint
echo "4️⃣ Testing favorite endpoint..."
echo "   URL: POST http://localhost:5000/api/recipes/$RECIPE_ID/favorite"
echo "   Auth: Bearer $TOKEN"
echo ""

RESPONSE=$(curl -s -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}' \
  http://localhost:5000/api/recipes/$RECIPE_ID/favorite)

echo "Response:"
echo "$RESPONSE" | jq . 2>/dev/null || echo "$RESPONSE"
echo ""

# Check if response has errors
if echo "$RESPONSE" | grep -q "error\|Error\|ERROR"; then
  echo "❌ Error in response!"
else
  echo "✅ Request completed!"
fi
