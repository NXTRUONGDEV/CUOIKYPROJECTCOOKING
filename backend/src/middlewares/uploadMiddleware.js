const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Ensure directories exist
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

// ==== STORAGE ====
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let dir = "public/images";
    
    // Check request path to determine upload directory
    if (req.path.includes("/avatar")) {
      dir = "public/images/avatars";
    } else if (file.mimetype.startsWith("video/")) {
      dir = "public/videos";
    }
    
    ensureDir(dir);
    cb(null, dir);
  },

  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

// ==== FILTER ====
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype.startsWith("video/")
  ) {
    cb(null, true);
  } else {
    cb(new Error("Chỉ upload ảnh hoặc video"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB cho video
  },
});

module.exports = { upload };
