# Test Admin Dashboard API Endpoints
# Make sure to set $AdminToken variable with actual admin token

$ApiUrl = "http://localhost:5000/api"
$AdminToken = "your_admin_token_here"  # Replace with actual admin token
$Headers = @{
    "Authorization" = "Bearer $AdminToken"
    "Content-Type" = "application/json"
}

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Admin Dashboard API Tests" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Test 1: Get Dashboard Stats
Write-Host "1. Testing GET /admin/stats/dashboard" -ForegroundColor Yellow
try {
    $Response = Invoke-RestMethod -Uri "$ApiUrl/admin/stats/dashboard" -Headers $Headers
    Write-Host "✓ Success" -ForegroundColor Green
    Write-Host "Stats: $($Response.stats | ConvertTo-Json)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# Test 2: Get All Recipes
Write-Host "2. Testing GET /admin/recipes" -ForegroundColor Yellow
try {
    $Response = Invoke-RestMethod -Uri "$ApiUrl/admin/recipes" -Headers $Headers
    Write-Host "✓ Success" -ForegroundColor Green
    Write-Host "Total Recipes: $($Response.count)" -ForegroundColor Gray
    Write-Host "Sample Recipe: $($Response.recipes[0].title)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# Test 3: Get All Users
Write-Host "3. Testing GET /admin/users" -ForegroundColor Yellow
try {
    $Response = Invoke-RestMethod -Uri "$ApiUrl/admin/users" -Headers $Headers
    Write-Host "✓ Success" -ForegroundColor Green
    Write-Host "Total Users: $($Response.count)" -ForegroundColor Gray
    Write-Host "Sample User: $($Response.users[0].name)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# Test 4: Get All Chefs
Write-Host "4. Testing GET /admin/chefs" -ForegroundColor Yellow
try {
    $Response = Invoke-RestMethod -Uri "$ApiUrl/admin/chefs" -Headers $Headers
    Write-Host "✓ Success" -ForegroundColor Green
    Write-Host "Total Chefs: $($Response.count)" -ForegroundColor Gray
    if ($Response.chefs.Count -gt 0) {
        Write-Host "Sample Chef: $($Response.chefs[0].name)" -ForegroundColor Gray
    } else {
        Write-Host "No chefs found" -ForegroundColor Gray
    }
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# Test 5: Search Users
Write-Host "5. Testing GET /admin/search?query=test&type=users" -ForegroundColor Yellow
try {
    $Response = Invoke-RestMethod -Uri "$ApiUrl/admin/search?query=test&type=users" -Headers $Headers
    Write-Host "✓ Success" -ForegroundColor Green
    Write-Host "Results Found: $($Response.count)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

# Test 6: Search Recipes
Write-Host "6. Testing GET /admin/search?query=pizza&type=recipes" -ForegroundColor Yellow
try {
    $Response = Invoke-RestMethod -Uri "$ApiUrl/admin/search?query=pizza&type=recipes" -Headers $Headers
    Write-Host "✓ Success" -ForegroundColor Green
    Write-Host "Results Found: $($Response.count)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""
Write-Host "---" -ForegroundColor Gray
Write-Host ""

Write-Host "================================" -ForegroundColor Cyan
Write-Host "Tests Complete!" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Instructions:" -ForegroundColor Yellow
Write-Host "1. Replace `$AdminToken with your actual admin user's JWT token" -ForegroundColor Gray
Write-Host "2. Get the token from localStorage after logging in as admin" -ForegroundColor Gray
Write-Host "3. Copy the token value and paste it in the script" -ForegroundColor Gray
Write-Host ""
Write-Host "Optional Manual Tests:" -ForegroundColor Yellow
Write-Host "- Get Recipe Details: GET /admin/recipes/{recipe_id}" -ForegroundColor Gray
Write-Host "- Get User Details: GET /admin/users/{user_id}" -ForegroundColor Gray
Write-Host "- Get Chef Details: GET /admin/chefs/{chef_id}" -ForegroundColor Gray
Write-Host "- Update User Role: PUT /admin/users/{user_id}/role -Body '{\"role\": \"chef\"}'" -ForegroundColor Gray
Write-Host "- Delete Recipe: DELETE /admin/recipes/{recipe_id}" -ForegroundColor Gray
Write-Host "- Delete User: DELETE /admin/users/{user_id}" -ForegroundColor Gray
Write-Host "- Delete Chef: DELETE /admin/chefs/{chef_id}" -ForegroundColor Gray
