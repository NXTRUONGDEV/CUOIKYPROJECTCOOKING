import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { getToken, authHeader } from "../../utils/auth";
import "../Detail/detail.css";

const API_BASE_URL = "http://localhost:5000/api/recipes";

export default function Detail() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [ratingValue, setRatingValue] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});
  const [replyText, setReplyText] = useState({});
  const [currentUser, setCurrentUser] = useState(null);

  // ===================== HÀM XỬ LÝ DỮ LIỆU CỰC MẠNH =====================
  const formatDataArray = (data) => {
    if (!data) return [];
    let content = Array.isArray(data) ? data.join("\n") : String(data);
    content = content.replace(/[\[\]"]/g, "");
    
    // Tách dòng theo: Xuống dòng, Chấm phẩy, hoặc Vị trí trước số thứ tự (1. 2.)
    let parts = content.split(/\r?\n|;|(?=\d+\s*[\.\)\-]\s*)/);

    // Nếu vẫn dính chùm bởi dấu phẩy
    if (parts.length === 1 && parts[0].includes(",")) {
      parts = parts[0].split(",");
    }

    return parts
      .map(item => item.trim())
      .map(item => item.replace(/^(bước|step|bước thực hiện)?\s*\d+[\.\)\s-:]+/i, "").trim())
      .filter(item => item.length > 1);
  };

  // ===================== FETCH DATA =====================
  const fetchRecipe = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/${id}`);
      setRecipe(res.data);

      const userStr = localStorage.getItem("user");
      const currentUserId = userStr ? JSON.parse(userStr)._id : null;

      if (currentUserId && res.data.author?.followers) {
        // Convert followers to strings for comparison (handles both ObjectId and string)
        const followerIds = res.data.author.followers.map(f => 
          typeof f === 'object' ? f._id : f
        ).map(String);
        setIsFollowing(followerIds.includes(String(currentUserId)));
      }

      // Check if recipe is liked
      if (currentUserId && getToken()) {
        try {
          const likeRes = await axios.get(
            `${API_BASE_URL}/check/${id}/favorite`,
            authHeader()
          );
          // Handle both 'liked' and 'isFavorite' property names for compatibility
          setIsLiked(likeRes.data?.liked !== undefined ? likeRes.data.liked : likeRes.data?.isFavorite || false);
        } catch (err) {
          console.error("Error checking like status:", err);
          setIsLiked(false); // Default to false on error
        }
      }
    } catch (err) {
      console.error("Lỗi tải dữ liệu:", err);
      setRecipe(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipe();
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setCurrentUser(JSON.parse(userStr));
    }
  }, [id]);

  // ===================== HANDLERS =====================
  const handleFollow = async () => {
    if (!getToken()) return alert("Bạn cần đăng nhập để theo dõi đầu bếp.");
    try {
      const response = await axios.post(`http://localhost:5000/api/follow/${recipe.author._id}`, {}, authHeader());
      // Sử dụng response từ backend để cập nhật state
      setIsFollowing(response.data.isFollowing);
      // Tải lại dữ liệu công thức để cập nhật followers count
      fetchRecipe();
    } catch (err) {
      console.error("Follow error:", err);
      alert("Thao tác thất bại.");
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!getToken()) return setError("Vui lòng đăng nhập để bình luận.");
    if (!comment.trim()) return setError("Nội dung không được để trống.");
    
    try {
      await axios.post(`${API_BASE_URL}/${id}/comments`, { content: comment }, authHeader());
      setComment("");
      setError("");
      fetchRecipe(); // Load lại để hiện bình luận mới
    } catch (err) {
setError("Gửi bình luận thất bại.");
    }
  };

  const handleRatingSubmit = async (star) => {
    if (!getToken()) return alert("Vui lòng đăng nhập để đánh giá.");
    
    try {
      await axios.post(`${API_BASE_URL}/${id}/rate`, { star }, authHeader());
      setRatingValue(star);
      setRatingSubmitted(true);
      setTimeout(() => setRatingSubmitted(false), 2000);
      fetchRecipe(); // Load lại để cập nhật rating
    } catch (err) {
      alert("Đánh giá thất bại.");
    }
  };

  const handleLikeRecipe = async () => {
    if (!getToken()) return alert("Bạn cần đăng nhập để yêu thích công thức.");
    
    try {
      console.log("🔄 Adding favorite...");
      console.log("   Recipe ID:", id);
      console.log("   Token:", getToken()?.substring(0, 20) + "...");
      
      const response = await axios.post(
        `${API_BASE_URL}/${id}/favorite`,
        {},
        authHeader()
      );
      
      console.log("✅ Favorite response:", response.data);
      setIsLiked(response.data.liked);
    } catch (err) {
      console.error("❌ Like error:", err);
      console.error("   Status:", err.response?.status);
      console.error("   Data:", err.response?.data);
      console.error("   Message:", err.message);
      
      const errorMsg = err.response?.data?.message || "Thao tác thất bại.";
      alert(errorMsg);
    }
  };

  // ===================== REPLY HANDLERS =====================
  const toggleReplyForm = (commentId) => {
    setExpandedComments(prev => ({
      ...prev,
      [commentId]: !prev[commentId]
    }));
    if (expandedComments[commentId]) {
      setReplyText(prev => ({
        ...prev,
        [commentId]: ""
      }));
    }
  };

  const handleReplySubmit = async (commentId) => {
    if (!getToken()) return alert("Bạn cần đăng nhập để trả lời bình luận.");
    
    const replyContent = replyText[commentId]?.trim();
    if (!replyContent) return setError("Nội dung trả lời không được để trống.");
    
    try {
      const response = await axios.post(
        `${API_BASE_URL}/${id}/comments/${commentId}/replies`,
        { content: replyContent },
        authHeader()
      );
      
      if (response.data) {
        console.log("✅ Reply added successfully");
        setReplyText(prev => ({
          ...prev,
          [commentId]: ""
        }));
        fetchRecipe(); // Reload comments with new reply
      }
    } catch (err) {
      console.error("❌ Reply error:", err);
      const errorMsg = err.response?.data?.message || "Gửi trả lời thất bại.";
      setError(errorMsg);
    }
  };

  const handleDeleteReply = async (commentId, replyId) => {
    if (!getToken()) return alert("Bạn cần đăng nhập để xóa trả lời.");
    
    if (!window.confirm("Bạn chắc chắn muốn xóa trả lời này?")) return;
    
    try {
      await axios.delete(
        `${API_BASE_URL}/${id}/comments/${commentId}/replies/${replyId}`,
        authHeader()
      );
      
      console.log("✅ Reply deleted successfully");
      fetchRecipe(); // Reload comments
    } catch (err) {
      console.error("❌ Delete reply error:", err);
      const errorMsg = err.response?.data?.message || "Xóa trả lời thất bại.";
      alert(errorMsg);
    }
  };

  if (loading) return <div className="text-center mt-5"><div className="spinner-border text-danger"></div><p>Đang tải...</p></div>;
  if (!recipe) return <div className="text-center mt-5"><h3>Không tìm thấy công thức</h3></div>;

  const cleanIngredients = formatDataArray(recipe.ingredients);
  const cleanSteps = formatDataArray(recipe.steps);
  const mediaList = [];
  if (recipe.video) mediaList.push({ type: "video", url: recipe.video });
  if (recipe.image) mediaList.push({ type: "image", url: recipe.image });

  const averageRating = recipe.ratings?.length > 0
    ? (recipe.ratings.reduce((sum, r) => sum + r.value, 0) / recipe.ratings.length).toFixed(1)
    : 0;

  return (
    <div className="container py-4">
      {/* ================= SECTION 1: MEDIA & INFO ================= */}
      <div className="row g-4 mb-5">
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden bg-black position-relative" style={{ height: "480px" }}>
            {mediaList.length > 0 ? (
              <>
                <div className="w-100 h-100 d-flex align-items-center justify-content-center">
                  {mediaList[currentMediaIndex].type === "video" ? (
                    <video src={`http://localhost:5000${mediaList[currentMediaIndex].url}`} controls autoPlay className="w-100 h-100" style={{ objectFit: "contain" }} />
                  ) : (
                    <img src={`http://localhost:5000${mediaList[currentMediaIndex].url}`} className="w-100 h-100" style={{ objectFit: "cover" }} alt={recipe.title} />
                  )}
                </div>
                {mediaList.length > 1 && (
                  <div className="position-absolute bottom-0 start-50 translate-middle-x mb-3 d-flex gap-2">
                    {mediaList.map((_, i) => (
                      <span key={i} onClick={() => setCurrentMediaIndex(i)} className={`dot ${i === currentMediaIndex ? "active" : ""}`}></span>
                    ))}
                  </div>
                )}
              </>
            ) : <div className="text-white m-auto">Không có phương tiện hiển thị</div>}
          </div>
        </div>

        <div className="col-lg-5">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
            <h1 className="fw-bold display-6 mb-3">{recipe.title}</h1>
            <button
              onClick={handleLikeRecipe}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '2.5em',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                transform: isLiked ? 'scale(1.1)' : 'scale(1)',
              }}
              onMouseEnter={(e) => e.target.style.transform = 'scale(1.2)'}
              onMouseLeave={(e) => e.target.style.transform = isLiked ? 'scale(1.1)' : 'scale(1)'}
              title={isLiked ? 'Bỏ yêu thích' : 'Yêu thích'}
            >
              {isLiked ? '❤️' : '🤍'}
            </button>
          </div>
          <p className="text-muted fs-5 mb-4">{recipe.description}</p>
          
          <div className="d-flex gap-3 mb-4 flex-wrap">
            <div className="badge-info-custom bg-warning-light text-warning">⭐ {averageRating} / 5</div>
            <div className="badge-info-custom bg-info-light text-info">⏱ {recipe.time} phút</div>
            <div className="badge-info-custom bg-danger-light text-danger text-uppercase">{recipe.difficulty}</div>
          </div>

          <div className="author-card-detail p-3 rounded-4 bg-white border d-flex justify-content-between align-items-center shadow-sm">
