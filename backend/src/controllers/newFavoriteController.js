const Favorite = require("../models/Favorite");
const Recipe = require("../models/Recipe");
const User = require("../models/User");

/**
 * Add a recipe to user's favorites
 * POST /api/favorites
 * Body: { userId, recipeId } OR userId from token (req.user._id)
 */
exports.addFavorite = async (req, res) => {
  try {
    const { recipeId } = req.body;
    const userId = req.user ? req.user._id : req.body.userId;

    // Validation
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    if (!recipeId) {
      return res.status(400).json({
        success: false,
        message: "Recipe ID is required",
      });
    }

    // Verify recipe exists
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      userId,
      recipeId,
    });

    if (existingFavorite) {
      return res.status(409).json({
        success: false,
        message: "Recipe is already in your favorites",
        isFavorite: true,
      });
    }

    // Create favorite
    const favorite = await Favorite.create({
      userId,
      recipeId,
    });

    res.status(201).json({
      success: true,
      message: "Recipe added to favorites",
      data: favorite,
    });
  } catch (error) {
    console.error("Error adding favorite:", error);

    // Handle unique constraint violation
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This recipe is already in your favorites",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || "Error adding favorite",
    });
  }
};

/**
 * Remove a recipe from user's favorites
 * DELETE /api/favorites/:recipeId
 */
exports.removeFavorite = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const userId = req.user ? req.user._id : req.body.userId;

    // Validation
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    if (!recipeId) {
      return res.status(400).json({
        success: false,
        message: "Recipe ID is required",
      });
    }

    // Find and delete favorite
    const favorite = await Favorite.findOneAndDelete({
      userId,
      recipeId,
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: "This recipe is not in your favorites",
      });
    }

    res.json({
      success: true,
      message: "Recipe removed from favorites",
      data: favorite,
    });
  } catch (error) {
    console.error("Error removing favorite:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Error removing favorite",
    });
  }
};

/**
 * Get all favorites for a user
 * GET /api/favorites/:userId
 */
exports.getUserFavorites = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    // Validation
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    // Verify user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get favorites with pagination
    const favorites = await Favorite.find({ userId })
      .populate({
        path: "recipeId",
        select:
          "title description image author difficulty time createdAt ratings comments",
        populate: {
          path: "author",
          select: "name avatar",
        },
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Get total count
    const total = await Favorite.countDocuments({ userId });

    res.json({
      success: true,
      data: favorites.map((fav) => ({
        _id: fav._id,
        recipe: fav.recipeId,
        addedAt: fav.createdAt,
      })),
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error getting favorites:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Error fetching favorites",
    });
  }
};

/**
 * Check if recipe is favorited by user
 * GET /api/favorites/check?userId=xxx&recipeId=yyy
 */
exports.checkFavorite = async (req, res) => {
  try {
    const { userId, recipeId } = req.query;

    // Validation
    if (!userId || !recipeId) {
      return res.status(400).json({
        success: false,
        message: "Both userId and recipeId are required",
        isFavorite: false,
      });
    }

    // Check if favorite exists
    const favorite = await Favorite.findOne({
      userId,
      recipeId,
    });

    res.json({
      success: true,
      isFavorite: !!favorite,
      data: favorite || null,
    });
  } catch (error) {
    console.error("Error checking favorite:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Error checking favorite",
      isFavorite: false,
    });
  }
};

/**
 * Toggle favorite (add if not exists, remove if exists)
 * POST /api/favorites/toggle/:recipeId
 */
exports.toggleFavorite = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const userId = req.user ? req.user._id : req.body.userId;

    // Validation
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: "User ID is required",
      });
    }

    if (!recipeId) {
      return res.status(400).json({
        success: false,
        message: "Recipe ID is required",
      });
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      userId,
      recipeId,
    });

    if (existingFavorite) {
      // Remove favorite
      await Favorite.deleteOne({ _id: existingFavorite._id });

      return res.json({
        success: true,
        action: "removed",
        message: "Recipe removed from favorites",
        isFavorite: false,
      });
    }

    // Verify recipe exists
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    // Add favorite
    const favorite = await Favorite.create({
      userId,
      recipeId,
    });

    res.status(201).json({
      success: true,
      action: "added",
      message: "Recipe added to favorites",
      isFavorite: true,
      data: favorite,
    });
  } catch (error) {
    console.error("Error toggling favorite:", error);

    if (error.code === 11000) {
      return res.json({
        success: true,
        isFavorite: true,
        message: "Recipe is already in favorites",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || "Error toggling favorite",
    });
  }
};

/**
 * Get count of users who favorited a recipe
 * GET /api/favorites/recipe/:recipeId/count
 */
exports.getFavoriteCount = async (req, res) => {
  try {
    const { recipeId } = req.params;

    if (!recipeId) {
      return res.status(400).json({
        success: false,
        message: "Recipe ID is required",
      });
    }

    const count = await Favorite.countDocuments({ recipeId });

    res.json({
      success: true,
      recipeId,
      favoriteCount: count,
    });
  } catch (error) {
    console.error("Error getting favorite count:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Error getting favorite count",
    });
  }
};
