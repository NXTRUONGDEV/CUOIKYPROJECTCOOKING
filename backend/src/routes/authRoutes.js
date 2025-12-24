const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");

// Auth routes
router.post("/register", register);
router.post("/login", login);

// Ví dụ route profile, phải có function handler đúng
// router.get("/profile", protect, profileHandlerFunction);

module.exports = router;
