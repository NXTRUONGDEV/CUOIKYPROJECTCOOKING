// Test script for Favorite functionality
// This file documents the API endpoints and test cases

const API_BASE = "http://localhost:5000/api";

// Step 1: Get all recipes
fetch(`${API_BASE}/recipes`)
  .then(r => r.json())
  .then(recipes => {
    console.log("📚 Available recipes:", recipes.length);
    if (recipes.length > 0) {
      console.log("First recipe:", {
        id: recipes[0]._id,
        title: recipes[0].title,
        author: recipes[0].author?.name || "Unknown"
      });
    }
  })
  .catch(e => console.error("Error:", e));

// Step 2: Check if token exists in localStorage
const token = localStorage.getItem("token");
const user = JSON.parse(localStorage.getItem("user") || "{}");
console.log("👤 Logged in user:", user.name || "Not logged in");
console.log("🔑 Has token:", !!token);

// Step 3: To test favorite endpoints, you need to be logged in
if (token && user._id) {
  const headers = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  // Get favorites
  fetch(`${API_BASE}/recipes/favorites`, { headers })
    .then(r => r.json())
    .then(data => console.log("❤️ My favorites:", data.length))
    .catch(e => console.error("Favorites error:", e));

  // Check specific recipe (need recipeId)
  // This should be done on recipe detail page automatically
}