<div className="d-flex align-items-center">
              <div className="avatar-circle me-3">{recipe.author?.name?.charAt(0)}</div>
              <div>
                <p className="mb-0 small text-muted">Tác giả</p>
                <Link to={`/profile-chef/${recipe.author?._id}`} className="fw-bold text-dark text-decoration-none">
                  {recipe.author?.name}
                </Link>
                <div className="small text-muted">{recipe.author?.followers?.length || 0} followers</div>
              </div>
            </div>
            {getToken() && recipe.author?._id !== JSON.parse(localStorage.getItem("user"))?._id && (
              <button onClick={handleFollow} className={`btn rounded-pill px-4 btn-sm ${isFollowing ? 'btn-outline-secondary' : 'btn-danger'}`}>
                {isFollowing ? 'Đang theo dõi' : 'Theo dõi'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ================= SECTION 2: CONTENT ================= */}
      <div className="row g-5 mb-5">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 sticky-top" style={{ top: "20px" }}>
            <div className="card-header bg-dark text-white py-3 fw-bold fs-5">🛒 Nguyên liệu</div>
            <div className="card-body p-4 bg-light-orange">
              {cleanIngredients.map((item, idx) => (
                <div key={idx} className="form-check mb-3">
                  <input className="form-check-input border-danger" type="checkbox" id={`ing-${idx}`} />
                  <label className="form-check-label ms-2 fs-5 clickable-label" htmlFor={`ing-${idx}`}>{item}</label>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-8">
          <h3 className="fw-bold mb-4 border-start border-danger border-5 ps-3">Các bước thực hiện</h3>
          <div className="steps-container">
            {cleanSteps.map((step, idx) => (
              <div key={idx} className="d-flex mb-5 position-relative">
                <div className="step-circle">{idx + 1}</div>
                <div className="ms-4 w-100 pb-3 border-bottom">
                  <p className="fs-5 text-dark mb-0 lh-base">{step}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ================= SECTION 3: COMMENTS ================= */}
      <div className="mt-5 pt-5 border-top">
        <h3 className="fw-bold mb-4">💬 Bình luận ({recipe.comments?.length || 0})</h3>
        
        <div className="card border-0 shadow-sm rounded-4 p-4 mb-5 bg-white border">
          {error && <div className="alert alert-danger py-2">{error}</div>}
          <form onSubmit={handleCommentSubmit}>
            <textarea 
              className="form-control border-0 bg-light rounded-4 mb-3 p-3 shadow-none" 
              rows="3"
placeholder="Chia sẻ suy nghĩ của bạn về món ăn này..." 
              value={comment} 
              onChange={e => setComment(e.target.value)}
            ></textarea>
            <div className="text-end">
              <button className="btn btn-danger px-5 rounded-pill fw-bold py-2 shadow-sm">Gửi bình luận</button>
            </div>
          </form>
        </div>

        <div className="comment-list">
          {recipe.comments && recipe.comments.length > 0 ? (
            recipe.comments.map((c) => (
              <div key={c._id} className="comment-item-box p-4 rounded-4 mb-3 shadow-sm bg-white border-start border-danger border-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="fw-bold text-dark fs-5">{c.user?.name || "Người dùng ẩn danh"}</span>
                  <small className="text-muted">{new Date(c.createdAt).toLocaleString("vi-VN")}</small>
                </div>
                <p className="mb-3 text-secondary fs-6">{c.content}</p>
                
                {/* Reply Button - Only for recipe author (chef) */}
                {currentUser && recipe.author?._id === currentUser._id && (
                  <button
                    onClick={() => toggleReplyForm(c._id)}
                    className="btn btn-sm btn-outline-danger rounded-pill mb-3"
                  >
                    {expandedComments[c._id] ? "❌ Hủy" : "💬 Trả lời"}
                  </button>
                )}
                
                {/* Reply Form - Visible only when toggled and user is chef */}
                {currentUser && recipe.author?._id === currentUser._id && expandedComments[c._id] && (
                  <div className="reply-form mt-3 p-3 bg-light rounded-3">
                    <textarea
                      className="form-control border-0 bg-white rounded-3 mb-2 p-2"
                      rows="2"
                      placeholder="Viết trả lời của bạn..."
                      value={replyText[c._id] || ""}
                      onChange={(e) => setReplyText(prev => ({
                        ...prev,
                        [c._id]: e.target.value
                      }))}
                    ></textarea>
                    <div className="d-flex gap-2">
                      <button
                        onClick={() => handleReplySubmit(c._id)}
                        className="btn btn-sm btn-danger rounded-pill px-4"
                      >
                        Gửi trả lời
                      </button>
                      <button
                        onClick={() => toggleReplyForm(c._id)}
                        className="btn btn-sm btn-outline-secondary rounded-pill px-4"
                      >
                        Hủy
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Replies List */}
                {c.replies && c.replies.length > 0 && (
                  <div className="replies-container mt-3 pt-3 border-top">
                    <div className="fw-bold text-muted mb-2 small">📌 {c.replies.length} trả lời:</div>
                    {c.replies.map((reply) => (
                      <div key={reply._id} className="reply-item p-3 mb-2 bg-light rounded-3 border-start border-info border-2">
                        <div className="d-flex justify-content-between align-items-start mb-1">
                          <div>
                            <span className="fw-bold text-info small">👨‍🍳 {reply.user?.name || "Đầu bếp ẩn danh"}</span>
                            <small className="text-muted ms-2">{new Date(reply.createdAt).toLocaleString("vi-VN")}</small>
                          </div>
                          {/* Delete button - only for reply author or recipe author */}
                          {currentUser && (currentUser._id === reply.user?._id || recipe.author?._id === currentUser._id) && (
                            <button
                              onClick={() => handleDeleteReply(c._id, reply._id)}
                              className="btn btn-sm btn-outline-danger rounded-circle p-0"
                              style={{ width: "28px", height: "28px", lineHeight: "20px" }}
                              title="Xóa trả lời"
                            >
                              ✕
                            </button>
                          )}
                        </div>
                        <p className="mb-0 text-secondary small">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center text-muted py-4">Chưa có bình luận nào. Hãy là người đầu tiên!</div>
          )}
        </div>
      </div>

      {/* ================= SECTION 4: RATINGS ================= */}
      <div className="mt-5 pt-5 border-top">
        <h3 className="fw-bold mb-4">⭐ Đánh Giá ({recipe.ratings?.length || 0})</h3>
        
        {/* Rating Submission Card */}
        <div className="card border-0 shadow-sm rounded-4 p-5 mb-5 bg-white border" style={{ background: 'linear-gradient(135deg, #fff7f0 0%, #fff5f1 100%)' }}>
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="text-muted mb-3">Bạn thấy công thức này như thế nào?</p>
              <div className="d-flex gap-3 align-items-center mb-4">
                <div className="d-flex gap-2" style={{ fontSize: '2.5em' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      onClick={() => handleRatingSubmit(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      style={{
                        cursor: 'pointer',
                        color: star <= (hoverRating || ratingValue) ? '#ffc107' : '#ddd',
                        transition: 'all 0.2s ease',
                        transform: star <= (hoverRating || ratingValue) ? 'scale(1.15)' : 'scale(1)',
                      }}
                    >
                      ★
                    </span>
                  ))}
                </div>
                {(ratingValue || hoverRating) && (
                  <span className="fs-5 fw-bold text-warning">
                    {hoverRating || ratingValue} sao
                  </span>
                )}
              </div>
              {ratingSubmitted && (
                <div className="alert alert-success alert-dismissible fade show py-2" role="alert">
                  ✓ Cảm ơn bạn đã đánh giá!
                </div>
              )}
            </div>
            <div className="col-md-6">
              <div className="text-center">
                <div className="display-4 fw-bold text-warning mb-2">{averageRating}</div>
                <div className="d-flex justify-content-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} style={{ color: star <= Math.round(averageRating) ? '#ffc107' : '#ddd', fontSize: '1.5em' }}>
                      ★
                    </span>
                  ))}
                </div>
                <small className="text-muted">dựa trên {recipe.ratings?.length || 0} đánh giá</small>
              </div>
            </div>
          </div>
        </div>

        {/* Ratings List */}
        <div className="ratings-list">
          {recipe.ratings && recipe.ratings.length > 0 ? (
            recipe.ratings.map((rating, idx) => (
              <div key={idx} className="card border-0 shadow-sm rounded-3 p-3 mb-3 bg-white">
                <div className="d-flex justify-content-between align-items-start">
                  <div>
                    <div className="d-flex gap-2 align-items-center mb-2">
                      <span className="fw-bold text-dark">{rating.user?.name || "Người dùng ẩn danh"}</span>
                      <div className="d-flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span key={star} style={{ color: star <= rating.star ? '#ffc107' : '#ddd', fontSize: '1em' }}>
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <small className="text-muted">{new Date(rating.createdAt).toLocaleString("vi-VN")}</small>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-muted py-4">Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá!</div>
          )}
        </div>
      </div>
    </div>
  );
}