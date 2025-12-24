import React, { useState, useEffect } from "react";
import { adminGetDashboardStats } from "../../api/adminApi";

export default function AdminStats({ token }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const data = await adminGetDashboardStats(token);
      setStats(data.stats);
      setError(null);
    } catch (err) {
      console.error("Error fetching stats:", err);
      setError("Failed to load dashboard statistics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-spinner">
        <i className="fas fa-spinner"></i>
        <p>Loading statistics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
        <button onClick={fetchStats} className="btn btn-sm btn-outline-danger ms-3">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="admin-stats">
      {/* STATS GRID */}
      <div className="stats-grid">
        {/* TOTAL USERS */}
        <div className="stat-card">
          <div className="stat-card-icon">
            <i className="fas fa-users"></i>
          </div>
          <div className="stat-card-title">Total Users</div>
          <div className="stat-card-value">{stats?.totalUsers || 0}</div>
        </div>

        {/* TOTAL CHEFS */}
        <div className="stat-card">
          <div className="stat-card-icon">
            <i className="fas fa-user-chef"></i>
          </div>
          <div className="stat-card-title">Total Chefs</div>
          <div className="stat-card-value">{stats?.totalChefs || 0}</div>
        </div>

        {/* TOTAL RECIPES */}
        <div className="stat-card">
          <div className="stat-card-icon">
            <i className="fas fa-book"></i>
          </div>
          <div className="stat-card-title">Total Recipes</div>
          <div className="stat-card-value">{stats?.totalRecipes || 0}</div>
        </div>

        {/* TOTAL COMMENTS */}
        <div className="stat-card">
          <div className="stat-card-icon">
            <i className="fas fa-comments"></i>
          </div>
          <div className="stat-card-title">Total Comments</div>
          <div className="stat-card-value">{stats?.totalComments || 0}</div>
        </div>
      </div>

      {/* RECENT RECIPES */}
      <div style={{ marginTop: "40px" }}>
        <h3 style={{ color: "#333", marginBottom: "20px", fontWeight: "600" }}>
          <i className="fas fa-clock me-2" style={{ color: "#ff8c00" }}></i>
          Recent Recipes
        </h3>

        {stats?.recentRecipes && stats.recentRecipes.length > 0 ? (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Recipe Title</th>
                <th>Author</th>
                <th>Created Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentRecipes.map((recipe) => (
                <tr key={recipe.id}>
                  <td>
                    <strong>{recipe.title}</strong>
                  </td>
                  <td>{recipe.author}</td>
                  <td>{new Date(recipe.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <p>No recipes yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
