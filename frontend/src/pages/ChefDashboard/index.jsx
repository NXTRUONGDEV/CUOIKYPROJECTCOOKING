import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import axios from "axios";
import { getToken, authHeader } from "../../utils/auth";
import MyRecipes from "./MyRecipes";

const ChefDashboard = () => {
  const navigate = useNavigate();
  const [chef, setChef] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChefData();
  }, []);

  const fetchChefData = async () => {
    try {
      const userStr = localStorage.getItem("user");
      const user = userStr ? JSON.parse(userStr) : null;
      if (user) {
        const res = await axios.get(
          `http://localhost:5000/api/users/${user._id}`,
          authHeader()
        );
        setChef(res.data);
      }
    } catch (err) {
      console.error("Error fetching chef data:", err);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    dashboardContainer: {
      padding: '40px 20px', 
      maxWidth: '1400px', 
      margin: '0 auto', 
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      backgroundColor: '#f5f5f5',
      minHeight: '100vh',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '40px',
      paddingBottom: '20px',
      borderBottom: '2px solid #ddd',
    },
    headerContent: {
      display: 'flex',
      flexDirection: 'column',
      gap: '5px',
    },
    title: {
      fontSize: '2.8em', 
      color: '#333',
      fontWeight: '700',
      margin: 0,
    },
    subtitle: {
      fontSize: '1em',
      color: '#666',
      fontWeight: '400',
      margin: 0,
    },
    button: {
      backgroundColor: '#ff6b6b', 
      color: 'white',
      border: 'none',
      padding: '12px 28px', 
      borderRadius: '8px', 
      cursor: 'pointer',
      fontSize: '1em',
      fontWeight: '600',
      boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)',
      textDecoration: 'none', 
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      transition: 'all 0.3s ease',
    },
    profileSection: {
      marginBottom: '40px',
      backgroundColor: 'white',
      padding: '30px',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
      display: 'flex',
      gap: '30px',
      alignItems: 'center',
    },
    avatar: {
      width: '120px',
      height: '120px',
      borderRadius: '50%',
      backgroundColor: '#667eea',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '2.5em',
      fontWeight: '700',
      flexShrink: 0,
    },
    profileInfo: {
      flex: 1,
    },
    profileName: {
      fontSize: '1.5em',
      fontWeight: '700',
      color: '#333',
      marginBottom: '5px',
    },
    profileBio: {
      fontSize: '0.95em',
      color: '#666',
      marginBottom: '15px',
    },
    editButton: {
      backgroundColor: '#667eea',
      color: 'white',
      border: 'none',
      padding: '10px 20px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '0.9em',
      fontWeight: '600',
      transition: 'all 0.3s ease',
    },
    recipesSection: {
      marginTop: '30px',
      backgroundColor: 'white',
      padding: '35px 30px',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
    }
  };

  return (
    <div style={styles.dashboardContainer}>
      
      <div style={styles.header}>
        <div style={styles.headerContent}>
          <h2 style={styles.title}>
            👨‍🍳 Bảng Điều Khiển Đầu Bếp
          </h2>
          <p style={styles.subtitle}>Quản lý công thức và thông tin của bạn</p>
        </div>
        
        <Link to="/chef/add" style={{ textDecoration: 'none' }}>
          <button style={styles.button}>
            ➕ Thêm Công Thức Mới
          </button>
        </Link>
      </div>

      {/* Chef Profile Section */}
      {!loading && chef && (
        <div style={styles.profileSection}>
          {chef.avatar ? (
            <img 
              src={`http://localhost:5000${chef.avatar}`}
              alt={chef.name}
              style={{...styles.avatar, backgroundColor: 'transparent'}}
            />
          ) : (
            <div style={styles.avatar}>
              {chef.name?.charAt(0).toUpperCase() || 'C'}
            </div>
          )}
          <div style={styles.profileInfo}>
            <h3 style={styles.profileName}>{chef.name}</h3>
            <p style={styles.profileBio}>
              {chef.bio || "Chưa có mô tả. Cập nhật để cho người khác biết về bạn!"}
            </p>
            <p style={{ fontSize: '0.9em', color: '#999', marginBottom: '15px' }}>
              👥 {chef.followers?.length || 0} Người theo dõi
            </p>
            <button
              onClick={() => navigate('/chef/edit-profile')}
              style={styles.editButton}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#5568d3';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#667eea';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              ✏️ Chỉnh Sửa Hồ Sơ
            </button>
          </div>
        </div>
      )}

      <div style={styles.recipesSection}>
        <MyRecipes />
      </div>

    </div>
  );
};

export default ChefDashboard;