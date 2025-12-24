const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const User = require("../models/User"); // <-- Cần import User Model

// Route Tổng hợp: FOLLOW/UNFOLLOW (Toggle Logic)
// POST /:chefId 
// Khi được gắn trong server.js là: /api/follow/:chefId
router.post("/:chefId", protect, async (req, res) => {
    try {
        const chefId = req.params.chefId;
        // userId là ID của người đang đăng nhập (Follower)
        const userId = req.user._id; 

        // 1. Ngăn người dùng tự follow chính mình
        if (chefId === userId.toString()) {
            return res.status(400).json({ message: "Bạn không thể theo dõi chính mình." });
        }

        // 2. Tìm kiếm Chef (người bị theo dõi)
        const chef = await User.findById(chefId);
        if (!chef) {
            return res.status(404).json({ message: "Không tìm thấy Đầu bếp (Chef)." });
        }

        // 3. Tìm kiếm người dùng hiện tại
        const currentUser = await User.findById(userId);
        if (!currentUser) {
            return res.status(404).json({ message: "Không tìm thấy người dùng." });
        }

        // 4. Kiểm tra trạng thái hiện tại và thực hiện Toggle
        const isFollowing = chef.followers.includes(userId);
        
        let message;

        if (isFollowing) {
            // UNFOLLOW: Xóa ID người dùng khỏi mảng followers của chef
            chef.followers = chef.followers.filter(id => id.toString() !== userId.toString());
            // Xóa chef khỏi mảng following của user
            currentUser.following = currentUser.following.filter(id => id.toString() !== chefId.toString());
            message = "Đã bỏ theo dõi thành công.";
        } else {
            // FOLLOW: Thêm ID người dùng vào mảng followers của chef
            chef.followers.push(userId);
            // Thêm chef vào mảng following của user
            currentUser.following.push(chefId);
            message = "Đã theo dõi thành công.";
        }

        // 5. Lưu thay đổi vào Database
        await chef.save();
        await currentUser.save();

        // 6. Phản hồi thành công
        res.status(200).json({ 
            message: message, 
            isFollowing: !isFollowing, // Trạng thái mới
            followersCount: chef.followers.length 
        });

    } catch (err) {
        console.error("Lỗi Server khi Toggle Follow:", err);
        res.status(500).json({ message: "Lỗi Server nội bộ" });
    }
});

// GET /api/follow/my-following - Lấy danh sách những người bạn đang theo dõi
router.get("/my/following", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate("following", "name avatar role")
            .select("following");
        res.status(200).json(user.following || []);
    } catch (err) {
        console.error("Lỗi Server:", err);
        res.status(500).json({ message: "Lỗi Server nội bộ" });
    }
});

// GET /api/follow/check/:userId - Kiểm tra xem có đang theo dõi người dùng này không
router.get("/check/:userId", protect, async (req, res) => {
    try {
        const userId = req.params.userId;
        const currentUserId = req.user._id;

        const user = await User.findById(currentUserId);
        if (!user) {
            return res.status(404).json({ message: "Người dùng không tồn tại" });
        }

        // Initialize following array if doesn't exist
        if (!Array.isArray(user.following)) {
            user.following = [];
        }

        const isFollowing = user.following.some(id => id.toString() === userId.toString());

        res.status(200).json({ isFollowing });
    } catch (err) {
        console.error("Lỗi Server:", err);
        res.status(500).json({ message: "Lỗi Server nội bộ" });
    }
});

module.exports = router;