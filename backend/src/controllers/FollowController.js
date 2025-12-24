const User = require("../models/User");
const Follow = require("../models/Follow");

// POST /api/follow/:chefId
exports.toggleFollow = async (req, res) => {
  try {
    const followerId = req.user._id;      // người follow
    const chefId = req.params.chefId;     // đầu bếp được follow
    
    if (followerId.toString() === chefId) {
      return res.status(400).json({ message: "Không thể tự follow chính mình" });
    }

    // Kiểm tra xem đã follow chưa
    const existingFollow = await Follow.findOne({
      follower: followerId,
      following: chefId
    });

    if (existingFollow) {
      // --- UNFOLLOW ---
      await Follow.findByIdAndDelete(existingFollow._id);

      await User.findByIdAndUpdate(chefId, {
        $pull: { followers: followerId }
      });

      return res.json({ message: "Đã unfollow", followed: false });
    }

    // --- FOLLOW ---
    await Follow.create({
      follower: followerId,
      following: chefId
    });

    await User.findByIdAndUpdate(chefId, {
      $addToSet: { followers: followerId }
    });

    res.json({ message: "Đã follow", followed: true });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
