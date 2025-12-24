import React, { useEffect, useState } from "react";
import axios from "axios";
import RecipeCard from "../../components/RecipeCard";
import "../Home/index.css";

export default function Home() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // ===================== CHUẨN HÓA TAG (KHÔNG CÒN []) =====================
  const formatTag = (tags) => {
    if (!tags || tags === "[]") return "Khác";
  
    let result = tags;
  
    // 1. Nếu là string, thử parse JSON (đề phòng trường hợp stringified array: '["món chính"]')
    if (typeof tags === "string") {
      try {
        // Thử parse nếu nó bắt đầu bằng [
        if (tags.startsWith("[")) {
          const parsed = JSON.parse(tags);
          result = parsed;
        }
      } catch (e) {
        // Nếu parse lỗi, giữ nguyên để xử lý bằng regex ở bước cuối
        result = tags;
      }
    }
  
    // 2. Nếu là mảng, lấy phần tử đầu tiên
    if (Array.isArray(result)) {
      result = result.length > 0 ? result[0] : "Khác";
    }
  
    // 3. Xử lý triệt để bằng Regex (Xóa bỏ [ ] " nếu vẫn còn sót lại)
    if (typeof result === "string") {
      result = result.replace(/[\[\]"]/g, "").trim();
    }
  
    return result || "Khác";
  };

  // ===================== FETCH DATA =====================
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/recipes")
      .then((res) => setRecipes(res.data))
      .catch((err) => console.error("Lỗi tải công thức:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-center mt-5">Đang tải công thức...</p>;
  }

  // ===================== CATEGORY LIST =====================
  const categories = [
    ...new Set(recipes.map((r) => formatTag(r.tags))),
  ].slice(0, 5);

  return (
    <div>
      {/* ======================== HERO ======================== */}
      <section
        className="hero-banner d-flex align-items-center text-white"
        style={{
          height: "420px",
          background:
            "url('https://images.unsplash.com/photo-1546069901-ba9599a7e63c') center/cover no-repeat",
          position: "relative",
          marginBottom: "40px",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0,0,0,0.45)",
          }}
        />

        <div className="container position-relative">
          <h1 className="fw-bold display-4">Khám phá thế giới ẩm thực</h1>
          <p className="fs-5 mb-4">
            Hàng trăm công thức nấu ăn ngon – dễ làm – nguyên liệu đơn giản.
          </p>
          <a
            href="#recipes"
            className="btn btn-warning fw-semibold px-4 py-2 rounded-pill"
          >
            Bắt đầu khám phá
          </a>
        </div>
      </section>

{/* ===================== SEARCH BAR ===================== */}
      <section className="container mb-5" style={{ marginTop: "30px" }}>
        <div style={{
          display: "flex",
          gap: "10px",
          marginBottom: "30px",
          alignItems: "center",
        }}>
          <input
            type="text"
            placeholder="🔍 Tìm kiếm công thức theo tên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              padding: "12px 16px",
              border: "2px solid #ddd",
              borderRadius: "8px",
              fontSize: "1em",
              fontFamily: "inherit",
            }}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              style={{
                padding: "12px 20px",
                backgroundColor: "#999",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "1em",
                fontWeight: "600",
              }}
            >
              ✕ Xóa
            </button>
          )}
        </div>

        {searchTerm && (
          <p style={{ color: "#666", marginBottom: "20px" }}>
            Tìm thấy {recipes.filter(r => r.title.toLowerCase().includes(searchTerm.toLowerCase())).length} công thức
          </p>
        )}

        {/* Search Results */}
        {searchTerm && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "25px",
            marginBottom: "40px",
          }}>
            {recipes
              .filter(r => r.title.toLowerCase().includes(searchTerm.toLowerCase()))
              .map(r => (
                <div key={r._id}>
                  <RecipeCard recipe={r} />
                </div>
              ))}
          </div>
        )}

        {searchTerm && recipes.filter(r => r.title.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
          <div style={{
            textAlign: "center",
            padding: "40px 20px",
            color: "#666",
            fontSize: "1em",
            borderRadius: "8px",
            backgroundColor: "#f5f5f5",
            marginBottom: "40px",
          }}>
            ❌ Không tìm thấy công thức nào có tên "{searchTerm}"
          </div>
        )}
      </section>

{/* ===================== LIST RECIPE ===================== */}
      <section id="recipes" className="container mb-5">
        {!searchTerm && categories.map((category) => (
          <div key={category} className="mb-5">
            <h2
              className="fw-bold text-primary"
              style={{
                borderLeft: "6px solid #ff6f61",
                paddingLeft: 12,
              }}
            >
              {category}
            </h2>

            <div
              className="d-flex gap-3 mt-3 pb-2"
              style={{ overflowX: "auto", whiteSpace: "nowrap" }}
            >
              {recipes
                .filter((r) => formatTag(r.tags) === category)
                .map((r) => (
                  <RecipeCard key={r._id} recipe={r} />
                ))}
            </div>
          </div>
        ))}
      </section>

      {/* ===================== BLOG ===================== */}
      <section className="py-5" style={{ backgroundColor: "#fff7e6" }}>
        <div className="container">
          <h2
            className="fw-bold mb-4"
            style={{
              borderLeft: "6px solid #ff6f61",
              paddingLeft: 12,
            }}
          >
            Blog chia sẻ kiến thức & mẹo nấu ăn
          </h2>

          <div className="row g-4">
            {[
              {
                title: "10 mẹo nấu ăn nhanh cho người bận rộn",
                img: "https://images.unsplash.com/photo-1512058564366-18510be2db19",
              },
              {
                title: "Cách bảo quản thực phẩm lâu – đúng cách",
                img: "https://images.unsplash.com/photo-1506368083636-6defb67639c2",
              },
              {
                title: "Các loại gia vị nên có trong bếp",
                img: "https://images.unsplash.com/photo-1528712306091-ed0763094c98",
              },
            ].map((blog, i) => (
              <div className="col-md-4" key={i}>
                <div className="card shadow-sm border-0 rounded-4">
                  <img
                    src={blog.img}
                    className="card-img-top rounded-top-4"
                    height="200"
                    style={{ objectFit: "cover" }}
                    alt=""
                  />
                  <div className="card-body">
                    <h5 className="fw-bold">{blog.title}</h5>
                    <p className="text-muted small">
                      Giúp món ăn của bạn ngon hơn mỗi ngày.
                    </p>
                    <button className="btn btn-primary btn-sm rounded-pill">
                      Đọc thêm
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}