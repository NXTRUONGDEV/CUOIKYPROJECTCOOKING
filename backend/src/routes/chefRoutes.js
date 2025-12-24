const express = require("express");
const router = express.Router();

const { protect, restrictTo } = require("../middlewares/authMiddleware");
const { upload } = require("../middlewares/uploadMiddleware");
const chefCtrl = require("../controllers/chefController");

/* ================= CHEF DASHBOARD ================= */

// CREATE recipe
router.post(
  "/recipes",
  protect,
  restrictTo("chef"),
  (req, res, next) => {
    console.log("BODY trước Multer:", req.body); 
    console.log("FILES trước Multer:", req.files); // sẽ undefined lúc này vì Multer chưa chạy
    next();
  },
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 }
  ]),
  chefCtrl.createMyRecipe
);


// UPDATE recipe
router.put(
  "/recipes/:id",
  protect,
  restrictTo("chef"),
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "video", maxCount: 1 }
  ]),
  chefCtrl.updateRecipe
);

// GET my recipes
router.get(
  "/recipes",
  protect,
  restrictTo("chef"),
  chefCtrl.getMyRecipes
);

// DELETE recipe
router.delete(
  "/recipes/:id",
  protect,
  restrictTo("chef"),
  chefCtrl.deleteMyRecipe
);

/* ================= PUBLIC ================= */

// Profile chef
router.get("/:id", chefCtrl.getChefById);

// Follow / unfollow
router.post("/:id/follow", protect, chefCtrl.followChef);
router.post("/:id/unfollow", protect, chefCtrl.unfollowChef);

// Debug
console.log("upload.single =", typeof upload.single);
console.log("createMyRecipe =", typeof chefCtrl.createMyRecipe);

module.exports = router;
