import axios from "axios";

const API_URL = "http://localhost:5000/api";

/**
 * ========================
 * RECIPE MANAGEMENT API
 * ========================
 */

export const adminGetAllRecipes = async (token) => {
  try {
    const res = await axios.get(`${API_URL}/admin/recipes`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching recipes:", error);
    throw error;
  }
};

export const adminGetRecipeDetails = async (id, token) => {
  try {
    const res = await axios.get(`${API_URL}/admin/recipes/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching recipe details:", error);
    throw error;
  }
};

export const adminDeleteRecipe = async (id, token) => {
  try {
    const res = await axios.delete(`${API_URL}/admin/recipes/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error deleting recipe:", error);
    throw error;
  }
};

/**
 * ========================
 * USER MANAGEMENT API
 * ========================
 */

export const adminGetAllUsers = async (token) => {
  try {
    const res = await axios.get(`${API_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
};

export const adminGetUserDetails = async (id, token) => {
  try {
    const res = await axios.get(`${API_URL}/admin/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching user details:", error);
    throw error;
  }
};

export const adminDeleteUser = async (id, token) => {
  try {
    const res = await axios.delete(`${API_URL}/admin/users/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
};

export const adminUpdateUserRole = async (id, role, token) => {
  try {
    const res = await axios.put(
      `${API_URL}/admin/users/${id}/role`,
      { role },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  } catch (error) {
    console.error("Error updating user role:", error);
    throw error;
  }
};

/**
 * ========================
 * CHEF MANAGEMENT API
 * ========================
 */

export const adminGetAllChefs = async (token) => {
  try {
    const res = await axios.get(`${API_URL}/admin/chefs`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching chefs:", error);
    throw error;
  }
};

export const adminGetChefDetails = async (id, token) => {
  try {
    const res = await axios.get(`${API_URL}/admin/chefs/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching chef details:", error);
    throw error;
  }
};

export const adminDeleteChef = async (id, token) => {
  try {
    const res = await axios.delete(`${API_URL}/admin/chefs/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error deleting chef:", error);
    throw error;
  }
};

/**
 * ========================
 * DASHBOARD & SEARCH API
 * ========================
 */

export const adminGetDashboardStats = async (token) => {
  try {
    const res = await axios.get(`${API_URL}/admin/stats/dashboard`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    throw error;
  }
};

export const adminSearch = async (query, type, token) => {
  try {
    const res = await axios.get(
      `${API_URL}/admin/search?query=${query}&type=${type}`,
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
    return res.data;
  } catch (error) {
    console.error("Error searching:", error);
    throw error;
  }
};
