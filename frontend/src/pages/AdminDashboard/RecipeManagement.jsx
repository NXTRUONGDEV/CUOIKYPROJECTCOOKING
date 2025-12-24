import React, { useState, useEffect } from "react";
import { adminGetAllRecipes, adminDeleteRecipe } from "../../api/adminApi";

export default function RecipeManagement({ token }) {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      const data = await adminGetAllRecipes(token);
      setRecipes(data.recipes || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching recipes:", err);
      setError("Failed to load recipes");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setDeleting(true);
      await adminDeleteRecipe(id, token);
      setRecipes(recipes.filter((r) => r.id !== id));
      setDeleteConfirm(null);
      alert("Recipe deleted successfully");
    } catch (err) {
      console.error("Error deleting recipe:", err);
      alert("Failed to delete recipe");
    } finally {
      setDeleting(false);
    }
  };

  const filteredRecipes = recipes.filter((recipe) =>
    recipe.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipe.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
    recipe.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="loading-spinner">
        <i className="fas fa-spinner"></i>
        <p>Loading recipes...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
        <button onClick={fetchRecipes} className="btn btn-sm btn-outline-danger ms-3">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="recipe-management">
      {/* SEARCH BOX */}
      <div className="admin-search-box">
        <input
          type="text"
          placeholder="Search recipes by title, author, or tags..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button onClick={() => setSearchQuery("")}>Clear</button>
      </div>

      {/* RECIPES COUNT */}
      <div style={{ marginBottom: "20px", color: "#666" }}>
        <p>
          Showing {filteredRecipes.length} of {recipes.length} recipes
        </p>
      </div>

      {/* RECIPES TABLE */}
      {filteredRecipes.length > 0 ? (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Difficulty</th>
              <th>Time (min)</th>
              <th>Tags</th>
              <th>Comments</th>
              <th>Created Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecipes.map((recipe) => (
              <tr key={recipe.id}>
                <td>
                  <strong>{recipe.title}</strong>
                </td>
                <td>{recipe.author}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "5px 10px",
                      borderRadius: "5px",
                      backgroundColor:
                        recipe.difficulty === "easy"
                          ? "#d4edda"
                          : recipe.difficulty === "medium"
                          ? "#fff3cd"
                          : "#f8d7da",
                      color:
                        recipe.difficulty === "easy"
                          ? "#155724"
                          : recipe.difficulty === "medium"
                          ? "#856404"
                          : "#721c24",
                      fontWeight: "600",
                      fontSize: "0.85rem",
                    }}
                  >
                    {recipe.difficulty}
                  </span>
                </td>
                <td>{recipe.time || "N/A"}</td>
                <td>
                  <div style={{ maxWidth: "150px" }}>
                    {recipe.tags && recipe.tags.length > 0
                      ? recipe.tags.slice(0, 3).map((tag, idx) => (
                          <span
                            key={idx}
                            style={{
                              display: "inline-block",
                              padding: "3px 8px",
                              backgroundColor: "#e7f3ff",
                              color: "#0066cc",
                              borderRadius: "3px",
                              marginRight: "5px",
                              marginBottom: "3px",
                              fontSize: "0.8rem",
                            }}
                          >
                            {tag}
                          </span>
                        ))
                      : "No tags"}
                  </div>
                </td>
                <td>
                  <span style={{ fontWeight: "600", color: "#ff8c00" }}>
                    {recipe.comments}
                  </span>
                </td>
                <td>{new Date(recipe.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button
                      className="btn-sm-admin btn-delete"
                      onClick={() => setDeleteConfirm(recipe.id)}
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
          <p>No recipes found matching your search</p>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirm && (
        <div className="confirm-delete-modal">
          <div className="confirm-delete-content">
            <h4>
              <i className="fas fa-exclamation-triangle me-2"></i>
              Delete Recipe
            </h4>
            <p>
              Are you sure you want to delete this recipe? This action cannot be
              undone.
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
                {deleting ? "Deleting..." : "Delete Recipe"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
