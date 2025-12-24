// commentController.js
const Recipe = require("../models/Recipe");
exports.addComment = async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: "Không tìm thấy công thức" });

    recipe.comments.push({ 
      user: req.user._id, 
      content: req.body.content, 
      userName: req.user.name,
    });
    await recipe.save();
    res.json({ message: "Đã bình luận" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Reply to a comment - only chef (recipe author) can reply
exports.replyToComment = async (req, res) => {
  try {
    const { recipeId, commentId } = req.params;
    const { content } = req.body;

    // Validate input
    if (!content || content.trim() === "") {
      return res.status(400).json({ message: "Nội dung trả lời không được trống" });
    }

    // Find recipe
    const recipe = await Recipe.findById(recipeId).populate("user", "name");
    if (!recipe) {
      return res.status(404).json({ message: "Không tìm thấy công thức" });
    }

    // Check if user is recipe author (chef)
    if (recipe.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Chỉ tác giả công thức mới có thể trả lời bình luận" });
    }

    // Find comment
    const comment = recipe.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Không tìm thấy bình luận" });
    }

    // Add reply to comment
    if (!comment.replies) {
      comment.replies = [];
    }

    comment.replies.push({
      user: req.user._id,
      content: content,
      createdAt: new Date(),
    });

    await recipe.save();

    // Return updated comment with replies
    const updatedComment = recipe.comments.id(commentId);
    res.json({ 
      message: "Đã trả lời bình luận", 
      comment: {
        _id: updatedComment._id,
        user: updatedComment.user,
        content: updatedComment.content,
        replies: updatedComment.replies,
        createdAt: updatedComment.createdAt,
      }
    });
  } catch (err) {
    console.error("Error in replyToComment:", err);
    res.status(500).json({ message: err.message });
  }
};

// Delete a reply - only reply author can delete
exports.deleteReply = async (req, res) => {
  try {
    const { recipeId, commentId, replyId } = req.params;

    // Find recipe
    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ message: "Không tìm thấy công thức" });
    }

    // Find comment
    const comment = recipe.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Không tìm thấy bình luận" });
    }

    // Find and remove reply
    const reply = comment.replies.id(replyId);
    if (!reply) {
      return res.status(404).json({ message: "Không tìm thấy trả lời" });
    }

    // Check if user is reply author
    if (reply.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Bạn chỉ có thể xóa trả lời của riêng mình" });
    }

    // Remove reply
    comment.replies.id(replyId).deleteOne();
    await recipe.save();

    res.json({ message: "Đã xóa trả lời" });
  } catch (err) {
    console.error("Error in deleteReply:", err);
    res.status(500).json({ message: err.message });
  }
};

// Get replies for a comment
exports.getReplies = async (req, res) => {
  try {
    const { recipeId, commentId } = req.params;

    const recipe = await Recipe.findById(recipeId);
    if (!recipe) {
      return res.status(404).json({ message: "Không tìm thấy công thức" });
    }

    const comment = recipe.comments.id(commentId);
    if (!comment) {
      return res.status(404).json({ message: "Không tìm thấy bình luận" });
    }

    // Populate user info for replies
    const populatedRecipe = await recipe.populate("comments.replies.user", "name avatar");
    const populatedComment = populatedRecipe.comments.id(commentId);

    res.json({ 
      replies: populatedComment.replies || []
    });
  } catch (err) {
    console.error("Error in getReplies:", err);
    res.status(500).json({ message: err.message });
  }
};

// ratingController.js

