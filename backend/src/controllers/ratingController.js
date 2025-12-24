const Recipe = require("../models/Recipe");
exports.addRating = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Không tìm thấy công thức" });

    const existing = recipe.ratings.find(r => r.user.toString() === req.user._id.toString());
    if (existing) existing.star = req.body.star;
    else recipe.ratings.push({ user: req.user._id, star: req.body.star });

    await recipe.save();
    res.json({ message: "Đã đánh giá" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};