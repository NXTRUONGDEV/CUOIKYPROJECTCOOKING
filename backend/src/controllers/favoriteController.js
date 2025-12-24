const User = require("../models/User");
const Recipe = require("../models/Recipe");

exports.addFavorite = async (req, res) => {
  try {
    const recipeId = req.params.id;
    const userId = req.user?._id;

    // Validate inputs
    if (!recipeId || !userId) {
      console.error("Missing IDs - recipeId:", recipeId, "userId:", userId);
      return res.status(400).json({ message: "ID công thức hoặc người dùng không hợp lệ" });
    }

    // Validate recipe exists
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      console.error("Recipe not found:", recipeId);
      return res.status(404).json({ message: "Công thức không tồn tại" });
    }

    // Find user and ensure favorites array exists
    let user = await User.findById(userId);
    if (!user) {
      console.error("User not found:", userId);
      return res.status(404).json({ message: "Người dùng không tồn tại" });
    }

    // Initialize favorites array if it doesn't exist or is not an array
    if (!user.favorites || !Array.isArray(user.favorites)) {
      user.favorites = [];
    }

    // Check if already in favorites (safely convert to strings for comparison)
    const recipeIdStr = recipeId.toString();
    const isFavorited = user.favorites.some(id => {
      try {
        return id.toString() === recipeIdStr;
      } catch (e) {
        console.error("Error comparing IDs:", id, recipeIdStr, e);
        return false;
      }
    });
    
    if (isFavorited) {
      // Remove from favorites
      user.favorites = user.favorites.filter(id => {
        try {
          return id.toString() !== recipeIdStr;
        } catch (e) {
          console.error("Error filtering favorites:", e);
          return true;
        }
      });
    } else {
      // Add to favorites - ensure it's a valid MongoDB ObjectId
      user.favorites.push(recipeId);
    }

    // Save with error handling
    console.log("💾 Saving user with favorites...");
    console.log("   User ID:", userId);
    console.log("   Favorites count:", user.favorites.length);
    
    try {
      await user.save();
      console.log("✅ User saved successfully");
    } catch (saveErr) {
      console.error("❌ Error saving user:", saveErr.message);
      throw saveErr;
    }
    
    res.json({ 
      message: isFavorited ? "Đã xóa khỏi yêu thích" : "Đã thêm vào yêu thích", 
      liked: !isFavorited 
    });

  } catch (err) {
    console.error("❌ ERROR IN addFavorite:");
    console.error("   Message:", err.message);
    console.error("   Name:", err.name);
    console.error("   Stack:", err.stack);
    if (err.errors) {
      console.error("   Validation errors:", err.errors);
    }
    
    // Return detailed error response
    const errorMessage = err.message || "Lỗi khi thêm yêu thích";
    const statusCode = err.statusCode || 500;
    
    return res.status(statusCode).json({ 
      message: errorMessage,
      error: process.env.NODE_ENV === 'development' ? err.name : undefined,
      liked: false 
    });
  }
};

exports.getFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "favorites",
      populate: { path: "author", select: "name avatar" }
    });
    
    if (!user) {
      return res.status(404).json({ message: "Người dùng không tồn tại" });
    }

    // Safely return favorites - handle null, undefined, or non-array
    const favorites = user.favorites && Array.isArray(user.favorites) ? user.favorites : [];
    res.json(favorites);
  } catch (err) {
    console.error("Error in getFavorites:", err);
    res.status(500).json({ message: err.message || "Lỗi khi lấy danh sách yêu thích" });
  }
};

exports.checkFavorite = async (req, res) => {
  try {
    const recipeId = req.params.id;
    const userId = req.user?._id;

    // Validate inputs
    if (!recipeId || !userId) {
      return res.status(400).json({ message: "ID công thức hoặc người dùng không hợp lệ", liked: false });
    }

    // Find user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "Người dùng không tồn tại", liked: false });
    }

    // Safely check if liked - handle undefined, null, or non-array favorites
    const liked = user.favorites && Array.isArray(user.favorites) && user.favorites.some(id => id.toString() === recipeId.toString());
    
    res.json({ liked: liked || false });
  } catch (err) {
    console.error("Error in checkFavorite:", err);
    res.status(500).json({ message: err.message || "Lỗi khi kiểm tra yêu thích", liked: false });
  }
};
