const mongoose = require("mongoose");

const followSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, // người follow
    following: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true } // chef được follow
  },
  { timestamps: true }
);

// mỗi người chỉ được follow 1 chef 1 lần
followSchema.index({ follower: 1, following: 1 }, { unique: true });

module.exports = mongoose.model("Follow", followSchema);
