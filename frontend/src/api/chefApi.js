import axios from "axios";

const API_URL = "http://localhost:5000/api/chef";

const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem("token")}`
});

export const getMyRecipes = async () => {
  const res = await axios.get(`${API_URL}/recipes`, {
    headers: authHeader()
  });
  return res.data;
};
export const getRecipeById = async (id, token) => {
  const res = await axios.get(`${API_URL}/recipes/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  return res.data;
};

export const addRecipe = async (formData) => {
  const res = await axios.post(`${API_URL}/recipes`, formData, {
    headers: {
      ...authHeader(),
      "Content-Type": "multipart/form-data"
    }
  });
  return res.data;
};

export const updateRecipe = async (id, formData) => {
  const res = await axios.put(
    `${API_URL}/recipes/${id}`,
    formData,
    {
      headers: {
        ...authHeader(),
        "Content-Type": "multipart/form-data"
      }
    }
  );
  return res.data;
};

export const deleteRecipe = async (id) => {
  const res = await axios.delete(`${API_URL}/recipes/${id}`, {
    headers: authHeader()
  });
  return res.data;
};
