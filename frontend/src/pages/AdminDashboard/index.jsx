import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";
import AdminStats from "./AdminStats";
import RecipeManagement from "./RecipeManagement";
import UserManagement from "./UserManagement";
import ChefManagement from "./ChefManagement";

export default function AdminDashboard({ user }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("stats");
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Get token from localStorage
    const storedToken = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

    // Verify user is admin
    if (!storedToken || storedUser.role !== "admin") {
      alert("You don't have permission to access the admin dashboard");
      navigate("/");
      return;
    }

    setToken(storedToken);
  }, [navigate]);

  if (!token) {
    return <div className="text-center p-5">Loading...</div>;
  }

  return (
    <div className="admin-dashboard-container">
      {/* HEADER */}
      <div className="admin-header">
        <div className="container-fluid">
          <h1 className="admin-title">
            <i className="fas fa-shield-alt me-3"></i>
            Admin Dashboard
          </h1>
          <p className="admin-subtitle">Manage recipes, users, and chefs</p>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="container-fluid admin-content">
        {/* NAVIGATION TABS */}
        <ul className="nav nav-tabs admin-tabs" role="tablist">
          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === "stats" ? "active" : ""}`}
              onClick={() => setActiveTab("stats")}
              type="button"
              role="tab"
            >
              <i className="fas fa-chart-line me-2"></i>
              Dashboard Stats
            </button>
          </li>

          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === "recipes" ? "active" : ""}`}
              onClick={() => setActiveTab("recipes")}
              type="button"
              role="tab"
            >
              <i className="fas fa-book me-2"></i>
              Recipes
            </button>
          </li>

          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === "users" ? "active" : ""}`}
              onClick={() => setActiveTab("users")}
              type="button"
              role="tab"
            >
              <i className="fas fa-users me-2"></i>
              Users
            </button>
          </li>

          <li className="nav-item" role="presentation">
            <button
              className={`nav-link ${activeTab === "chefs" ? "active" : ""}`}
              onClick={() => setActiveTab("chefs")}
              type="button"
              role="tab"
            >
              <i className="fas fa-user-chef me-2"></i>
              Chefs
            </button>
          </li>
        </ul>

        {/* TAB CONTENT */}
        <div className="tab-content admin-tab-content">
          {activeTab === "stats" && <AdminStats token={token} />}
          {activeTab === "recipes" && <RecipeManagement token={token} />}
          {activeTab === "users" && <UserManagement token={token} />}
          {activeTab === "chefs" && <ChefManagement token={token} />}
        </div>
      </div>
    </div>
  );
}
