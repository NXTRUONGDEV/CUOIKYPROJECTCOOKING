const express = require("express");
const router = express.Router();
const { upload } = require("../middlewares/uploadMiddleware");
const { protect, restrictTo } = require("../middlewares/authMiddleware");

// Controllers
const { createRecipe, getRecipes, getRecipe, updateMyRecipe, deleteRecipe } = require("../controllers/recipeController");
const { searchRecipes } = require("../controllers/searchController");
const { addFavorite, getFavorites, checkFavorite } = require("../controllers/favoriteController");
const { addComment, replyToComment, deleteReply, getReplies } = require("../controllers/commentController");
const { addRating } = require("../controllers/ratingController");

// 🚨 Search phải đứng TRƯỚC route :id
router.get("/search", searchRecipes);

// Favorite routes - PHẢI TRƯỚC /:id routes
router.get("/check/:id/favorite", protect, checkFavorite);
router.get("/favorites", protect, getFavorites);
router.post("/:id/favorite", protect, addFavorite);

// CRUD
router.get("/", getRecipes);
router.get("/:id", getRecipe);
router.post("/", protect, restrictTo("chef"), upload.fields([
  { name: "image", maxCount: 1 },
  { name: "video", maxCount: 1 }
])
, createRecipe);
router.put(
    "/:id", 
    protect, 
    restrictTo("chef"), 
    upload.fields([
        { name: "image", maxCount: 1 },
        { name: "video", maxCount: 1 }
    ]), 
    updateMyRecipe
);
router.delete("/:id", protect, restrictTo("chef"), deleteRecipe);

// Comment & Rating
router.post("/:id/comments", protect, addComment);
router.post("/:id/comments/:commentId/replies", protect, replyToComment);
router.get("/:id/comments/:commentId/replies", getReplies);
router.delete("/:id/comments/:commentId/replies/:replyId", protect, deleteReply);
router.post("/:id/rate", protect, addRating);

module.exports = router;
