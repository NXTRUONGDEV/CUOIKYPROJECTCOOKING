import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (password !== confirmPassword) {
      setError("Mật khẩu không khớp!");
      return;
    }

    setLoading(true);
    try {
      await axios.post("http://localhost:5000/api/auth/register", { name, email, password });
      navigate("/login");
    } catch (err) {
      setError(err.response?.data?.message || "Đăng ký thất bại!");
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    },
    card: {
      display: 'flex',
      background: 'white',
      borderRadius: '20px',
      overflow: 'hidden',
      boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
      maxWidth: '900px',
      width: '100%',
    },
    leftPanel: {
      flex: '0 0 40%',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '40px 30px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      color: 'white',
      textAlign: 'center',
    },
    logo: {
      fontSize: '4em',
      marginBottom: '20px',
    },
    brandTitle: {
      fontSize: '1.8em',
      fontWeight: '700',
      marginBottom: '15px',
    },
    brandSubtitle: {
      fontSize: '0.95em',
      color: 'rgba(255, 255, 255, 0.9)',
      lineHeight: '1.6',
    },
    rightPanel: {
      flex: '0 0 60%',
      padding: '50px 40px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
    },
    formTitle: {
      fontSize: '2em',
      fontWeight: '700',
      color: '#333',
      marginBottom: '10px',
    },
    formSubtitle: {
      fontSize: '0.9em',
      color: '#666',
      marginBottom: '30px',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '18px',
    },
    inputGroup: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
    },
    inputIcon: {
      position: 'absolute',
      left: '15px',
      fontSize: '1.2em',
      pointerEvents: 'none',
    },
    input: {
      width: '100%',
      padding: '14px 15px 14px 45px',
      fontSize: '1em',
      border: '2px solid #e0e0e0',
      borderRadius: '8px',
      outline: 'none',
      transition: 'all 0.3s ease',
      boxSizing: 'border-box',
      backgroundColor: '#fafafa',
    },
    inputFocus: {
      borderColor: '#667eea',
      boxShadow: '0 0 0 3px rgba(102, 126, 234, 0.1)',
      backgroundColor: '#fff',
    },
    passwordInputContainer: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
    },
    passwordToggle: {
      position: 'absolute',
      right: '15px',
      background: 'none',
      border: 'none',
      fontSize: '1.2em',
      cursor: 'pointer',
      padding: '5px',
      color: '#666',
    },
    passwordInput: {
      width: '100%',
      padding: '14px 45px 14px 45px',
      fontSize: '1em',
      border: '2px solid #e0e0e0',
      borderRadius: '8px',
      outline: 'none',
      transition: 'all 0.3s ease',
      boxSizing: 'border-box',
      backgroundColor: '#fafafa',
    },
    errorMessage: {
      color: '#ff6b6b',
      fontSize: '0.9em',
      padding: '12px',
      backgroundColor: '#ffe0e0',
      borderRadius: '8px',
      marginBottom: '10px',
      border: '1px solid #ff9999',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    submitButton: {
      padding: '14px',
      fontSize: '1.05em',
      fontWeight: '600',
      color: 'white',
      backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      marginTop: '10px',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    submitButtonHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 6px 20px rgba(102, 126, 234, 0.4)',
    },
    loginLink: {
      marginTop: '20px',
      fontSize: '0.95em',
      color: '#666',
      textAlign: 'center',
    },
    linkText: {
      color: '#667eea',
      textDecoration: 'none',
      fontWeight: '600',
      cursor: 'pointer',
    },
  };

  const [focusedInput, setFocusedInput] = useState(null);

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Left Panel */}
        <div style={styles.leftPanel}>
          <div style={styles.logo}>👨‍🍳</div>
          <h2 style={styles.brandTitle}>Cooking Blog</h2>
          <p style={styles.brandSubtitle}>
            Chia sẻ những công thức nấu ăn tuyệt vời của bạn với cộng đồng. Tạo tài khoản ngay để bắt đầu!
          </p>
        </div>

        {/* Right Panel */}
        <div style={styles.rightPanel}>
          <h2 style={styles.formTitle}>Đăng Ký 📝</h2>
          <p style={styles.formSubtitle}>Tạo tài khoản mới để bắt đầu hành trình nấu ăn</p>

          {error && (
            <div style={styles.errorMessage}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Name Input */}
            <div style={styles.inputGroup}>
              <span style={styles.inputIcon}>👤</span>
              <input
                type="text"
                placeholder="Tên của bạn"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onFocus={() => setFocusedInput("name")}
                onBlur={() => setFocusedInput(null)}
                required
                style={{
                  ...styles.input,
                  ...(focusedInput === "name" && styles.inputFocus),
                }}
              />
            </div>

            {/* Email Input */}
            <div style={styles.inputGroup}>
              <span style={styles.inputIcon}>📧</span>
              <input
                type="email"
                placeholder="Email của bạn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocusedInput("email")}
                onBlur={() => setFocusedInput(null)}
                required
                style={{
                  ...styles.input,
                  ...(focusedInput === "email" && styles.inputFocus),
                }}
              />
            </div>

            {/* Password Input */}
            <div style={styles.passwordInputContainer}>
              <span style={styles.inputIcon}>🔐</span>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setFocusedInput("password")}
                onBlur={() => setFocusedInput(null)}
                required
                style={{
                  ...styles.passwordInput,
                  ...(focusedInput === "password" && styles.inputFocus),
                }}
              />
              <button
                type="button"
                style={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>

            {/* Confirm Password Input */}
            <div style={styles.passwordInputContainer}>
              <span style={styles.inputIcon}>🔒</span>
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Xác nhận mật khẩu"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onFocus={() => setFocusedInput("confirmPassword")}
                onBlur={() => setFocusedInput(null)}
                required
                style={{
                  ...styles.passwordInput,
                  ...(focusedInput === "confirmPassword" && styles.inputFocus),
                }}
              />
              <button
                type="button"
                style={styles.passwordToggle}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? "🙈" : "👁️"}
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                ...styles.submitButton,
                opacity: loading ? 0.7 : 1,
              }}
              onMouseEnter={(e) => !loading && Object.assign(e.target.style, styles.submitButtonHover)}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              {loading ? "Đang xử lý..." : "🚀 Tạo Tài Khoản"}
            </button>
          </form>

          {/* Login Link */}
          <div style={styles.loginLink}>
            Đã có tài khoản? 
            <Link to="/login" style={styles.linkText}>
              {" "}Đăng nhập ngay
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
