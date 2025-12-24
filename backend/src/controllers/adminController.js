// controllers/adminController.js
const User = require("../models/User");
const Recipe = require("../models/Recipe");

/**
 * ========================
 * RECIPE MANAGEMENT
 * ========================
 */

// Get all recipes (admin view)
exports.getAllRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find()
      .populate("author", "name email avatar role")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: recipes.length,
      recipes: recipes.map(recipe => ({
        id: recipe._id,
        title: recipe.title,
        author: recipe.author?.name || "Unknown",
        authorId: recipe.author?._id,
        description: recipe.description,
        difficulty: recipe.difficulty,
        time: recipe.time,
        tags: recipe.tags,
        comments: recipe.comments?.length || 0,
        ratings: recipe.ratings?.length || 0,
        createdAt: recipe.createdAt,
        image: recipe.image,
        video: recipe.video
      }))
    });
  } catch (err) {
    console.error("Error in getAllRecipes:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete recipe (admin only)
exports.deleteRecipe = async (req, res) => {
  try {
    const { id } = req.params;

    const recipe = await Recipe.findById(id);
    if (!recipe) {
      return res.status(404).json({ success: false, message: "Recipe not found" });
    }

    // Delete recipe and remove from database
    await Recipe.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Recipe deleted successfully",
      deletedId: id
    });
  } catch (err) {
    console.error("Error in deleteRecipe:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get recipe details (admin view)
exports.getRecipeDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const recipe = await Recipe.findById(id)
      .populate("author", "name email avatar role")
      .populate("comments.user", "name avatar")
      .populate("comments.replies.user", "name avatar")
      .populate("ratings.user", "name");

    if (!recipe) {
      return res.status(404).json({ success: false, message: "Recipe not found" });
    }

    res.json({ success: true, recipe });
  } catch (err) {
    console.error("Error in getRecipeDetails:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * ========================
 * USER MANAGEMENT
 * ========================
 */

// Get all users (admin view)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    const usersWithStats = users.map(user => ({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      bio: user.bio,
      followers: user.followers?.length || 0,
      following: user.following?.length || 0,
      createdAt: user.createdAt
    }));

    res.json({
      success: true,
      count: users.length,
      users: usersWithStats
    });
  } catch (err) {
    console.error("Error in getAllUsers:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get user details with recipes
exports.getUserDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id)
      .select("-password")
      .populate("followers", "name avatar")
      .populate("following", "name avatar");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const recipes = await Recipe.find({ author: id }).select("title createdAt difficulty");

    res.json({
      success: true,
      user,
      recipes: recipes || [],
      recipesCount: recipes?.length || 0
    });
  } catch (err) {
    console.error("Error in getUserDetails:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete user (admin only)
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Delete user's recipes
    await Recipe.deleteMany({ author: id });

    // Delete user
    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "User and their recipes deleted successfully",
      deletedUserId: id
    });
  } catch (err) {
    console.error("Error in deleteUser:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Ban/Unban user
exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    // Validate role
    if (!["user", "chef", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role. Must be: user, chef, or admin"
      });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      message: `User role updated to ${role}`,
      user
    });
  } catch (err) {
    console.error("Error in updateUserRole:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * ========================
 * CHEF MANAGEMENT
 * ========================
 */

// Get all chefs (admin view)
exports.getAllChefs = async (req, res) => {
  try {
    const chefs = await User.find({ role: "chef" })
      .select("-password")
      .sort({ createdAt: -1 });

    const chefsWithStats = await Promise.all(
      chefs.map(async (chef) => {
        const recipes = await Recipe.find({ author: chef._id });
        return {
          id: chef._id,
          name: chef.name,
          email: chef.email,
          avatar: chef.avatar,
          bio: chef.bio,
          followers: chef.followers?.length || 0,
          recipes: recipes?.length || 0,
          createdAt: chef.createdAt
        };
      })
    );

    res.json({
      success: true,
      count: chefsWithStats.length,
      chefs: chefsWithStats
    });
  } catch (err) {
    console.error("Error in getAllChefs:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get chef details
exports.getChefDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const chef = await User.findById(id)
      .select("-password")
      .populate("followers", "name avatar");

    if (!chef || chef.role !== "chef") {
      return res.status(404).json({ success: false, message: "Chef not found" });
    }

    const recipes = await Recipe.find({ author: id })
      .select("title difficulty time ratings")
      .sort({ createdAt: -1 });

    const totalRatings = recipes.reduce((sum, recipe) => sum + (recipe.ratings?.length || 0), 0);
    const avgRating = recipes.length > 0
      ? (recipes.reduce((sum, recipe) => {
          const stars = recipe.ratings?.reduce((s, r) => s + r.star, 0) || 0;
          return sum + stars;
        }, 0) / totalRatings).toFixed(2)
      : 0;

    res.json({
      success: true,
      chef,
      recipes: recipes || [],
      stats: {
        totalRecipes: recipes?.length || 0,
        totalRatings,
        avgRating
      }
    });
  } catch (err) {
    console.error("Error in getChefDetails:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Delete chef (same as delete user)
exports.deleteChef = async (req, res) => {
  try {
    const { id } = req.params;

    const chef = await User.findById(id);
    if (!chef || chef.role !== "chef") {
      return res.status(404).json({ success: false, message: "Chef not found" });
    }

    // Delete chef's recipes
    await Recipe.deleteMany({ author: id });

    // Delete chef
    await User.findByIdAndDelete(id);

    res.json({
      success: true,
      message: "Chef and their recipes deleted successfully",
      deletedChefId: id
    });
  } catch (err) {
    console.error("Error in deleteChef:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * ========================
 * ADMIN DASHBOARD STATS
 * ========================
 */

// Get admin dashboard statistics
exports.getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalChefs = await User.countDocuments({ role: "chef" });
    const totalRecipes = await Recipe.countDocuments();
    
    const recentRecipes = await Recipe.find()
      .populate("author", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    const totalComments = await Recipe.aggregate([
      {
        $group: {
          _id: null,
          count: { $sum: { $size: "$comments" } }
        }
      }
    ]);

    res.json({
      success: true,
      stats: {
        totalUsers,
        totalChefs,
        totalRecipes,
        totalComments: totalComments[0]?.count || 0,
        recentRecipes: recentRecipes.map(recipe => ({
          id: recipe._id,
          title: recipe.title,
          author: recipe.author?.name,
          createdAt: recipe.createdAt
        }))
      }
    });
  } catch (err) {
    console.error("Error in getDashboardStats:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Search users or recipes
exports.search = async (req, res) => {
  try {
    const { query, type } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required"
      });
    }

    let results = [];

    if (type === "users" || !type) {
      const users = await User.find({
        $or: [
          { name: { $regex: query, $options: "i" } },
          { email: { $regex: query, $options: "i" } }
        ]
      }).select("-password").limit(10);

      results = users.map(user => ({
        id: user._id,
        type: "user",
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }));
    }

    if (type === "recipes" || !type) {
      const recipes = await Recipe.find({
        $or: [
          { title: { $regex: query, $options: "i" } },
          { description: { $regex: query, $options: "i" } },
          { tags: { $regex: query, $options: "i" } }
        ]
      }).populate("author", "name").limit(10);

      results = results.concat(recipes.map(recipe => ({
        id: recipe._id,
        type: "recipe",
        title: recipe.title,
        author: recipe.author?.name,
        difficulty: recipe.difficulty
      })));
    }

    res.json({
      success: true,
      count: results.length,
      results
    });
  } catch (err) {
    console.error("Error in search:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
