import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { getToken, authHeader } from "../../utils/auth";

export default function MyFavorites() {
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://localhost:5000/api/recipes/favorites", authHeader());
      setFavorites(res.data || []);
    } catch (err) {
      console.error("Error fetching favorites:", err);
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (recipeId) => {
    try {
      await axios.post(
        `http://localhost:5000/api/recipes/${recipeId}/favorite`,
        {},
        authHeader()
      );
      setFavorites(favorites.filter(r => r._id !== recipeId));
    } catch (err) {
      console.error("Error removing favorite:", err);
      const errorMsg = err.response?.data?.message || "Xóa khỏi yêu thích thất bại!";
      alert(errorMsg);
    }
  };

  const filteredFavorites = favorites.filter(recipe =>
    recipe.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const styles = {
    container: {
      minHeight: "100vh",
      backgroundColor: "#f5f5f5",
      padding: "40px 20px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    maxWidth: {
      maxWidth: "1400px",
      margin: "0 auto",
    },
    header: {
      marginBottom: "40px",
      paddingBottom: "20px",
      borderBottom: "2px solid #ddd",
    },
    title: {
      fontSize: "2.8em",
      color: "#333",
      fontWeight: "700",
      margin: "0 0 10px 0",
    },
    subtitle: {
      fontSize: "1em",
      color: "#666",
      fontWeight: "400",
      margin: 0,
    },
    searchSection: {
      marginBottom: "30px",
      display: "flex",
      gap: "10px",
    },
    searchInput: {
      flex: 1,
      padding: "12px 15px",
      fontSize: "1em",
      border: "2px solid #e0e0e0",
      borderRadius: "8px",
      outline: "none",
    },
    searchButton: {
      padding: "12px 24px",
      backgroundColor: "#667eea",
      color: "white",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "600",
      transition: "all 0.3s ease",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
      gap: "20px",
      marginTop: "30px",
    },
    card: {
      backgroundColor: "white",
      borderRadius: "12px",
      overflow: "hidden",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      transition: "all 0.3s ease",
      cursor: "pointer",
    },
    cardHover: {
      transform: "translateY(-5px)",
      boxShadow: "0 8px 16px rgba(0, 0, 0, 0.15)",
    },
    cardImage: {
      width: "100%",
      height: "200px",
      objectFit: "cover",
      backgroundColor: "#f0f0f0",
    },
    cardContent: {
      padding: "15px",
    },
    cardTitle: {
      fontSize: "1.1em",
      fontWeight: "600",
      color: "#333",
      marginBottom: "8px",
    },
    cardDescription: {
      fontSize: "0.9em",
      color: "#666",
      marginBottom: "10px",
      lineHeight: "1.4",
    },
    cardFooter: {
      display: "flex",
      gap: "10px",
      paddingTop: "10px",
      borderTop: "1px solid #e0e0e0",
    },
    viewButton: {
      flex: 1,
      padding: "8px 12px",
      backgroundColor: "#667eea",
      color: "white",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontWeight: "600",
      textDecoration: "none",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "0.9em",
    },
    removeButton: {
      flex: 1,
      padding: "8px 12px",
      backgroundColor: "#ff6b6b",
      color: "white",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "0.9em",
    },
    emptyState: {
      textAlign: "center",
      padding: "60px 20px",
      color: "#999",
    },
    emptyIcon: {
      fontSize: "4em",
      marginBottom: "20px",
    },
    loadingState: {
      textAlign: "center",
      padding: "40px 20px",
      color: "#666",
    },
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingState}>
          <p>Đang tải yêu thích của bạn...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        <div style={styles.header}>
          <h1 style={styles.title}> Công Thức Yêu Thích Của Tôi</h1>
          <p style={styles.subtitle}>
            {filteredFavorites.length} công thức đã được lưu
          </p>
        </div>

        {favorites.length > 0 && (
          <div style={styles.searchSection}>
            <input
              type="text"
              placeholder="Tìm công thức yêu thích..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
              onFocus={(e) => (e.target.style.borderColor = "#667eea")}
              onBlur={(e) => (e.target.style.borderColor = "#e0e0e0")}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                style={styles.searchButton}
                onMouseEnter={(e) => (e.target.style.backgroundColor = "#5568d3")}
                onMouseLeave={(e) => (e.target.style.backgroundColor = "#667eea")}
              >
                Xóa
              </button>
            )}
          </div>
        )}

        {filteredFavorites.length > 0 ? (
          <div style={styles.grid}>
            {filteredFavorites.map((recipe) => (
              <div
                key={recipe._id}
                style={styles.card}
                onMouseEnter={(e) =>
                  Object.assign(e.currentTarget.style, styles.cardHover)
                }
                onMouseLeave={(e) =>
                  Object.assign(e.currentTarget.style, {
                    transform: "translateY(0)",
                    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
                  })
                }
              >
                <img
                  src={
                    recipe.image
                      ? `http://localhost:5000${recipe.image}`
                      : "https://via.placeholder.com/280x200?text=No+Image"
                  }
                  alt={recipe.title}
                  style={styles.cardImage}
                />
                <div style={styles.cardContent}>
                  <h3 style={styles.cardTitle}>{recipe.title}</h3>
                  <p style={styles.cardDescription}>
                    {recipe.description?.substring(0, 80)}...
                  </p>
                  <div style={styles.cardFooter}>
                    <Link
                      to={`/detail/${recipe._id}`}
                      style={{ ...styles.viewButton, textDecoration: "none" }}
                    >
                      Xem Chi Tiết
                    </Link>
                    <button
                      onClick={() => handleRemoveFavorite(recipe._id)}
                      style={styles.removeButton}
                      onMouseEnter={(e) =>
                        (e.target.style.backgroundColor = "#ff5252")
                      }
                      onMouseLeave={(e) =>
                        (e.target.style.backgroundColor = "#ff6b6b")
                      }
                    >
                      Xóa ❌
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>💔</div>
            <h3>Chưa có công thức yêu thích nào</h3>
            <p>Khám phá những công thức tuyệt vời và thêm vào yêu thích!</p>
            <Link
              to="/"
              style={{
                marginTop: "20px",
                padding: "10px 20px",
                backgroundColor: "#667eea",
                color: "white",
                borderRadius: "6px",
                textDecoration: "none",
                display: "inline-block",
              }}
            >
              Khám Phá Công Thức
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
