import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { getToken, authHeader } from "../../utils/auth";

export default function MyFollowing() {
  const navigate = useNavigate();
  const [following, setFollowing] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!getToken()) {
      navigate("/login");
      return;
    }
    fetchFollowing();
  }, []);

  const fetchFollowing = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        "http://localhost:5000/api/follow/my/following",
        authHeader()
      );
      setFollowing(res.data || []);
    } catch (err) {
      console.error("Error fetching following:", err);
      setFollowing([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUnfollow = async (chefId) => {
    try {
      await axios.post(
        `http://localhost:5000/api/follow/${chefId}`,
        {},
        authHeader()
      );
      setFollowing(following.filter(chef => chef._id !== chefId));
    } catch (err) {
      alert("Bỏ theo dõi thất bại!");
    }
  };

  const filteredFollowing = following.filter(chef =>
    chef.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
      gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
      gap: "20px",
      marginTop: "30px",
    },
    card: {
      backgroundColor: "white",
      borderRadius: "12px",
      padding: "25px",
      textAlign: "center",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.1)",
      transition: "all 0.3s ease",
    },
    cardHover: {
      transform: "translateY(-5px)",
      boxShadow: "0 8px 16px rgba(0, 0, 0, 0.15)",
    },
    avatar: {
      width: "80px",
      height: "80px",
      borderRadius: "50%",
      margin: "0 auto 15px",
      backgroundColor: "#667eea",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: "2em",
      fontWeight: "700",
    },
    chefName: {
      fontSize: "1.3em",
      fontWeight: "600",
      color: "#333",
      marginBottom: "8px",
    },
    chefRole: {
      fontSize: "0.85em",
      color: "#999",
      marginBottom: "15px",
      textTransform: "uppercase",
      letterSpacing: "0.5px",
    },
    buttonGroup: {
      display: "flex",
      gap: "10px",
    },
    viewButton: {
      flex: 1,
      padding: "10px 15px",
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
      transition: "all 0.3s ease",
    },
    unfollowButton: {
      flex: 1,
      padding: "10px 15px",
      backgroundColor: "#ff6b6b",
      color: "white",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      fontWeight: "600",
      fontSize: "0.9em",
      transition: "all 0.3s ease",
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
          <p>Đang tải danh sách đang theo dõi...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.maxWidth}>
        <div style={styles.header}>
          <h1 style={styles.title}>Những Đầu Bếp Tôi Đang Theo Dõi</h1>
          <p style={styles.subtitle}>
            {filteredFollowing.length} đầu bếp đang được theo dõi
          </p>
        </div>

        {following.length > 0 && (
          <div style={styles.searchSection}>
            <input
              type="text"
              placeholder="Tìm đầu bếp..."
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

        {filteredFollowing.length > 0 ? (
          <div style={styles.grid}>
            {filteredFollowing.map((chef) => (
              <div
                key={chef._id}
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
                <div style={styles.avatar}>
                  {chef.name?.charAt(0).toUpperCase()}
                </div>
                <h3 style={styles.chefName}>{chef.name}</h3>
                <p style={styles.chefRole}>{chef.role}</p>

                <div style={styles.buttonGroup}>
                  <Link
                    to={`/profile-chef/${chef._id}`}
                    style={{ ...styles.viewButton, textDecoration: "none" }}
                    onMouseEnter={(e) =>
                      (e.target.style.backgroundColor = "#5568d3")
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.backgroundColor = "#667eea")
                    }
                  >
                    Xem Hồ Sơ
                  </Link>
                  <button
                    onClick={() => handleUnfollow(chef._id)}
                    style={styles.unfollowButton}
                    onMouseEnter={(e) =>
                      (e.target.style.backgroundColor = "#ff5252")
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.backgroundColor = "#ff6b6b")
                    }
                  >
                    Bỏ Theo Dõi
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>👨‍🍳</div>
            <h3>Chưa theo dõi đầu bếp nào</h3>
            <p>Tìm kiếm và theo dõi những đầu bếp yêu thích của bạn!</p>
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
