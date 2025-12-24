# PowerShell Test Script for Favorite Endpoint

Write-Host "`n🧪 Testing Favorite Endpoint`n" -ForegroundColor Cyan
Write-Host "=============================" -ForegroundColor Cyan

# Check if backend is running
Write-Host "`n1️⃣ Checking if backend is running..." -ForegroundColor Yellow
try {
  $response = Invoke-WebRequest -Uri "http://localhost:5000/api/recipes" -Method GET -ErrorAction Stop
  Write-Host "✅ Backend is running" -ForegroundColor Green
} catch {
  Write-Host "❌ Backend is not running on port 5000" -ForegroundColor Red
  Write-Host "   Please start backend with: npm start" -ForegroundColor Yellow
  exit 1
}

# Get recipes
Write-Host "`n2️⃣ Fetching recipes..." -ForegroundColor Yellow
try {
  $recipes = Invoke-WebRequest -Uri "http://localhost:5000/api/recipes" -Method GET | ConvertFrom-Json
  if ($recipes.Count -eq 0) {
    Write-Host "❌ No recipes found in database" -ForegroundColor Red
    Write-Host "   Please create test data with: node create-test-data.js" -ForegroundColor Yellow
    exit 1
  }
  $recipeId = $recipes[0]._id
  Write-Host "✅ Recipe ID: $recipeId" -ForegroundColor Green
} catch {
  Write-Host "❌ Error fetching recipes: $_" -ForegroundColor Red
  exit 1
}

# Create test user and token
Write-Host "`n3️⃣ Creating test token..." -ForegroundColor Yellow

$nodeCode = @"
const jwt = require('jsonwebtoken');
const User = require('./src/models/User');
const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/cooking_blog').then(async () => {
  const user = await User.findOne();
  if (!user) {
    console.log('null');
    process.exit();
  }
  const token = jwt.sign(
    { id: user._id }, 
    process.env.JWT_SECRET || 'your-secret-key', 
    { expiresIn: '7d' }
  );
  console.log(token);
  process.exit();
}).catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
"@

$token = & node -e $nodeCode 2>$null

if (-not $token -or $token -eq "null") {
  Write-Host "❌ No users found in database" -ForegroundColor Red
  Write-Host "   Please create test data with: node create-test-data.js" -ForegroundColor Yellow
  exit 1
}

Write-Host "✅ Token created: $($token.Substring(0, 30))..." -ForegroundColor Green

# Test the favorite endpoint
Write-Host "`n4️⃣ Testing favorite endpoint..." -ForegroundColor Yellow
Write-Host "   URL: POST http://localhost:5000/api/recipes/$recipeId/favorite" -ForegroundColor Gray
Write-Host "   Auth: Bearer $($token.Substring(0, 20))..." -ForegroundColor Gray

try {
  $headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
  }
  
  $response = Invoke-WebRequest -Uri "http://localhost:5000/api/recipes/$recipeId/favorite" `
    -Method POST `
    -Headers $headers `
    -Body '{}' `
    -UseBasicParsing
  
  Write-Host "`n✅ Response (Status: $($response.StatusCode)):" -ForegroundColor Green
  $response.Content | ConvertFrom-Json | ConvertTo-Json | Write-Host
  
} catch {
  Write-Host "`n❌ Error Response (Status: $($_.Exception.Response.StatusCode)):" -ForegroundColor Red
  
  try {
    $errorResponse = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($errorResponse)
    $body = $reader.ReadToEnd()
    $reader.Close()
    
    Write-Host $body -ForegroundColor Red
    $body | ConvertFrom-Json | ConvertTo-Json | Write-Host -ForegroundColor Red
  } catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
  }
}

Write-Host "`n" -ForegroundColor Cyan
