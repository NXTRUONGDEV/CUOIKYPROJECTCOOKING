// routes/adminRoutes.js
const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const adminController = require("../controllers/adminController");

// Apply authentication and admin role restriction to all routes
router.use(protect);
router.use(restrictTo("admin"));

/**
 * ========================
 * RECIPE MANAGEMENT ROUTES
 * ========================
 */

// Get all recipes (admin view)
router.get("/recipes", adminController.getAllRecipes);

// Get recipe details
router.get("/recipes/:id", adminController.getRecipeDetails);

// Delete recipe
router.delete("/recipes/:id", adminController.deleteRecipe);

/**
 * ========================
 * USER MANAGEMENT ROUTES
 * ========================
 */

// Get all users
router.get("/users", adminController.getAllUsers);

// Get user details with stats
router.get("/users/:id", adminController.getUserDetails);

// Delete user
router.delete("/users/:id", adminController.deleteUser);

// Update user role (ban, promote to chef, etc.)
router.put("/users/:id/role", adminController.updateUserRole);

/**
 * ========================
 * CHEF MANAGEMENT ROUTES
 * ========================
 */

// Get all chefs
router.get("/chefs", adminController.getAllChefs);

// Get chef details
router.get("/chefs/:id", adminController.getChefDetails);

// Delete chef
router.delete("/chefs/:id", adminController.deleteChef);

/**
 * ========================
 * DASHBOARD & SEARCH ROUTES
 * ========================
 */

// Get dashboard statistics
router.get("/stats/dashboard", adminController.getDashboardStats);

// Search users and recipes
router.get("/search", adminController.search);

module.exports = router;
