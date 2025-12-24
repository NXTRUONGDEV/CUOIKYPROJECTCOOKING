import React, { useState, useEffect } from "react";
import {
  adminGetAllChefs,
  adminGetChefDetails,
  adminDeleteChef,
} from "../../api/adminApi";

export default function ChefManagement({ token }) {
  const [chefs, setChefs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChef, setSelectedChef] = useState(null);
  const [chefDetails, setChefDetails] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchChefs();
  }, []);

  const fetchChefs = async () => {
    try {
      setLoading(true);
      const data = await adminGetAllChefs(token);
      setChefs(data.chefs || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching chefs:", err);
      setError("Failed to load chefs");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = async (chefId) => {
    try {
      const data = await adminGetChefDetails(chefId, token);
      setChefDetails(data);
      setSelectedChef(chefId);
    } catch (err) {
      console.error("Error fetching chef details:", err);
      alert("Failed to load chef details");
    }
  };

  const handleDelete = async (id) => {
    try {
      setDeleting(true);
      await adminDeleteChef(id, token);
      setChefs(chefs.filter((c) => c.id !== id));
      setDeleteConfirm(null);
      if (selectedChef === id) {
        setSelectedChef(null);
        setChefDetails(null);
      }
      alert("Chef deleted successfully");
    } catch (err) {
      console.error("Error deleting chef:", err);
      alert("Failed to delete chef");
    } finally {
      setDeleting(false);
    }
  };

  const filteredChefs = chefs.filter((chef) =>
    chef.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-spinner">
        <i className="fas fa-spinner"></i>
        <p>Loading chefs...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
        <button onClick={fetchChefs} className="btn btn-sm btn-outline-danger ms-3">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="chef-management">
      {/* SEARCH BOX */}
      <div className="admin-search-box">
        <input
          type="text"
          placeholder="Search chefs by name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button onClick={() => setSearchQuery("")}>Clear</button>
      </div>

      {/* CHEFS COUNT */}
      <div style={{ marginBottom: "20px", color: "#666" }}>
        <p>
          Showing {filteredChefs.length} of {chefs.length} chefs
        </p>
      </div>

      {/* CHEFS TABLE */}
      {filteredChefs.length > 0 ? (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Chef Name</th>
              <th>Followers</th>
              <th>Recipes</th>
              <th>Email</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredChefs.map((chef) => (
              <tr key={chef.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {chef.avatar ? (
                      <img
                        src={chef.avatar}
                        alt={chef.name}
                        style={{
                          width: "35px",
                          height: "35px",
                          borderRadius: "50%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: "35px",
                          height: "35px",
                          borderRadius: "50%",
                          backgroundColor: "#ff8c00",
                          color: "white",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: "1rem",
                          fontWeight: "bold",
                        }}
                      >
                        {chef.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <strong>{chef.name}</strong>
                  </div>
                </td>
                <td>
                  <i className="fas fa-users me-1" style={{ color: "#ff8c00" }}></i>
                  {chef.followers}
                </td>
                <td>
                  <i className="fas fa-book me-1" style={{ color: "#ff8c00" }}></i>
                  {chef.recipes}
                </td>
                <td>{chef.email}</td>
                <td>{new Date(chef.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn-sm-admin btn-view"
                      onClick={() => handleViewDetails(chef.id)}
                    >
                      <i className="fas fa-eye me-1"></i>
                      View
                    </button>
                    <button
                      className="btn-sm-admin btn-delete"
                      onClick={() => setDeleteConfirm(chef.id)}
                    >
                      <i className="fas fa-trash me-1"></i>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">
          <i className="fas fa-inbox"></i>
          <p>No chefs found matching your search</p>
        </div>
      )}

      {/* CHEF DETAILS MODAL */}
      {selectedChef && chefDetails && (
        <div className="confirm-delete-modal">
          <div className="confirm-delete-content" style={{ maxWidth: "500px" }}>
            <button
              style={{
                position: "absolute",
                top: "15px",
                right: "15px",
                background: "none",
                border: "none",
                fontSize: "1.5rem",
                cursor: "pointer",
                color: "#999",
              }}
              onClick={() => {
                setSelectedChef(null);
                setChefDetails(null);
              }}
            >
              ×
            </button>

            <div style={{ textAlign: "left" }}>
              <h4 style={{ color: "#333", marginBottom: "20px", fontWeight: "600" }}>
                <i className="fas fa-user-chef me-2"></i>
                Chef Profile
              </h4>

              {chefDetails.chef && (
                <div style={{ marginBottom: "20px" }}>
                  <p>
                    <strong>Name:</strong> {chefDetails.chef.name}
                  </p>
                  <p>
                    <strong>Email:</strong> {chefDetails.chef.email}
                  </p>
                  <p>
                    <strong>Bio:</strong> {chefDetails.chef.bio || "No bio"}
                  </p>
                  <p>
                    <strong>Followers:</strong> {chefDetails.chef.followers?.length || 0}
                  </p>
                </div>
              )}

              {chefDetails.stats && (
                <div style={{ marginBottom: "20px", borderTop: "1px solid #eee", paddingTop: "15px" }}>
                  <h5 style={{ marginBottom: "10px" }}>Statistics</h5>
                  <p>
                    <i className="fas fa-book me-2" style={{ color: "#ff8c00" }}></i>
                    <strong>Total Recipes:</strong> {chefDetails.stats.totalRecipes}
                  </p>
                  <p>
                    <i className="fas fa-star me-2" style={{ color: "#ff8c00" }}></i>
                    <strong>Average Rating:</strong> {chefDetails.stats.avgRating}/5
                  </p>
                  <p>
                    <i className="fas fa-comments me-2" style={{ color: "#ff8c00" }}></i>
                    <strong>Total Ratings:</strong> {chefDetails.stats.totalRatings}
                  </p>
                </div>
              )}

              {chefDetails.recipes && chefDetails.recipes.length > 0 && (
                <div style={{ borderTop: "1px solid #eee", paddingTop: "15px" }}>
                  <h5 style={{ marginBottom: "10px" }}>Recent Recipes</h5>
                  <ul style={{ paddingLeft: "20px" }}>
                    {chefDetails.recipes.slice(0, 5).map((recipe) => (
                      <li key={recipe._id} style={{ marginBottom: "5px" }}>
                        <strong>{recipe.title}</strong>
                        <span style={{ marginLeft: "10px", color: "#999" }}>
                          ({recipe.difficulty})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="confirm-delete-buttons" style={{ marginTop: "20px" }}>
                <button
                  className="btn-cancel"
                  onClick={() => {
                    setSelectedChef(null);
                    setChefDetails(null);
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirm && (
        <div className="confirm-delete-modal">
          <div className="confirm-delete-content">
            <h4>
              <i className="fas fa-exclamation-triangle me-2"></i>
              Delete Chef
            </h4>
            <p>
              Are you sure you want to delete this chef and all their recipes?
              This action cannot be undone.
            </p>
            <div className="confirm-delete-buttons">
              <button
                className="btn-cancel"
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn-confirm"
                onClick={() => handleDelete(deleteConfirm)}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Chef"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
