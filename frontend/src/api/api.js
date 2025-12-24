import axios from "axios";

const API_URL = "http://localhost:5000/api"; // backend của bạn

export const getRecipes = async () => {
  try {
    const res = await axios.get(`${API_URL}/recipes`);
    return res.data;
  } catch (error) {
    console.error(error);
    return [];
  }
};

export const getRecipeById = async (id) => {
  try {
    const res = await axios.get(`${API_URL}/recipes/${id}`);
    return res.data;
  } catch (error) {
    console.error(error);
    return null;
  }
};

export const searchRecipes = async (query) => {
  try {
    const res = await axios.get(`${API_URL}/search?query=${query}`);
    return res.data;
  } catch (error) {
    console.error(error);
    return [];
  }
};

// Các API khác: addFavorite, getFavorites, addComment, followUser...
export const addFavorite = async (recipeId, token) => {
  try {
    const res = await axios.post(
      `${API_URL}/favorites`, 
      { recipeId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data;
  } catch (error) {
    console.error(error);
    return null;
  }
};
export const AddRecipe = async (recipeData, token) => {
  try {
    const res = await axios.post(API_URL + "/recipes", recipeData, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
  } catch (error) {
    console.error(error);
    return null;
  }
};
      console.error("Lỗi khi theo dõi/huỷ theo dõi:", err);