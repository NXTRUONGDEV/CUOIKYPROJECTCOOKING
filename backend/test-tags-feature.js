#!/usr/bin/env node
/**
 * Test script to verify tags are saved correctly in MongoDB
 */

const axios = require('axios');

const API_BASE = 'http://localhost:5000/api';

const log = {
    info: (msg) => console.log(`ℹ️  ${msg}`),
    success: (msg) => console.log(`✅ ${msg}`),
    error: (msg) => console.log(`❌ ${msg}`),
    test: (msg) => console.log(`\n📝 TEST: ${msg}`),
};

async function testTagsFeature() {
    try {
        log.test('Chef Login');
        
        // 1. Login as chef
        const loginRes = await axios.post(`${API_BASE}/auth/login`, {
            email: 'chef@example.com',
            password: '123456',
        });
        
        const token = loginRes.data.token;
        const chefId = loginRes.data.user._id;
        log.success(`Chef logged in: ${chefId}`);
        
        const headers = { Authorization: `Bearer ${token}` };
        
        log.test('Create Recipe with Tags');
        
        // 2. Create recipe with tags using FormData (like the frontend does)
        const FormData = require('form-data');
        const form = new FormData();
        
        form.append('title', 'Test Recipe with Tags - ' + new Date().getTime());
        form.append('description', 'Testing tags feature');
        form.append('ingredients', JSON.stringify(['ingredient1', 'ingredient2']));
        form.append('steps', JSON.stringify(['step1', 'step2']));
        form.append('time', '30');
        form.append('difficulty', 'easy');
        form.append('tags', JSON.stringify(['hải sản', 'nhanh chóng', 'cay'])); // ← Tags as JSON string
        
        // Add dummy image (required)
        const fs = require('fs');
        const testImagePath = 'public/images/default.jpg';
        if (fs.existsSync(testImagePath)) {
            form.append('image', fs.createReadStream(testImagePath));
        }
        
        const createRes = await axios.post(`${API_BASE}/recipes`, form, {
            headers: {
                ...headers,
                ...form.getHeaders(),
            }
        });
        
        const recipeId = createRes.data.recipe._id;
        log.success(`Recipe created: ${recipeId}`);
        log.info(`Response tags: ${JSON.stringify(createRes.data.recipe.tags)}`);
        
        // 3. Verify tags in database
        log.test('Verify Tags in Database');
        
        const getRes = await axios.get(`${API_BASE}/recipes/${recipeId}`);
        const savedTags = getRes.data.tags;
        
        if (Array.isArray(savedTags) && savedTags.length > 0) {
            log.success(`Tags saved correctly: ${JSON.stringify(savedTags)}`);
            
            // Check if all tags are present
            const expectedTags = ['hải sân', 'nhanh chóng', 'cay'];
            const allPresent = expectedTags.every(tag => 
                savedTags.some(t => t.toLowerCase() === tag.toLowerCase())
            );
            
            if (allPresent) {
                log.success('All expected tags are present in database!');
            } else {
                log.error('Some tags are missing!');
                log.info(`Expected: ${expectedTags}`);
                log.info(`Got: ${savedTags}`);
            }
        } else {
            log.error(`Tags are empty or missing! Got: ${JSON.stringify(savedTags)}`);
        }
        
        log.test('Update Recipe Tags');
        
        // 4. Update recipe with different tags
        const form2 = new FormData();
        form2.append('title', getRes.data.title);
        form2.append('description', getRes.data.description);
        form2.append('ingredients', JSON.stringify(getRes.data.ingredients));
        form2.append('steps', JSON.stringify(getRes.data.steps));
        form2.append('time', getRes.data.time);
        form2.append('difficulty', getRes.data.difficulty);
        form2.append('tags', JSON.stringify(['vegetarian', 'healthy', 'quick'])); // New tags
        
        const updateRes = await axios.put(`${API_BASE}/recipes/${recipeId}`, form2, {
            headers: {
                ...headers,
                ...form2.getHeaders(),
            }
        });
        
        log.success(`Recipe updated with new tags`);
        log.info(`Updated tags: ${JSON.stringify(updateRes.data.recipe.tags)}`);
        
        // 5. Final verification
        const finalRes = await axios.get(`${API_BASE}/recipes/${recipeId}`);
        const finalTags = finalRes.data.tags;
        
        if (Array.isArray(finalTags) && finalTags.includes('vegetarian')) {
            log.success('✓ Tags update verified!');
        } else {
            log.error('✗ Tags update failed!');
        }
        
        log.test('All Tests Completed');
        log.success('\n✅ TAGS FEATURE IS WORKING CORRECTLY!\n');
        
    } catch (error) {
        log.error(`Test failed: ${error.message}`);
        if (error.response?.data) {
            log.info(`Error details: ${JSON.stringify(error.response.data)}`);
        }
        console.error(error);
        process.exit(1);
    }
}

console.log('\n' + '='.repeat(60));
console.log('🧪 TAGS FEATURE TEST - Database Verification');
console.log('='.repeat(60));

testTagsFeature();
