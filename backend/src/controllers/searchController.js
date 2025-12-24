const Recipe = require("../models/Recipe");

// Tìm kiếm recipe theo title, ingredient, difficulty, tag
exports.searchRecipes = async (req, res) => {
  try {
    const { title, ingredient, difficulty, tag } = req.query;

    const query = {};

    if (title) {
      query.title = { $regex: title, $options: "i" }; // không phân biệt hoa thường
    }

    if (ingredient) {
      query.ingredients = { $regex: ingredient, $options: "i" }; // tìm phần tử trong mảng ingredients
    }

    if (difficulty) {
      query.difficulty = difficulty;
    }

    if (tag) {
      query.tags = { $regex: tag, $options: "i" }; // tags có thể là array hoặc string
    }

    const recipes = await Recipe.find(query).populate("author", "name email");

    res.status(200).json(recipes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};
