import React from "react";
import { useNavigate, Link } from "react-router-dom";

export default function RecipeCard({ recipe, showActions = false, onDelete }) {
  const navigate = useNavigate();

  const styles = {
    card: {
      borderRadius: "12px",
      padding: "15px",
      backgroundColor: "#fff",
      cursor: "pointer",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
      border: "1px solid #e0e0e0",
      overflow: "hidden",
    },
    imageContainer: {
      borderRadius: "8px",
      overflow: "hidden",
      marginBottom: "12px",
      height: "160px",
    },
    image: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
    },
    placeholderImage: {
      width: "100%",
      height: "100%",
      backgroundColor: "#f0f0f0",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#999",
      fontSize: "2em",
    },
    content: {
      padding: "0 8px",
    },
    title: {
      fontSize: "1.05em",
      fontWeight: "600",
      margin: "8px 0",
      color: "#333",
    },
    author: {
      fontSize: "0.85em",
      color: "#666",
      margin: "4px 0",
    },
    rating: {
      fontSize: "0.85em",
      color: "#ff6b6b",
      margin: "4px 0",
    },
    actionContainer: {
      display: "flex",
      gap: "8px",
      marginTop: "12px",
    },
    button: {
      flex: 1,
      padding: "8px 12px",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontSize: "0.9em",
      fontWeight: "600",
    },
    editButton: {
      backgroundColor: "#2196F3",
      color: "#fff",
    },
    deleteButton: {
      backgroundColor: "#f44336",
      color: "#fff",
    },
  };

  return (
    <div style={styles.card}>
      <div onClick={() => navigate(`/detail/${recipe._id}`)} style={{ cursor: "pointer" }}>
        <div style={styles.imageContainer}>
          {recipe.image ? (
            <img
              src={`http://localhost:5000${recipe.image}`}
              alt={recipe.title}
              style={styles.image}
            />
          ) : (
            <div style={styles.placeholderImage}>
              🍳
            </div>
          )}
        </div>

        <div style={styles.content}>
          <h3 style={styles.title}>{recipe.title}</h3>
          <p style={styles.author}>👨‍🍳 {recipe.author.name}</p>
          <p style={styles.rating}>⭐ {recipe.ratings.length} đánh giá</p>
        </div>
      </div>

      {showActions && (
        <div style={styles.actionContainer}>
          <Link to={`/chef/edit/${recipe._id}`} style={{ flex: 1 }}>
            <button style={{ ...styles.button, ...styles.editButton, width: "100%" }}>
              ✏️ Sửa
            </button>
          </Link>
          <button 
            style={{ ...styles.button, ...styles.deleteButton }}
            onClick={onDelete}
          >
            🗑️ Xóa
          </button>
        </div>
      )}
    </div>
  );
}
