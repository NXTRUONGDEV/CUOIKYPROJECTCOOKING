const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware");
const { upload } = require("../middlewares/uploadMiddleware");
const { 
  getUserById, 
  getChefProfile, 
  updateUserProfile, 
  uploadAvatar 
} = require("../controllers/userController");

// Public routes
router.get("/:id", getUserById);
router.get("/chef/:id", getChefProfile);

// Protected routes
router.put("/:id", protect, updateUserProfile);
router.post("/:id/avatar", protect, upload.single("avatar"), uploadAvatar);

module.exports = router;