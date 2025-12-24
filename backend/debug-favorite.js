#!/usr/bin/env node

/**
 * Debug Favorite Button Functionality
 * Tests the complete favorite flow from database to API
 */

const mongoose = require('mongoose');
const axios = require('axios');
const jwt = require('jsonwebtoken');
const User = require('./src/models/User');
const Recipe = require('./src/models/Recipe');

const MONGODB_URL = 'mongodb://localhost:27017/cooking_blog';
const API_BASE_URL = 'http://localhost:5000/api';
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

let testUserId = null;
let testRecipeId = null;
let testToken = null;

async function connect() {
  try {
    await mongoose.connect(MONGODB_URL);
    console.log('✅ Connected to MongoDB');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  }
}

async function createTestData() {
  try {
    console.log('\n📝 Creating test data...');
    
    // Clear old data
    await User.deleteMany({});
    await Recipe.deleteMany({});
    console.log('  🗑️  Cleared old data');
    
    // Create user
    const user = await User.create({
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'hashed_password',
      role: 'user',
      favorites: []
    });
    testUserId = user._id.toString();
    console.log(`  ✅ Created user: ${testUserId}`);
    
    // Create recipe
    const recipe = await Recipe.create({
      title: 'Test Recipe',
      description: 'Test recipe for debugging',
      ingredients: ['Ingredient 1', 'Ingredient 2'],
      steps: ['Step 1', 'Step 2'],
      image: '/images/test.jpg',
      time: 30,
      difficulty: 'easy',
      author: testUserId
    });
    testRecipeId = recipe._id.toString();
    console.log(`  ✅ Created recipe: ${testRecipeId}`);
    
    // Create JWT token
    testToken = jwt.sign(
      { id: testUserId },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    console.log(`  ✅ Created token: ${testToken.substring(0, 20)}...`);
    
  } catch (err) {
    console.error('❌ Error creating test data:', err.message);
    process.exit(1);
  }
}

async function testDatabaseOperations() {
  try {
    console.log('\n📊 Testing database operations...');
    
    // Test 1: Fetch user
    const user = await User.findById(testUserId);
    console.log(`  ✅ User found: ${user.name}`);
    console.log(`     Favorites: ${JSON.stringify(user.favorites)}`);
    
    // Test 2: Fetch recipe
    const recipe = await Recipe.findById(testRecipeId);
    console.log(`  ✅ Recipe found: ${recipe.title}`);
    
    // Test 3: Update favorites
    user.favorites = [testRecipeId];
    await user.save();
    console.log(`  ✅ Added favorite to database`);
    
    // Test 4: Verify update
    const updatedUser = await User.findById(testUserId);
    console.log(`     Updated favorites: ${JSON.stringify(updatedUser.favorites)}`);
    
  } catch (err) {
    console.error('❌ Database operation failed:', err.message, err.stack);
    process.exit(1);
  }
}

async function testAPIEndpoints() {
  try {
    console.log('\n🌐 Testing API endpoints...');
    
    const headers = {
      Authorization: `Bearer ${testToken}`,
      'Content-Type': 'application/json'
    };
    
    // Test 1: Add favorite
    console.log(`\n  Testing: POST /api/recipes/${testRecipeId}/favorite`);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/recipes/${testRecipeId}/favorite`,
        {},
        { headers }
      );
      console.log(`  ✅ Response status: ${response.status}`);
      console.log(`  ✅ Response data:`, response.data);
    } catch (err) {
      console.error(`  ❌ API Error: ${err.response?.status} - ${err.response?.data?.message}`);
      console.error(`     Full error:`, err.response?.data);
    }
    
    // Test 2: Check favorite
    console.log(`\n  Testing: GET /api/recipes/check/${testRecipeId}/favorite`);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/recipes/check/${testRecipeId}/favorite`,
        { headers }
      );
      console.log(`  ✅ Response status: ${response.status}`);
      console.log(`  ✅ Response data:`, response.data);
    } catch (err) {
      console.error(`  ❌ API Error: ${err.response?.status}`);
    }
    
    // Test 3: Get favorites
    console.log(`\n  Testing: GET /api/recipes/favorites`);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/recipes/favorites`,
        { headers }
      );
      console.log(`  ✅ Response status: ${response.status}`);
      console.log(`  ✅ Favorites count: ${response.data.length}`);
    } catch (err) {
      console.error(`  ❌ API Error: ${err.response?.status}`);
    }
    
  } catch (err) {
    console.error('❌ API test failed:', err.message);
  }
}

async function testToggleFavorite() {
  try {
    console.log('\n🔄 Testing favorite toggle...');
    
    const headers = {
      Authorization: `Bearer ${testToken}`,
      'Content-Type': 'application/json'
    };
    
    // First toggle (add)
    console.log(`  Toggle 1 (add):`);
    let response = await axios.post(
      `${API_BASE_URL}/recipes/${testRecipeId}/favorite`,
      {},
      { headers }
    );
    console.log(`    Liked: ${response.data.liked}, Message: ${response.data.message}`);
    
    // Second toggle (remove)
    console.log(`  Toggle 2 (remove):`);
    response = await axios.post(
      `${API_BASE_URL}/recipes/${testRecipeId}/favorite`,
      {},
      { headers }
    );
    console.log(`    Liked: ${response.data.liked}, Message: ${response.data.message}`);
    
    // Third toggle (add again)
    console.log(`  Toggle 3 (add):`);
    response = await axios.post(
      `${API_BASE_URL}/recipes/${testRecipeId}/favorite`,
      {},
      { headers }
    );
    console.log(`    Liked: ${response.data.liked}, Message: ${response.data.message}`);
    
    // Verify in database
    const user = await User.findById(testUserId);
    console.log(`  ✅ Final state - Favorites count: ${user.favorites.length}`);
    
  } catch (err) {
    console.error('❌ Toggle test failed:', err.message);
    if (err.response) {
      console.error('   Status:', err.response.status);
      console.error('   Data:', err.response.data);
    }
  }
}

async function run() {
  try {
    console.log('🔧 FAVORITE BUTTON DEBUG TEST');
    console.log('================================\n');
    
    await connect();
    await createTestData();
    await testDatabaseOperations();
    await testAPIEndpoints();
    await testToggleFavorite();
    
    console.log('\n✨ All tests completed!');
    console.log('\n📋 Summary:');
    console.log(`   Test User ID: ${testUserId}`);
    console.log(`   Test Recipe ID: ${testRecipeId}`);
    console.log(`   Test Token: ${testToken.substring(0, 30)}...`);
    
  } catch (err) {
    console.error('❌ Test suite failed:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n✅ Disconnected from MongoDB');
  }
}

run();
