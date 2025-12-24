const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Load env
dotenv.config();

// Connect MongoDB
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // parse JSON body
app.use("/images", express.static("public/images"));
app.use("/videos", express.static("public/videos"));
// ===== Test middleware log =====
app.use((req, res, next) => {
  console.log(`[${req.method}] Request URL: ${req.originalUrl}`);
  next();
});

// ======================================
// ===== 🚀 ROUTES CẦN PHẢI NẰM TRÊN HANDLER 404 =====
// ======================================

// Auth routes
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// Recipe routes
const recipeRoutes = require("./routes/recipeRoutes");
app.use("/api/recipes", recipeRoutes);

// FOLLOW/UNFOLLOW routes (Đã di chuyển lên trên)
const followRoutes = require("./routes/followRoutes");
app.use("/api/follow", followRoutes); 
// LƯU Ý: Giả sử file followRoutes chỉ chứa router.post("/:chefId", ...)

// Chef routes
const chefRoutes = require("./routes/chefRoutes");
app.use("/api/chef", chefRoutes);

// Admin routes
const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);



// ======================================
// ===== GLOBAL ERROR HANDLER =====
// ======================================
app.use((err, req, res, next) => {
  console.error("🔴 GLOBAL ERROR HANDLER TRIGGERED:");
  console.error("   Message:", err.message);
  console.error("   Name:", err.name);
  console.error("   Stack:", err.stack);
  
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || "Internal Server Error";
  
  res.status(statusCode).json({
    message: message,
    error: process.env.NODE_ENV === 'development' ? err : undefined,
    liked: false
  });
});

// ======================================
// ======================================

// 404 handler - Chỉ chạy nếu KHÔNG có route nào khớp ở trên
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});



// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});