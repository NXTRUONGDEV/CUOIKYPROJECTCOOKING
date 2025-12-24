import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

export default function Login({ setUser }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      setUser(res.data.user);

      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Đăng nhập thất bại");
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      padding: "20px",
    },
    card: {
      backgroundColor: "white",
      borderRadius: "20px",
      boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
      overflow: "hidden",
      maxWidth: "480px",
      width: "100%",
      display: "flex",
      minHeight: "550px",
    },
    left: {
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      color: "white",
      padding: "50px 40px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      flex: "0 0 40%",
    },
    right: {
      padding: "50px 40px",
      flex: "1",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    },
    logoSection: {
      marginBottom: "30px",
    },
    logo: {
      fontSize: "3em",
      marginBottom: "15px",
    },
    leftTitle: {
      fontSize: "1.8em",
      fontWeight: "700",
      marginBottom: "15px",
      lineHeight: "1.4",
    },
    leftSubtitle: {
      fontSize: "0.95em",
      opacity: "0.9",
      lineHeight: "1.6",
    },
    title: {
      fontSize: "2em",
      color: "#333",
      marginBottom: "10px",
      fontWeight: "700",
    },
    subtitle: {
      fontSize: "0.95em",
      color: "#999",
      marginBottom: "35px",
    },
    formGroup: {
      marginBottom: "20px",
    },
    label: {
      display: "block",
      fontSize: "0.9em",
      fontWeight: "600",
      color: "#333",
      marginBottom: "8px",
    },
    inputWrapper: {
      position: "relative",
      display: "flex",
      alignItems: "center",
    },
    input: {
      width: "100%",
      padding: "14px 16px",
      border: "2px solid #e0e0e0",
      borderRadius: "10px",
      fontSize: "1em",
      fontFamily: "inherit",
      transition: "all 0.3s ease",
      boxSizing: "border-box",
    },
    togglePassword: {
      position: "absolute",
      right: "15px",
      cursor: "pointer",
      background: "none",
      border: "none",
      fontSize: "1.1em",
      color: "#667eea",
    },
    submitButton: {
      width: "100%",
      padding: "14px",
      marginTop: "10px",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      color: "white",
      border: "none",
      borderRadius: "10px",
      fontSize: "1.05em",
      fontWeight: "700",
      cursor: "pointer",
      transition: "all 0.3s ease",
      boxShadow: "0 8px 20px rgba(102, 126, 234, 0.3)",
    },
    error: {
      backgroundColor: "#ffebee",
      border: "2px solid #f44336",
      color: "#c62828",
      padding: "12px 16px",
      borderRadius: "8px",
      marginBottom: "20px",
      fontSize: "0.95em",
    },
    footer: {
      marginTop: "25px",
      textAlign: "center",
      color: "#666",
      fontSize: "0.95em",
    },
    link: {
      color: "#667eea",
      textDecoration: "none",
      fontWeight: "600",
      marginLeft: "5px",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Left Side */}
        <div style={styles.left}>
          <div style={styles.logoSection}>
            <div style={styles.logo}>👨‍🍳</div>
            <div style={styles.leftTitle}>Chào mừng quay lại!</div>
          </div>
          <div style={styles.leftSubtitle}>
            Đăng nhập để quản lý công thức nấu ăn của bạn và chia sẻ kinh nghiệm với cộng đồng.
          </div>
        </div>

        {/* Right Side */}
        <div style={styles.right}>
          <h2 style={styles.title}>Đăng Nhập</h2>
          <p style={styles.subtitle}>Nhập thông tin của bạn để tiếp tục</p>

          {error && <div style={styles.error}>⚠️ {error}</div>}

          <form onSubmit={handleLogin}>
            {/* Email Field */}
            <div style={styles.formGroup}>
              <label style={styles.label}>📧 Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="example@email.com"
                style={styles.input}
                onFocus={(e) => {
                  e.target.style.borderColor = "#667eea";
                  e.target.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e0e0e0";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Password Field */}
            <div style={styles.formGroup}>
              <label style={styles.label}>🔐 Mật Khẩu</label>
              <div style={styles.inputWrapper}>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Nhập mật khẩu của bạn"
                  style={styles.input}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#667eea";
                    e.target.style.boxShadow = "0 0 0 3px rgba(102, 126, 234, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e0e0e0";
                    e.target.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  style={styles.togglePassword}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              style={styles.submitButton}
              disabled={loading}
              onMouseOver={(e) => {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 12px 28px rgba(102, 126, 234, 0.4)";
              }}
              onMouseOut={(e) => {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 8px 20px rgba(102, 126, 234, 0.3)";
              }}
            >
              {loading ? "⏳ Đang đăng nhập..." : "🚀 Đăng Nhập"}
            </button>
          </form>

          {/* Footer */}
          <div style={styles.footer}>
            Chưa có tài khoản?
            <Link to="/register" style={styles.link}>
              Đăng ký ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
