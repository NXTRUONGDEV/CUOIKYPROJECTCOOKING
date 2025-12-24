import React, { useState, useEffect } from "react";
import {
  adminGetAllUsers,
  adminDeleteUser,
  adminUpdateUserRole,
} from "../../api/adminApi";

export default function UserManagement({ token }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [roleUpdate, setRoleUpdate] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminGetAllUsers(token);
      setUsers(data.users || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      setUpdating(true);
      await adminDeleteUser(id, token);
      setUsers(users.filter((u) => u.id !== id));
      setDeleteConfirm(null);
      alert("User deleted successfully");
    } catch (err) {
      console.error("Error deleting user:", err);
      alert("Failed to delete user");
    } finally {
      setUpdating(false);
    }
  };

  const handleUpdateRole = async (id, newRole) => {
    try {
      setUpdating(true);
      await adminUpdateUserRole(id, newRole, token);
      setUsers(
        users.map((u) => (u.id === id ? { ...u, role: newRole } : u))
      );
      setRoleUpdate(null);
      alert("User role updated successfully");
    } catch (err) {
      console.error("Error updating user role:", err);
      alert("Failed to update user role");
    } finally {
      setUpdating(false);
    }
  };

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="loading-spinner">
        <i className="fas fa-spinner"></i>
        <p>Loading users...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
        <button onClick={fetchUsers} className="btn btn-sm btn-outline-danger ms-3">
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="user-management">
      {/* SEARCH BOX */}
      <div className="admin-search-box">
        <input
          type="text"
          placeholder="Search users by name or email..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button onClick={() => setSearchQuery("")}>Clear</button>
      </div>

      {/* USERS COUNT */}
      <div style={{ marginBottom: "20px", color: "#666" }}>
        <p>
          Showing {filteredUsers.length} of {users.length} users
        </p>
      </div>

      {/* USERS TABLE */}
      {filteredUsers.length > 0 ? (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Followers</th>
              <th>Following</th>
              <th>Joined Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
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
                          fontSize: "0.8rem",
                          fontWeight: "bold",
                        }}
                      >
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <strong>{user.name}</strong>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>
                  <span
                    style={{
                      display: "inline-block",
                      padding: "5px 10px",
                      borderRadius: "5px",
                      backgroundColor:
                        user.role === "admin"
                          ? "#f8d7da"
                          : user.role === "chef"
                          ? "#d1ecf1"
                          : "#d4edda",
                      color:
                        user.role === "admin"
                          ? "#721c24"
                          : user.role === "chef"
                          ? "#0c5460"
                          : "#155724",
                      fontWeight: "600",
                      fontSize: "0.85rem",
                    }}
                  >
                    {user.role}
                  </span>
                </td>
                <td>
                  <i className="fas fa-users me-1" style={{ color: "#ff8c00" }}></i>
                  {user.followers}
                </td>
                <td>
                  <i className="fas fa-heart me-1" style={{ color: "#ff8c00" }}></i>
                  {user.following}
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <select
                      value={user.role}
                      onChange={(e) =>
                        setRoleUpdate({
                          id: user.id,
                          newRole: e.target.value,
                        })
                      }
                      style={{
                        padding: "6px 10px",
                        borderRadius: "5px",
                        border: "1px solid #ddd",
                        cursor: "pointer",
                        fontSize: "0.85rem",
                      }}
                    >
                      <option value="user">User</option>
                      <option value="chef">Chef</option>
                      <option value="admin">Admin</option>
                    </select>
                    <button
                      className="btn-sm-admin btn-delete"
                      onClick={() => setDeleteConfirm(user.id)}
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
          <p>No users found matching your search</p>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirm && (
        <div className="confirm-delete-modal">
          <div className="confirm-delete-content">
            <h4>
              <i className="fas fa-exclamation-triangle me-2"></i>
              Delete User
            </h4>
            <p>
              Are you sure you want to delete this user and all their recipes?
              This action cannot be undone.
            </p>
            <div className="confirm-delete-buttons">
              <button
                className="btn-cancel"
                onClick={() => setDeleteConfirm(null)}
                disabled={updating}
              >
                Cancel
              </button>
              <button
                className="btn-confirm"
                onClick={() => handleDelete(deleteConfirm)}
                disabled={updating}
              >
                {updating ? "Deleting..." : "Delete User"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ROLE UPDATE CONFIRMATION MODAL */}
      {roleUpdate && (
        <div className="confirm-delete-modal">
          <div className="confirm-delete-content">
            <h4>
              <i className="fas fa-edit me-2"></i>
              Update User Role
            </h4>
            <p>
              Are you sure you want to change this user's role to{" "}
              <strong>{roleUpdate.newRole}</strong>?
            </p>
            <div className="confirm-delete-buttons">
              <button
                className="btn-cancel"
                onClick={() => setRoleUpdate(null)}
                disabled={updating}
              >
                Cancel
              </button>
              <button
                className="btn-confirm"
                onClick={() =>
                  handleUpdateRole(roleUpdate.id, roleUpdate.newRole)
                }
                disabled={updating}
                style={{ background: "#0d6efd" }}
              >
                {updating ? "Updating..." : "Update Role"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
