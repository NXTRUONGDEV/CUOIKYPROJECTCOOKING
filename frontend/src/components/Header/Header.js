import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Header({ user, onLogout }) {

  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  // Xử lý tìm kiếm
  const handleSearch = (e) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    navigate(`/?search=${keyword}`);
    setKeyword("");
  };

  return (
    <header>
      <nav
        className="navbar navbar-expand-lg navbar-dark shadow-sm fixed-top"
        style={{
          background: "rgba(255,132,0,0.9)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid rgba(255,255,255,0.2)"
        }}
      >
        <div className="container-fluid">

          {/* LOGO */}
          <Link
            className="navbar-brand fw-bold fs-3 text-white d-flex align-items-center"
            to="/"
          >
            <i className="fas fa-hat-chef me-2 fs-2"></i>
            <span>Cooking Blog</span>
          </Link>

          {/* MOBILE TOGGLE */}
          <button
            className="navbar-toggler border-0"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          {/* MENU */}
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto align-items-center">

              {/* TRANG CHỦ */}
              <li className="nav-item">
                <Link className="nav-link text-white fw-semibold mx-2" to="/">
                  Trang chủ
                </Link>
              </li>

              {/* THANH TÌM KIẾM — đặt giữa menu */}
              <li className="nav-item mx-3">
                <form onSubmit={handleSearch} className="d-flex">
                  <input
                    type="text"
                    placeholder=" Tìm công thức..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className="form-control"
                    style={{
                      width: 220,
                      borderRadius: "20px 0 0 20px",
                      border: "none",
                      paddingLeft: 15,
                      fontSize: "0.95em",
                      backgroundColor: "rgba(255,255,255,0.95)",
                      transition: "all 0.3s ease",
                    }}
                    onFocus={(e) => e.target.style.backgroundColor = "white"}
                    onBlur={(e) => e.target.style.backgroundColor = "rgba(255,255,255,0.95)"}
                  />
                  <button
                    type="submit"
                    className="btn"
                    style={{
                      background: "white",
                      color: "#ff8c00",
                      borderRadius: "0 20px 20px 0",
                      fontWeight: "600",
                      transition: "all 0.3s ease",
                      border: "none",
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = "#ffeb3b";
                      e.target.style.transform = "scale(1.05)";
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = "white";
                      e.target.style.transform = "scale(1)";
                    }}
                  >
                    Tìm
                  </button>
                </form>
              </li>

              {/* NẾU CHƯA ĐĂNG NHẬP */}
              {!user && (
                <>
                  <li className="nav-item">
                    <Link
                      className="btn btn-light text-primary fw-bold px-3 py-1 rounded-pill mx-2"
                      to="/login"
                    >
                      Đăng nhập
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className="btn"
                      style={{
                        padding: "6px 20px",
                        borderRadius: "50px",
                        background: "linear-gradient(45deg, #ffcf52, #ff8c00)",
                        color: "#fff",
                        fontWeight: "600"
                      }}
                      to="/register"
                    >
                      Đăng ký
                    </Link>
                  </li>
                </>
              )}

              {/* NẾU ĐÃ ĐĂNG NHẬP */}
              {user && (
                <>
                  <li className="nav-item">
                    <Link
                      className="btn btn-light text-primary fw-bold px-3 py-1 rounded-pill mx-2"
                      to="/my-favorites"
                      title="Công thức yêu thích"
                    >
                       Yêu thích
                    </Link>
                  </li>
                  <li className="nav-item">
                    <Link
                      className="btn btn-light text-primary fw-bold px-3 py-1 rounded-pill mx-2"
                      to="/my-following"
                      title="Đầu bếp bạn theo dõi"
                    >
                       Theo dõi
                    </Link>
                  </li>
                  
                  {/* ADMIN DASHBOARD LINK */}
                  {user.role === "admin" && (
                    <li className="nav-item">
                      <Link
                        className="btn btn-warning text-dark fw-bold px-3 py-1 rounded-pill mx-2"
                        to="/admin/dashboard"
                        title="Admin Dashboard"
                      >
                        <i className="fas fa-shield-alt me-1"></i> Admin
                      </Link>
                    </li>
                  )}
                  
                  {/* CHEF DASHBOARD LINK */}
                  {user.role === "chef" && (
                    <li className="nav-item">
                      <Link
                        className="btn btn-light text-primary fw-bold px-3 py-1 rounded-pill mx-2"
                        to="/chef/dashboard">
                        <i className="fas fa-user me-1"></i> Trang cá nhân
                      </Link>
                    </li>
                  )}
                  
                  <li className="nav-item d-flex align-items-center mx-2">
                    <span className="text-white fw-semibold">
                      Xin chào,{" "}
                      <span className="text-warning fw-bold">{user.name}</span>
                    </span>
                  </li>

                  <li className="nav-item">
                    <button
                      onClick={onLogout}
                      className="btn btn-outline-light px-3 py-1 rounded-pill mx-2"
                    >
                      <i className="fas fa-sign-out-alt me-1"></i> Đăng xuất
                    </button>
                  </li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>

      {/* tránh đè nội dung */}
      <div style={{ paddingTop: "80px" }}></div>
    </header>
  );
}
