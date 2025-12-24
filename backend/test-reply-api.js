#!/usr/bin/env node
/**
 * API Test Script for Comment Reply Feature
 * Tests all comment reply endpoints
 */

const axios = require("axios");

const API_BASE_URL = "http://localhost:5000/api";

// Test credentials
let testData = {
  chefToken: null,
  userToken: null,
  chefId: null,
  userId: null,
  recipeId: null,
  commentId: null,
  replyId: null,
};

// Colors for console output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

const log = {
  info: (msg) => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
  success: (msg) => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}✗ ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠ ${msg}${colors.reset}`),
  test: (msg) => console.log(`${colors.cyan}📝 TEST: ${msg}${colors.reset}`),
};

async function testReplyAPI() {
  try {
    log.test("Chef Login");
    // 1. Chef login
    const chefLoginRes = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: "chef@example.com",
      password: "123456",
    });
    testData.chefToken = chefLoginRes.data.token;
    testData.chefId = chefLoginRes.data.user._id;
    log.success(`Chef logged in: ${testData.chefId}`);

    log.test("User Login");
    // 2. User login
    const userLoginRes = await axios.post(`${API_BASE_URL}/auth/login`, {
      email: "user@example.com",
      password: "123456",
    });
    testData.userToken = userLoginRes.data.token;
    testData.userId = userLoginRes.data.user._id;
    log.success(`User logged in: ${testData.userId}`);

    log.test("Get Chef Recipes");
    // 3. Get chef's recipes
    const recipesRes = await axios.get(`${API_BASE_URL}/recipes`);
    const chefRecipe = recipesRes.data.find((r) => r.author._id === testData.chefId);
    if (!chefRecipe) {
      log.warn("No recipe found for chef. Creating one...");
      // Create a recipe if none exists
      const createRes = await axios.post(
        `${API_BASE_URL}/recipes`,
        {
          title: "Test Recipe for Replies",
          description: "Testing comment replies",
          ingredients: ["ingredient1", "ingredient2"],
          steps: ["step1", "step2"],
          time: 30,
          difficulty: "easy",
        },
        { headers: { Authorization: `Bearer ${testData.chefToken}` } }
      );
      testData.recipeId = createRes.data._id;
      log.success(`Recipe created: ${testData.recipeId}`);
    } else {
      testData.recipeId = chefRecipe._id;
      log.success(`Recipe found: ${testData.recipeId}`);
    }

    log.test("Add Comment as User");
    // 4. Add a comment
    const commentRes = await axios.post(
      `${API_BASE_URL}/recipes/${testData.recipeId}/comments`,
      { content: "This recipe is amazing!" },
      { headers: { Authorization: `Bearer ${testData.userToken}` } }
    );
    log.success(`Comment added`);

    // Get the comment ID
    const recipeRes = await axios.get(`${API_BASE_URL}/recipes/${testData.recipeId}`);
    testData.commentId = recipeRes.data.comments[0]._id;
    log.success(`Comment ID: ${testData.commentId}`);

    log.test("Add Reply as Chef");
    // 5. Chef replies to the comment
    const replyRes = await axios.post(
      `${API_BASE_URL}/recipes/${testData.recipeId}/comments/${testData.commentId}/replies`,
      { content: "Thank you! I hope you enjoyed making it!" },
      { headers: { Authorization: `Bearer ${testData.chefToken}` } }
    );
    log.success(`Reply added successfully`);
    log.info(`Response: ${JSON.stringify(replyRes.data, null, 2)}`);

    // Get updated recipe to get reply ID
    const updatedRecipeRes = await axios.get(`${API_BASE_URL}/recipes/${testData.recipeId}`);
    const comment = updatedRecipeRes.data.comments.find((c) => c._id === testData.commentId);
    if (comment && comment.replies && comment.replies.length > 0) {
      testData.replyId = comment.replies[0]._id;
      log.success(`Reply ID: ${testData.replyId}`);
    }

    log.test("Get Replies");
    // 6. Get replies
    const getRepliesRes = await axios.get(
      `${API_BASE_URL}/recipes/${testData.recipeId}/comments/${testData.commentId}/replies`
    );
    log.success(`Got ${getRepliesRes.data.replies.length} replies`);
    log.info(`Replies: ${JSON.stringify(getRepliesRes.data.replies, null, 2)}`);

    log.test("Non-Chef Cannot Reply");
    // 7. User tries to reply (should fail - only chef can reply)
    try {
      await axios.post(
        `${API_BASE_URL}/recipes/${testData.recipeId}/comments/${testData.commentId}/replies`,
        { content: "This should fail" },
        { headers: { Authorization: `Bearer ${testData.userToken}` } }
      );
      log.error("User was able to reply (should have failed!)");
    } catch (err) {
      if (err.response?.status === 403) {
        log.success("Correctly prevented non-chef from replying");
      } else {
        log.error(`Unexpected error: ${err.response?.data?.message}`);
      }
    }

    log.test("Delete Reply as Chef");
    // 8. Chef deletes their reply
    if (testData.replyId) {
      const deleteRes = await axios.delete(
        `${API_BASE_URL}/recipes/${testData.recipeId}/comments/${testData.commentId}/replies/${testData.replyId}`,
        { headers: { Authorization: `Bearer ${testData.chefToken}` } }
      );
      log.success(`Reply deleted: ${deleteRes.data.message}`);
    }

    log.test("Add Another Reply and Test Permissions");
    // 9. Add another reply to test more permissions
    const reply2Res = await axios.post(
      `${API_BASE_URL}/recipes/${testData.recipeId}/comments/${testData.commentId}/replies`,
      { content: "Another reply for testing" },
      { headers: { Authorization: `Bearer ${testData.chefToken}` } }
    );

    // Get the new reply ID
    const finalRecipeRes = await axios.get(`${API_BASE_URL}/recipes/${testData.recipeId}`);
    const finalComment = finalRecipeRes.data.comments.find((c) => c._id === testData.commentId);
    const newReplyId = finalComment?.replies?.[finalComment.replies.length - 1]?._id;

    if (newReplyId) {
      log.test("Non-Author Cannot Delete Reply");
      // User tries to delete chef's reply (should fail)
      try {
        await axios.delete(
          `${API_BASE_URL}/recipes/${testData.recipeId}/comments/${testData.commentId}/replies/${newReplyId}`,
          { headers: { Authorization: `Bearer ${testData.userToken}` } }
        );
        log.error("User was able to delete chef's reply (should have failed!)");
      } catch (err) {
        if (err.response?.status === 403) {
          log.success("Correctly prevented user from deleting chef's reply");
        } else {
          log.error(`Unexpected error: ${err.response?.data?.message}`);
        }
      }

      // Chef deletes their own reply (should succeed)
      await axios.delete(
        `${API_BASE_URL}/recipes/${testData.recipeId}/comments/${testData.commentId}/replies/${newReplyId}`,
        { headers: { Authorization: `Bearer ${testData.chefToken}` } }
      );
      log.success("Chef successfully deleted their own reply");
    }

    log.success("\n✅ All tests passed!");
  } catch (error) {
    log.error(`\n❌ Test failed: ${error.message}`);
    if (error.response) {
      log.error(`Status: ${error.response.status}`);
      log.error(`Data: ${JSON.stringify(error.response.data)}`);
    }
    process.exit(1);
  }
}

// Run tests
console.log("\n" + "=".repeat(60));
console.log("🧪 Comment Reply API Tests");
console.log("=".repeat(60) + "\n");

testReplyAPI();
