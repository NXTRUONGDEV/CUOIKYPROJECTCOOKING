const User = require("../models/User"); // chef là user
const Recipe = require("../models/Recipe");




exports.getMyRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find({ author: req.user._id });
    res.json(recipes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Tạo công thức mới
exports.createMyRecipe = async (req, res) => {
  try {
    let { title, description, ingredients, steps, time, difficulty, tags } = req.body;

    // Handle image and video from req.files (Multer's upload.fields)
    const image = req.files?.image ? `/images/${req.files.image[0].filename}` : null;
    const video = req.files?.video ? `/videos/${req.files.video[0].filename}` : null;

    // Parse JSON strings safely
    if (ingredients && typeof ingredients === 'string') {
      try {
        ingredients = JSON.parse(ingredients);
      } catch (e) {
        console.error("Lỗi JSON.parse ingredients:", e);
        return res.status(400).json({ message: "Dữ liệu nguyên liệu không hợp lệ (JSON)." });
      }
    }

    if (steps && typeof steps === 'string') {
      try {
        steps = JSON.parse(steps);
      } catch (e) {
        console.error("Lỗi JSON.parse steps:", e);
        return res.status(400).json({ message: "Dữ liệu cách làm không hợp lệ (JSON)." });
      }
    }

    if (tags && typeof tags === 'string') {
      try {
        tags = JSON.parse(tags);
      } catch (e) {
        console.error("Lỗi JSON.parse tags:", e);
        return res.status(400).json({ message: "Dữ liệu tags không hợp lệ (JSON)." });
      }
    }

    const recipe = await Recipe.create({
      title,
      description,
      ingredients,
      steps,
      time,
      difficulty,
      tags,
      image,
      video,
      author: req.user._id
    });

    res.status(201).json({ message: "Tạo công thức thành công", recipe });
  } catch (err) {
    console.error("Lỗi tạo công thức:", err);
    res.status(500).json({ message: err.message });
  }
};

// ✅ Sửa công thức (chỉ của mình)
// exports.updateMyRecipe = async (req, res) => {
//   try {
//     const recipe = await Recipe.findOne({
//       _id: req.params.id,
//       author: req.user._id
//     });

//     if (!recipe)
//       return res.status(404).json({ message: "Không tìm thấy công thức" });

//     if (req.file) req.body.image = `/images/${req.file.filename}`;

//     const updated = await Recipe.findByIdAndUpdate(
//       recipe._id,
//       req.body,
//       { new: true }
//     );

//     res.json({ message: "Cập nhật thành công", recipe: updated });
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

exports.updateRecipe = async (req, res) => {
    try {
        const recipeId = req.params.id;
        
        // 1. KIỂM TRA QUYỀN TRƯỚC
        const checkRecipe = await Recipe.findById(recipeId);
        if (!checkRecipe) return res.status(404).json({ message: "Không tìm thấy công thức" });

        if (checkRecipe.author.toString() !== req.user._id.toString()) {
             return res.status(403).json({ message: "Bạn không có quyền sửa công thức này." });
        }

        // 2. TẠO OBJECT CẬP NHẬT TRƯỚC
        let updateData = { ...req.body };

        // 3. GIẢI MÃ JSON VÀ LỌC GIÁ TRỊ RỖNG TRƯỚC KHI LƯU
        // Xử lý ingredients
        if (updateData.ingredients && typeof updateData.ingredients === 'string') {
            try {
                let parsed = JSON.parse(updateData.ingredients);
                // Lọc bỏ các phần tử trống
                updateData.ingredients = Array.isArray(parsed) 
                    ? parsed.filter(item => item && item.trim()) 
                    : [];
            } catch (e) {
                console.error("Lỗi JSON.parse Ingredients:", e);
                return res.status(400).json({ message: "Dữ liệu Nguyên liệu không hợp lệ." });
            }
        } else {
            delete updateData.ingredients;
        }
        
        // Xử lý steps
        if (updateData.steps && typeof updateData.steps === 'string') {
            try {
                let parsed = JSON.parse(updateData.steps);
                // Lọc bỏ các phần tử trống
                updateData.steps = Array.isArray(parsed) 
                    ? parsed.filter(item => item && item.trim()) 
                    : [];
            } catch (e) {
                console.error("Lỗi JSON.parse Steps:", e);
                return res.status(400).json({ message: "Dữ liệu Cách làm không hợp lệ." });
            }
        } else {
            delete updateData.steps;
        }

        // Xử lý tags
        if (updateData.tags && typeof updateData.tags === 'string') {
            try {
                let parsed = JSON.parse(updateData.tags);
                // Lọc bỏ các phần tử trống
                updateData.tags = Array.isArray(parsed) 
                    ? parsed.filter(item => item && item.trim()) 
                    : [];
            } catch (e) {
                console.error("Lỗi JSON.parse Tags:", e);
                return res.status(400).json({ message: "Dữ liệu Tags không hợp lệ." });
            }
        } else {
            delete updateData.tags;
        }

        // 4. XỬ LÝ FILE MỚI (CHỐT HẠ ĐƯỜNG DẪN ĐÚNG)
        if (req.files) {
            // Ảnh (image)
            if (req.files.image && req.files.image[0]) {
                updateData.image = `/images/${req.files.image[0].filename}`; 
            }
            // Video (video)
            if (req.files.video && req.files.video[0]) {
                updateData.video = `/videos/${req.files.video[0].filename}`; 
            }
        }

        // 5. THỰC HIỆN CẬP NHẬT TỚI MONGODB
        // Sử dụng $set operator để chỉ cập nhật các field được gửi lên
        // Disable runValidators vì Mongoose có vấn đề validate subdocuments không được gửi
        const updated = await Recipe.findByIdAndUpdate(
            recipeId,
            { $set: updateData },
            { new: true, runValidators: false }
        );

        if (!updated) {
            return res.status(404).json({ message: "Cập nhật thất bại hoặc không tìm thấy công thức." });
        }
        
        res.status(200).json({ message: "Cập nhật thành công", recipe: updated });
    } catch (err) {
        console.error("Update recipe error:", err);
        res.status(500).json({ message: err.message });
    }
};




// ✅ Xóa công thức (chỉ của mình)
exports.deleteMyRecipe = async (req, res) => {
  try {
    const recipe = await Recipe.findOneAndDelete({
      _id: req.params.id,
      author: req.user._id
    });

    if (!recipe)
      return res.status(404).json({ message: "Không tìm thấy công thức" });

    res.json({ message: "Đã xóa công thức" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// Lấy profile chef
exports.getChefById = async (req, res) => {
  try {
    const chef = await User.findById(req.params.id);
    if (!chef) return res.status(404).json({ message: "Chef not found" });

    const recipes = await Recipe.find({ author: chef._id });

    const followers = chef.followers?.length || 0; // giả sử trong schema User có mảng followers

    res.json({ chef, recipes, followers });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Follow chef
exports.followChef = async (req, res) => {
  try {
    const chef = await User.findById(req.params.id);
    if (!chef) return res.status(404).json({ message: "Chef not found" });

    const userId = req.user._id;

    if (chef.followers?.includes(userId))
      return res.status(400).json({ message: "Bạn đã follow chef này" });

    chef.followers = chef.followers || [];
    chef.followers.push(userId);

    await chef.save();
    res.json({ message: "Followed", followers: chef.followers.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Unfollow chef
exports.unfollowChef = async (req, res) => {
  try {
    const chef = await User.findById(req.params.id);
    if (!chef) return res.status(404).json({ message: "Chef not found" });

    const userId = req.user._id;

    chef.followers = chef.followers.filter(f => f.toString() !== userId.toString());
    await chef.save();

    res.json({ message: "Unfollowed", followers: chef.followers.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
exports.updateRecipeVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Chưa upload video" });
    }

    const recipe = await Recipe.findByIdAndUpdate(
      req.params.id,
      { video: `/uploads/videos/${req.file.filename}` },
      { new: true }
    );

    res.json(recipe);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


