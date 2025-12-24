const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const {
  addFavorite,
  removeFavorite,
  getUserFavorites,
  checkFavorite,
  toggleFavorite,
  getFavoriteCount,
} = require("../controllers/newFavoriteController");

/**
 * POST /api/favorites
 * Add recipe to favorites
 * Auth: Required (via JWT middleware)
 */
router.post("/", protect, addFavorite);

/**
 * DELETE /api/favorites/:recipeId
 * Remove recipe from favorites
 * Auth: Required
 */
router.delete("/:recipeId", protect, removeFavorite);

/**
 * GET /api/favorites/:userId
 * Get all favorites for a user
 * Query params: page (default: 1), limit (default: 10)
 */
router.get("/:userId", getUserFavorites);

/**
 * GET /api/favorites/check
 * Check if recipe is favorited
 * Query params: userId, recipeId
 */
router.get("/check", checkFavorite);

/**
 * POST /api/favorites/toggle/:recipeId
 * Toggle favorite (add if not exists, remove if exists)
 * Auth: Required
 */
router.post("/toggle/:recipeId", protect, toggleFavorite);

/**
 * GET /api/favorites/recipe/:recipeId/count
 * Get count of users who favorited a recipe
 */
router.get("/recipe/:recipeId/count", getFavoriteCount);

module.exports = router;
