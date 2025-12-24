import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { getToken, authHeader } from "../../utils/auth";

export default function ProfileChef() {
  const { chefId } = useParams();
  const [chef, setChef] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  useEffect(() => {
    fetchChefData();
  }, [chefId]);

  const fetchChefData = async () => {
    try {
      setLoading(true);
      // Fetch user (chef) data
      const userRes = await axios.get(`http://localhost:5000/api/users/${chefId}`);
      setChef(userRes.data);

      // Check if current user is following this chef
      if (getToken()) {
        try {
          const followCheckRes = await axios.get(
            `http://localhost:5000/api/follow/check/${chefId}`,
            authHeader()
          );
          setIsFollowing(followCheckRes.data.isFollowing || false);
        } catch (err) {
          setIsFollowing(false);
        }
      }

      // Fetch all recipes and filter by this chef
      const recipesRes = await axios.get("http://localhost:5000/api/recipes");
      const chefRecipes = recipesRes.data.filter(r => r.author?._id === chefId);
      setRecipes(chefRecipes);
    } catch (err) {
      console.error("Error fetching chef data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!getToken()) {
      alert("Bạn cần đăng nhập để theo dõi đầu bếp.");
      return;
    }

    setFollowLoading(true);
    try {
      const response = await axios.post(
        `http://localhost:5000/api/follow/${chefId}`,
        {},
        authHeader()
      );
      setIsFollowing(response.data.isFollowing);
    } catch (err) {
      console.error("Error following chef:", err);
      alert("Thao tác thất bại!");
    } finally {
      setFollowLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "40px 20px", minHeight: "100vh" }}>
        <p>Đang tải thông tin đầu bếp...</p>
      </div>
    );
  }

  if (!chef) {
    return (
      <div style={{ textAlign: "center", padding: "40px 20px", minHeight: "100vh" }}>
        <h3>Không tìm thấy đầu bếp này</h3>
      </div>
    );
  }

  const styles = {
    container: {
      minHeight: "100vh",
      backgroundColor: "#f5f5f5",
      padding: "40px 20px",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    maxWidth: {
      maxWidth: "1200px",
      margin: "0 auto",
    },
    headerSection: {
      backgroundColor: "white",
      padding: "40px",
      borderRadius: "12px",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      marginBottom: "40px",
      display: "flex",
      gap: "30px",
      alignItems: "flex-start",
    },
    avatar: {
      width: "150px",
      height: "150px",
      borderRadius: "50%",
      backgroundColor: "#667eea",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "3em",
      fontWeight: "700",
      flexShrink: 0,
      objectFit: "cover",
    },
    chefInfo: {
      flex: 1,
    },
    chefName: {
      fontSize: "2.5em",
      fontWeight: "700",
      color: "#333",
      marginBottom: "10px",
    },
    chefRole: {
      fontSize: "1em",
      color: "#999",
      textTransform: "uppercase",
      letterSpacing: "1px",
      marginBottom: "15px",
    },
    chefBio: {
      fontSize: "1em",
      color: "#666",
      marginBottom: "20px",
      lineHeight: "1.6",
    },
    statsRow: {
      display: "flex",
      gap: "30px",
      marginBottom: "20px",
    },
    statItem: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    },
    statNumber: {
      fontSize: "1.8em",
      fontWeight: "700",
      color: "#667eea",
    },
    statLabel: {
      fontSize: "0.9em",
      color: "#999",
      marginTop: "5px",
    },
    followButton: {
      padding: "12px 28px",
      fontSize: "1em",
      fontWeight: "600",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      transition: "all 0.3s ease",
      backgroundColor: isFollowing ? "#ccc" : "#667eea",
      color: isFollowing ? "#333" : "white",
    },
    recipesSection: {
      marginTop: "40px",
    },
    sectionTitle: {
      fontSize: "2em",
      fontWeight: "700",
      color: "#333",
      marginBottom: "20px",
      paddingBottom: "10px",
      borderBottom: "2px solid #ddd",
    },
    recipesGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
      gap: "20px",
    },
    recipeCard: {
      backgroundColor: "white",
      borderRadius: "12px",
      overflow: "hidden",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      transition: "all 0.3s ease",
      cursor: "pointer",
    },
    recipeCardHover: {
      transform: "translateY(-5px)",
      boxShadow: "0 8px 16px rgba(0, 0, 0, 0.15)",
    },
    recipeImage: {
      width: "100%",
      height: "200px",
      objectFit: "cover",
      backgroundColor: "#f0f0f0",
    },
    recipeContent: {
      padding: "15px",
    },
    recipeTitle: {
      fontSize: "1.1em",
      fontWeight: "600",
      color: "#333",
      marginBottom: "8px",
    },
    recipeDescription: {
      fontSize: "0.9em",
      color: "#666",
      marginBottom: "10px",
      lineHeight: "1.4",
    },
    viewButton: {
      display: "block",
      width: "100%",
      padding: "10px",
      backgroundColor: "#667eea",
      color: "white",
      border: "none",
      borderRadius: "6px",
      textDecoration: "none",
      textAlign: "center",
      fontWeight: "600",
      marginTop: "10px",
      cursor: "pointer",
      transition: "all 0.3s ease",
    },
    emptyState: {
      textAlign: "center",
      padding: "40px 20px",
      backgroundColor: "white",
      borderRadius: "12px",
      color: "#999",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        {/* Chef Header */}
        <div style={styles.headerSection}>
          {chef.avatar ? (
            <img 
              src={`http://localhost:5000${chef.avatar}`} 
              alt={chef.name}
              style={styles.avatar}
            />
          ) : (
            <div style={styles.avatar}>
              {chef.name?.charAt(0).toUpperCase()}
            </div>
          )}

          <div style={styles.chefInfo}>
            <h1 style={styles.chefName}>{chef.name}</h1>
            <p style={styles.chefRole}>{chef.role}</p>
            {chef.bio && <p style={styles.chefBio}>{chef.bio}</p>}

            <div style={styles.statsRow}>
              <div style={styles.statItem}>
                <div style={styles.statNumber}>{recipes.length}</div>
                <div style={styles.statLabel}>Công thức</div>
              </div>
              <div style={styles.statItem}>
                <div style={styles.statNumber}>{chef.followers?.length || 0}</div>
                <div style={styles.statLabel}>Người theo dõi</div>
              </div>
            </div>

            {getToken() && (
              <button
                onClick={handleFollow}
                disabled={followLoading}
                style={{
                  ...styles.followButton,
                  opacity: followLoading ? 0.7 : 1,
                }}
                onMouseEnter={(e) => {
                  if (!followLoading) {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow = "0 4px 12px rgba(102, 126, 234, 0.3)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateY(0)";
                  e.target.style.boxShadow = "none";
                }}
              >
                {isFollowing ? "✓ Đang theo dõi" : "➕ Theo dõi"}
              </button>
            )}
          </div>
        </div>

        {/* Chef Recipes */}
        <div style={styles.recipesSection}>
          <h2 style={styles.sectionTitle}>👨‍🍳 Công Thức Của {chef.name}</h2>

          {recipes.length === 0 ? (
            <div style={styles.emptyState}>
              <p>Đầu bếp này chưa đăng công thức nào.</p>
            </div>
          ) : (
            <div style={styles.recipesGrid}>
              {recipes.map((recipe) => (
                <div
                  key={recipe._id}
                  style={styles.recipeCard}
                  onMouseEnter={(e) =>
                    Object.assign(e.currentTarget.style, styles.recipeCardHover)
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
                    style={styles.recipeImage}
                  />
                  <div style={styles.recipeContent}>
                    <h3 style={styles.recipeTitle}>{recipe.title}</h3>
                    <p style={styles.recipeDescription}>
                      {recipe.description?.substring(0, 80)}...
                    </p>
                    <Link
                      to={`/detail/${recipe._id}`}
                      style={styles.viewButton}
                      onMouseEnter={(e) =>
                        (e.target.style.backgroundColor = "#5568d3")
                      }
                      onMouseLeave={(e) =>
                        (e.target.style.backgroundColor = "#667eea")
                      }
                    >
                      Xem Chi Tiết
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
