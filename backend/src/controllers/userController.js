// controllers/userController.js
const User = require("../models/User");
const Recipe = require("../models/Recipe");
const Follow = require("../models/Follow");
const fs = require("fs");
const path = require("path");

exports.getUserById = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId).select("name email avatar bio role followers");
    
    if (!user) {
      return res.status(404).json({ message: "Người dùng không tồn tại" });
    }

    res.json(user);
  } catch (err) {
    console.error("Error in getUserById:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.getChefProfile = async (req, res) => {
  try {
    const chefId = req.params.id;

    const chef = await User.findById(chefId).select("name email avatar bio role followers");

    if (!chef) return res.status(404).json({ message: "Chef không tồn tại" });

    const recipes = await Recipe.find({ author: chefId }).sort({ createdAt: -1 });

    res.json({
      chef,
      followers: chef.followers?.length || 0,
      recipes
    });
  } catch (err) {
    console.error("Error in getChefProfile:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.updateUserProfile = async (req, res) => {
  try {
    const userId = req.params.id;
    const { name, bio } = req.body;

    // Validate inputs
    if (!name || name.trim() === "") {
      return res.status(400).json({ message: "Tên không được để trống" });
    }

    const updateData = {
      name: name.trim(),
      bio: bio?.trim() || "",
    };

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true, runValidators: false }
    );

    if (!user) {
      return res.status(404).json({ message: "Người dùng không tồn tại" });
    }

    res.json({
      message: "Cập nhật hồ sơ thành công",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Error in updateUserProfile:", err);
    res.status(500).json({ message: err.message });
  }
};

exports.uploadAvatar = async (req, res) => {
  try {
    const userId = req.params.id;

    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ message: "Vui lòng chọn ảnh" });
    }

    const user = await User.findById(userId);
    if (!user) {
      // Delete uploaded file if user not found
      fs.unlinkSync(req.file.path);
      return res.status(404).json({ message: "Người dùng không tồn tại" });
    }

    // Delete old avatar if exists
    if (user.avatar) {
      const oldPath = path.join(__dirname, "../../public", user.avatar);
      if (fs.existsSync(oldPath)) {
        try {
          fs.unlinkSync(oldPath);
        } catch (err) {
          console.error("Error deleting old avatar:", err);
        }
      }
    }

    // Save new avatar path
    const avatarPath = `/images/avatars/${req.file.filename}`;
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: { avatar: avatarPath } },
      { new: true, runValidators: false }
    );

    res.json({
      message: "Tải lên ảnh đại diện thành công",
      avatar: avatarPath,
      user: {
        _id: updatedUser._id,
        name: updatedUser.name,
        avatar: updatedUser.avatar,
      },
    });
  } catch (err) {
    console.error("Error in uploadAvatar:", err);
    // Delete uploaded file if there was an error
    if (req.file) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (e) {
        console.error("Error deleting uploaded file:", e);
      }
    }
    res.status(500).json({ message: err.message });
  }
};
