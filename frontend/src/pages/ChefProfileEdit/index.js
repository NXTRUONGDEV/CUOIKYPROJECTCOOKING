import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { getToken, authHeader } from "../../utils/auth";

const ChefProfileEdit = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
  });
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const userStr = localStorage.getItem("user");
      const user = userStr ? JSON.parse(userStr) : null;
      if (user) {
        const res = await axios.get(
          `http://localhost:5000/api/users/${user._id}`,
          authHeader()
        );
        setFormData({
          name: res.data.name || "",
          bio: res.data.bio || "",
        });
      }
    } catch (err) {
      console.error("Error fetching user data:", err);
      setError("Không thể tải dữ liệu hồ sơ");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
        setError("Vui lòng chọn file ảnh (JPEG, PNG)");
        return;
      }
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setError("Kích thước ảnh không được vượt quá 5MB");
        return;
      }
      setAvatar(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
      setError("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const userStr = localStorage.getItem("user");
      const user = userStr ? JSON.parse(userStr) : null;
      if (!user) {
        setError("Vui lòng đăng nhập lại");
        navigate("/login");
        return;
      }

      // Upload avatar if selected
      if (avatar) {
        const formDataAvatar = new FormData();
        formDataAvatar.append("avatar", avatar);

        try {
          const avatarRes = await axios.post(
            `http://localhost:5000/api/users/${user._id}/avatar`,
            formDataAvatar,
            {
              headers: {
                "Content-Type": "multipart/form-data",
                Authorization: `Bearer ${getToken()}`,
              },
            }
          );
          console.log("Avatar uploaded:", avatarRes.data);
        } catch (avatarErr) {
          console.error("Avatar upload error:", avatarErr);
          setError("Lỗi tải lên ảnh: " + (avatarErr.response?.data?.message || avatarErr.message));
          setLoading(false);
          return;
        }
      }

      // Update user profile
      const updateRes = await axios.put(
        `http://localhost:5000/api/users/${user._id}`,
        {
          name: formData.name,
          bio: formData.bio,
        },
        authHeader()
      );

      // Update localStorage
      const updatedUser = {
        ...user,
        name: updateRes.data.name,
        bio: updateRes.data.bio,
      };
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setSuccess("✅ Cập nhật hồ sơ thành công!");
      setTimeout(() => {
        navigate("/chef/dashboard");
      }, 1500);
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(
        err.response?.data?.message ||
          "Lỗi cập nhật hồ sơ. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      padding: "40px 20px",
      maxWidth: "600px",
      margin: "0 auto",
      minHeight: "100vh",
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      backgroundColor: "#f5f5f5",
    },
    card: {
      backgroundColor: "white",
      borderRadius: "12px",
      padding: "40px",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
    },
    title: {
      fontSize: "2em",
      color: "#333",
      fontWeight: "700",
      marginBottom: "30px",
      textAlign: "center",
    },
    formGroup: {
      marginBottom: "25px",
    },
    label: {
      display: "block",
      fontSize: "0.95em",
      fontWeight: "600",
      color: "#333",
      marginBottom: "8px",
    },
    input: {
      width: "100%",
      padding: "12px",
      fontSize: "1em",
      border: "2px solid #e0e0e0",
      borderRadius: "6px",
      fontFamily: "inherit",
      boxSizing: "border-box",
      transition: "border-color 0.3s ease",
    },
    textarea: {
      width: "100%",
      padding: "12px",
      fontSize: "1em",
      border: "2px solid #e0e0e0",
      borderRadius: "6px",
      fontFamily: "inherit",
      boxSizing: "border-box",
      minHeight: "100px",
      resize: "vertical",
      transition: "border-color 0.3s ease",
    },
    fileInput: {
      width: "100%",
      padding: "12px",
      fontSize: "0.9em",
      border: "2px dashed #667eea",
      borderRadius: "6px",
      cursor: "pointer",
      boxSizing: "border-box",
      backgroundColor: "#f9f9f9",
    },
    previewContainer: {
      marginTop: "15px",
      textAlign: "center",
    },
    preview: {
      width: "150px",
      height: "150px",
      borderRadius: "50%",
      objectFit: "cover",
      border: "3px solid #667eea",
    },
    buttonGroup: {
      display: "flex",
      gap: "12px",
      marginTop: "30px",
    },
    submitButton: {
      flex: 1,
      padding: "14px",
      fontSize: "1em",
      fontWeight: "600",
      color: "white",
      backgroundColor: "#667eea",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer",
      transition: "all 0.3s ease",
    },
    cancelButton: {
      flex: 1,
      padding: "14px",
      fontSize: "1em",
      fontWeight: "600",
      color: "#667eea",
      backgroundColor: "transparent",
      border: "2px solid #667eea",
      borderRadius: "6px",
      cursor: "pointer",
      transition: "all 0.3s ease",
    },
    alert: {
      padding: "15px",
      borderRadius: "6px",
      marginBottom: "20px",
      fontSize: "0.95em",
      fontWeight: "500",
    },
    errorAlert: {
      backgroundColor: "#ffebee",
      color: "#c62828",
      border: "1px solid #ef5350",
    },
    successAlert: {
      backgroundColor: "#e8f5e9",
      color: "#2e7d32",
      border: "1px solid #66bb6a",
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>✏️ Chỉnh Sửa Hồ Sơ</h2>

        {error && (
          <div style={{ ...styles.alert, ...styles.errorAlert }}>
            {error}
          </div>
        )}
        {success && (
          <div style={{ ...styles.alert, ...styles.successAlert }}>
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Avatar Upload */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Ảnh Đại Diện</label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              onChange={handleAvatarChange}
              style={styles.fileInput}
            />
            <p style={{ fontSize: "0.8em", color: "#999", marginTop: "8px" }}>
              Định dạng: JPEG, PNG. Tối đa 5MB
            </p>
            {avatarPreview && (
              <div style={styles.previewContainer}>
                <p style={{ fontSize: "0.9em", color: "#666", marginBottom: "10px" }}>
                  Xem trước:
                </p>
                <img src={avatarPreview} alt="Preview" style={styles.preview} />
              </div>
            )}
          </div>

          {/* Name Field */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Tên Đầu Bếp</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Nhập tên của bạn"
              style={styles.input}
              required
              onFocus={(e) => {
                e.target.style.borderColor = "#667eea";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e0e0e0";
              }}
            />
          </div>

          {/* Bio Field */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Giới Thiệu Bản Thân</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              placeholder="Chia sẻ một chút về bạn và sở thích nấu ăn của bạn..."
              style={styles.textarea}
              onFocus={(e) => {
                e.target.style.borderColor = "#667eea";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e0e0e0";
              }}
            />
          </div>

          {/* Buttons */}
          <div style={styles.buttonGroup}>
            <button
              type="button"
              onClick={() => navigate("/chef/dashboard")}
              style={styles.cancelButton}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "#f0f0f0";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "transparent";
              }}
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              style={styles.submitButton}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = "#5568d3";
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow =
                  "0 6px 16px rgba(102, 126, 234, 0.4)";
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = "#667eea";
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "none";
              }}
              disabled={loading}
            >
              {loading ? "⏳ Đang cập nhật..." : "💾 Lưu Thay Đổi"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChefProfileEdit;
