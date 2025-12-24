import { useEffect, useState } from "react";
import { getMyRecipes, deleteRecipe } from "../../api/chefApi";
import RecipeCard from "../../components/RecipeCard";

const MyRecipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const token = localStorage.getItem("token");

  const styles = {
    searchContainer: {
      marginBottom: "25px",
      display: "flex",
      gap: "10px",
    },
    searchInput: {
      flex: 1,
      padding: "12px 16px",
      border: "2px solid #ddd",
      borderRadius: "8px",
      fontSize: "1em",
      boxSizing: "border-box",
      fontFamily: "inherit",
    },
    searchButton: {
      padding: "12px 25px",
      backgroundColor: "#2196F3",
      color: "white",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "1em",
      fontWeight: "600",
      boxShadow: "0 2px 8px rgba(33, 150, 243, 0.3)",
    },
    clearButton: {
      padding: "12px 20px",
      backgroundColor: "#999",
      color: "white",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "1em",
      fontWeight: "600",
    },
    gridContainer: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
      gap: "25px",
      padding: "10px 0",
    },
    title: {
      fontSize: "1.6em",
      color: "#333",
      marginBottom: "20px",
      marginTop: "0",
      fontWeight: "600",
    },
    message: {
      textAlign: "center",
      padding: "30px 20px",
      color: "#666",
      fontSize: "1em",
      borderRadius: "8px",
      backgroundColor: "#f5f5f5",
    },
  };

  // Filter recipes based on search term
  const filteredRecipes = recipes.filter(recipe =>
    recipe.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchRecipes = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMyRecipes(token);
      setRecipes(data);
    } catch (err) {
      console.error("Lỗi lấy công thức:", err);
      setError("Không thể tải công thức của bạn.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc muốn xóa công thức này?")) {
      try {
        await deleteRecipe(id, token);
        setRecipes(recipes.filter(r => r._id !== id));
        alert("✅ Xóa công thức thành công!");
      } catch (error) {
        console.error(error);
        alert("❌ Lỗi khi xóa công thức.");
      }
    }
  };

  const handleClearSearch = () => {
    setSearchTerm("");
  };

  useEffect(() => {
    if (token) {
      fetchRecipes();
    } else {
      setIsLoading(false);
      setError("Vui lòng đăng nhập để xem công thức.");
    }
  }, [token]);

  if (isLoading) return <p style={styles.message}>⏳ Đang tải công thức...</p>;
  if (error) return <p style={styles.message}>⚠️ {error}</p>;

  return (
    <div>
      <h3 style={styles.title}>
        📚 Công thức của tôi ({recipes.length})
      </h3>

      {/* Search Bar */}
      {recipes.length > 0 && (
        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="🔍 Tìm kiếm công thức theo tên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
          <button style={styles.searchButton}>
            🔍 Tìm
          </button>
          {searchTerm && (
            <button 
              style={styles.clearButton}
              onClick={handleClearSearch}
            >
              ✕ Xóa
            </button>
          )}
        </div>
      )}

      {recipes.length === 0 && (
        <p style={styles.message}>
          🔍 Bạn chưa có công thức nào. Hãy thêm một công thức mới!
        </p>
      )}

      {recipes.length > 0 && filteredRecipes.length === 0 && (
        <p style={styles.message}>
          ❌ Không tìm thấy công thức nào có tên "{searchTerm}"
        </p>
      )}

      {filteredRecipes.length > 0 && (
        <>
          <p style={{ color: "#666", marginBottom: "20px" }}>
            Tìm thấy {filteredRecipes.length} công thức
          </p>
          <div style={styles.gridContainer}>
            {filteredRecipes.map((r) => (
              <div key={r._id}>
                <RecipeCard
                  recipe={r}
                  showActions={true}
                  onDelete={() => handleDelete(r._id)}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default MyRecipes;
