const Recipe = require("../models/Recipe");

// Tạo công thức mới (CRUD + upload ảnh)
exports.createRecipe = async (req, res) => {
  try {
    let { title, description, ingredients, steps, time, difficulty, tags } = req.body;

    // Lấy file từ req.files (vì dùng upload.fields)
    const image = req.files['image'] ? `/images/${req.files['image'][0].filename}` : null;
    const video = req.files['video'] ? `/videos/${req.files['video'][0].filename}` : null;

    // ===== PARSE JSON STRINGS =====
    if (ingredients && typeof ingredients === 'string') {
        try {
            ingredients = JSON.parse(ingredients);
        } catch (e) {
            console.error("Lỗi JSON.parse Ingredients:", e);
            ingredients = [];
        }
    }

    if (steps && typeof steps === 'string') {
        try {
            steps = JSON.parse(steps);
        } catch (e) {
            console.error("Lỗi JSON.parse Steps:", e);
            steps = [];
        }
    }

    if (tags && typeof tags === 'string') {
        try {
            tags = JSON.parse(tags);
        } catch (e) {
            console.error("Lỗi JSON.parse Tags:", e);
            tags = [];
        }
    }

    const newRecipe = await Recipe.create({
      title,
      description,
      ingredients,
      steps,
      time,
      difficulty,
      tags,
      image,
      video,
      author: req.user._id,
    });

    res.status(201).json({ message: "Tạo công thức thành công", recipe: newRecipe });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};


// Lấy danh sách công thức
exports.getRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find().populate("author", "name email role avatar followers");
    res.status(200).json(recipes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Lấy chi tiết công thức
exports.getRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id).populate("author", "name email role avatar followers");
    if (!recipe) return res.status(404).json({ message: "Không tìm thấy công thức" });
    res.status(200).json(recipe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Cập nhật công thức
// recipeController.js - Sửa hàm exports.updateMyRecipe

exports.updateMyRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findOne({
      _id: req.params.id,
      author: req.user._id,
    });

    if (!recipe)
      return res.status(404).json({ message: "Không tìm thấy công thức" });

    // ===== XỬ LÝ IMAGE/VIDEO (Logic này đã đúng) =====
    if (req.files?.image) {
      req.body.image = `/images/${req.files.image[0].filename}`;
    }
    if (req.files?.video) {
      req.body.video = `/videos/${req.files.video[0].filename}`;
    }

    // ===== PARSE JSON STRING (Thêm try...catch để an toàn) =====
    if (req.body.ingredients && typeof req.body.ingredients === 'string') {
        try {
            req.body.ingredients = JSON.parse(req.body.ingredients);
        } catch (e) {
            console.error("Lỗi JSON.parse Ingredients:", e);
            // Gỡ bỏ trường này để giữ giá trị cũ và không crash server
            delete req.body.ingredients; 
        }
    }

    if (req.body.steps && typeof req.body.steps === 'string') {
        try {
            req.body.steps = JSON.parse(req.body.steps);
        } catch (e) {
            console.error("Lỗi JSON.parse Steps:", e);
            delete req.body.steps;
        }
    }

    if (req.body.tags && typeof req.body.tags === 'string') {
        try {
            req.body.tags = JSON.parse(req.body.tags);
        } catch (e) {
            console.error("Lỗi JSON.parse Tags:", e);
            delete req.body.tags;
        }
    }

    // Cập nhật Database
    const updated = await Recipe.findByIdAndUpdate(
      recipe._id,
      req.body, // Bây giờ req.body an toàn hơn
      { new: true, runValidators: true }
    );

    res.json({
      message: "Cập nhật thành công",
      recipe: updated,
    });
  } catch (err) {
    console.error("Lỗi cập nhật công thức:", err);
    res.status(500).json({ message: err.message });
  }
};


// Xóa công thức
exports.deleteRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Không tìm thấy công thức" });

    if (recipe.author.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Bạn không có quyền xóa công thức này" });

    await recipe.remove();
    res.status(200).json({ message: "Xóa thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
