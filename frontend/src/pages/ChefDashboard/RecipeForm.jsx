import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { addRecipe, updateRecipe, getMyRecipes } from "../../api/chefApi";


const RecipeForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        title: "",
        description: "",
        ingredients: "",
        steps: "",
        time: "", // Thời gian chuẩn bị
        difficulty: "", // Độ khó
        tags: "", // Từ khóa/thẻ
        image: null
    });
    const [imagePreview, setImagePreview] = useState(null); // Để hiển thị ảnh cũ/mới
    const [tagInput, setTagInput] = useState(""); // Input mới cho tags

    // 🔑 Lấy công thức cũ để SỬA
    useEffect(() => {
        const token = localStorage.getItem("token"); // Cần token để gọi API
        if (id) {
            // Lưu ý: getMyRecipes thường trả về danh sách, bạn cần API getRecipeById
            // Tạm thời dùng cách find trong danh sách
            getMyRecipes(token).then(res => { 
                // Giả định res.data là mảng công thức
                const r = res.find(x => x._id === id); 
                if (r) {
                    setForm(r);
                    // Giả định trường r.imageUrl là đường dẫn ảnh cũ
                    if (r.imageUrl) {
                        setImagePreview(r.imageUrl);
                    }
                }
            }).catch(error => {
                console.error("Lỗi khi tải công thức:", error);
            });
        }
    }, [id]);
const [video, setVideo] = useState(null);
const [videoPreview, setVideoPreview] = useState(null);
const handleVideoChange = (e) => {
  const file = e.target.files[0];
  setVideo(file);
  if (file) {
    setVideoPreview(URL.createObjectURL(file));
  } else if (form.videoUrl) {
    setVideoPreview(form.videoUrl); // giữ video cũ khi edit
  } else {
    setVideoPreview(null);
  }
};

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    // ✨ Thêm tag mới
    const addTag = () => {
        const newTag = tagInput.trim().toLowerCase();
        if (!newTag) return;
        
        // Lấy tags hiện tại từ form.tags (có thể là chuỗi hoặc mảng)
        let currentTags = [];
        if (typeof form.tags === 'string') {
            currentTags = form.tags.split(",").map(t => t.trim()).filter(Boolean);
        } else if (Array.isArray(form.tags)) {
            currentTags = form.tags;
        }
        
        // Kiểm tra tag đã tồn tại chưa
        if (currentTags.includes(newTag)) {
            alert("Tag này đã tồn tại!");
            return;
        }
        
        // Thêm tag mới
        const updatedTags = [...currentTags, newTag];
        setForm({ ...form, tags: updatedTags.join(", ") });
        setTagInput("");
    };

    // ✨ Xóa tag
    const removeTag = (tagToRemove) => {
        let currentTags = [];
        if (typeof form.tags === 'string') {
            currentTags = form.tags.split(",").map(t => t.trim()).filter(Boolean);
        } else if (Array.isArray(form.tags)) {
            currentTags = form.tags;
        }
        
        const updatedTags = currentTags.filter(tag => tag !== tagToRemove);
        setForm({ ...form, tags: updatedTags.join(", ") });
    };

    // ✨ Lấy danh sách tags để hiển thị
    const getCurrentTags = () => {
        if (typeof form.tags === 'string') {
            return form.tags.split(",").map(t => t.trim()).filter(Boolean);
        } else if (Array.isArray(form.tags)) {
            return form.tags;
        }
        return [];
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setForm({ ...form, image: file });
        // Tạo URL tạm thời để hiển thị ảnh mới
        if (file) {
            setImagePreview(URL.createObjectURL(file));
        } else if (form.imageUrl) {
             // Nếu không chọn file mới và có ảnh cũ, giữ ảnh cũ
             setImagePreview(form.imageUrl); 
        } else {
             setImagePreview(null);
        }
    };

    // RecipeForm.jsx - Hàm handleSubmit đã sửa triệt để
const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    
    // 1. Lặp qua các trường text và xử lý JSON.stringify
    for (const k in form) {
        if (!form.hasOwnProperty(k)) continue; 
        
        const value = form[k];

        // 🚨 BỎ QUA CÁC TRƯỜNG FILE VÀ URL CŨ để tránh ghi đè link cũ
        if (k === 'image' || k === 'imageUrl' || k === 'video' || k === 'videoUrl') continue;
        
        // --- XỬ LÝ CÁC TRƯỜNG MẢNG (JSON.stringify) ---
        if (k === 'ingredients' || k === 'steps') {
            // Giá trị form là chuỗi nhiều dòng. Chuyển thành mảng và stringify.
            const stringValue = String(value || ""); 
            const items = stringValue.split("\n").map(i => i.trim()).filter(Boolean);
            data.append(k, JSON.stringify(items));
        } 
        else if (k === 'tags') {
            // Giả sử tags là chuỗi phân cách bằng dấu phẩy
            const stringValue = String(value || ""); 
            const items = stringValue.split(",").map(i => i.trim()).filter(Boolean);
            data.append(k, JSON.stringify(items));
        }
        // --- XỬ LÝ CÁC TRƯỜNG KHÁC (TEXT/NUMBER) ---
        else {
            data.append(k, String(value || ""));
        }
    }
    
    // 2. CHỦ ĐỘNG APPEND CÁC FILE MỚI (CHỈ KHI CÓ FILE MỚI)
    // Nếu form.image là File (người dùng đã chọn file mới)
    if (form.image && form.image instanceof File) { 
        data.append("image", form.image);
    }
    // Nếu video là File (state video độc lập)
    if (video && video instanceof File) { 
        data.append("video", video);
    }
    
    // 3. Gọi API
    try {
        if (id) {
            await updateRecipe(id, data);
        } else {
            await addRecipe(data);
        }

        navigate("/chef/dashboard");
    } catch (error) {
        console.error("Lỗi khi lưu công thức:", error.response?.data?.message || error.message);
        alert(error.response?.data?.message || "Lưu công thức thất bại. Vui lòng thử lại.");
    }
};

    // --- Style Giao Diện Đơn Giản ---
    const styles = {
        container: {
            maxWidth: '900px',
            margin: '40px auto',
            padding: '35px',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
            fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        },
        header: {
            fontSize: '2.2em',
            color: '#333',
            borderBottom: '2px solid #ddd',
            paddingBottom: '15px',
            marginBottom: '30px',
            textAlign: 'center',
            fontWeight: '700',
        },
        row: {
            display: 'flex',
            gap: '20px',
            marginBottom: '20px',
        },
        column: {
            flex: 1,
        },
        inputField: {
            width: '100%',
            padding: '12px',
            marginBottom: '20px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            fontSize: '1em',
            boxSizing: 'border-box',
            fontFamily: 'inherit',
        },
        textarea: {
            height: '120px',
            resize: 'vertical',
            width: '100%',
            padding: '12px',
            marginBottom: '20px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            fontSize: '1em',
            boxSizing: 'border-box',
            fontFamily: 'inherit',
        },
        label: {
            display: 'block',
            marginBottom: '8px',
            fontWeight: '600',
            color: '#333',
            fontSize: '0.95em',
        },
        submitButton: {
            backgroundColor: '#4CAF50',
            color: 'white',
            border: 'none',
            padding: '12px 30px',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1.05em',
            fontWeight: '600',
            width: '100%',
            marginTop: '15px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        },
        imageSection: {
            marginBottom: '20px',
            padding: '20px',
            border: '1px dashed #ddd',
            borderRadius: '8px',
            textAlign: 'center',
            backgroundColor: '#f9f9f9',
        },
        imagePreview: {
            maxWidth: '180px',
            height: 'auto',
            objectFit: 'cover',
            borderRadius: '8px',
            marginBottom: '15px',
            border: '2px solid #ddd',
        },
    };
    // ------------------------------------

    return (
        <form onSubmit={handleSubmit} style={styles.container}>
            <h3 style={styles.header}>
                {id ? "📝 Sửa Công Thức" : " Thêm Công Thức Mới"}
            </h3>

            {/* 1. Tiêu đề và Mô tả */}
            <div>
                <label style={styles.label} htmlFor="title">Tên món ăn (*)</label>
                <input 
                    name="title" 
                    id="title"
                    placeholder="Ví dụ: Phở Bò Tái Nạm" 
                    onChange={handleChange} 
                    value={form.title || ""} 
                    style={styles.inputField}
                    required
                />
            </div>
            <div>
                <label style={styles.label} htmlFor="description">Mô tả ngắn</label>
                <textarea 
                    name="description" 
                    id="description"
                    placeholder="Mô tả tóm tắt món ăn (Vị, nguồn gốc,...) " 
                    onChange={handleChange} 
                    value={form.description || ""} 
                    style={{...styles.textarea, height: '80px'}} 
                />
            </div>

            {/* 2. Thời gian và Độ khó (2 Cột) */}
            <div style={styles.row}>
                <div style={styles.column}>
                    <label style={styles.label} htmlFor="time">Thời gian chuẩn bị (phút)</label>
                    <input 
                        name="time" 
                        id="time"
                        placeholder="Ví dụ: 60" 
                        onChange={handleChange} 
                        value={form.time || ""} 
                        style={styles.inputField} 
                        type="number"
                    />
                </div>
                <div style={styles.column}>
                    <label style={styles.label} htmlFor="difficulty">Độ khó</label>
                    <select 
                        name="difficulty" 
                        id="difficulty"
                        onChange={handleChange} 
                        value={form.difficulty || ""} 
                        style={styles.inputField}
                    >
                        <option value="">-- Chọn --</option>
                        <option value="easy">Dễ</option>
                        <option value="medium">Trung bình</option>
                        <option value="hard">Khó</option>
                    </select>
                </div>
            </div>

            {/* 2.5. Tags/Từ khóa */}
            <div>
                <label style={styles.label} htmlFor="tagInput">🏷️ Tags/Từ khóa (để tìm kiếm dễ hơn)</label>
                <div style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
                    <input 
                        id="tagInput"
                        type="text"
                        placeholder="Nhập tag và nhấn 'Thêm' (vd: Hải sản, Lẩu, Nhanh chóng)"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addTag()}
                        style={{ ...styles.inputField, marginBottom: '0', flex: 1 }}
                    />
                    <button 
                        type="button"
                        onClick={addTag}
                        style={{
                            backgroundColor: '#2196F3',
                            color: 'white',
                            border: 'none',
                            padding: '12px 20px',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontSize: '0.95em',
                            fontWeight: '600',
                            marginBottom: '0',
                        }}
                    >
                        ➕ Thêm
                    </button>
                </div>
                
                {/* Hiển thị tags đã thêm */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                    {getCurrentTags().map((tag, index) => (
                        <div
                            key={index}
                            style={{
                                backgroundColor: '#E3F2FD',
                                border: '1px solid #2196F3',
                                color: '#1976D2',
                                padding: '8px 12px',
                                borderRadius: '20px',
                                fontSize: '0.9em',
                                fontWeight: '500',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                            }}
                        >
                            <span>{tag}</span>
                            <button
                                type="button"
                                onClick={() => removeTag(tag)}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#1976D2',
                                    cursor: 'pointer',
                                    fontSize: '1.1em',
                                    padding: '0',
                                    lineHeight: '1',
                                }}
                                title="Xóa tag"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. Nguyên liệu và Cách làm (Textarea lớn hơn) */}
            <div style={styles.row}>
                <div style={styles.column}>
                    <label style={styles.label} htmlFor="ingredients">Nguyên liệu (*)</label>
                    <textarea 
                        name="ingredients" 
                        id="ingredients"
                        placeholder="- 500g thịt bò&#10;- 200g bánh phở" 
                        onChange={handleChange} 
                        value={form.ingredients || ""} 
                        style={{...styles.textarea, height: '200px'}}
                        required
                    />
                </div>
                <div style={styles.column}>
                    <label style={styles.label} htmlFor="steps">Cách làm/Các bước (*)</label>
                    <textarea 
                        name="steps" 
                        id="steps"
                        placeholder="1. Sơ chế nguyên liệu&#10;2. Luộc thịt..." 
                        onChange={handleChange} 
                        value={form.steps || ""} 
                        style={{...styles.textarea, height: '200px'}}
                        required
                    />
                </div>
            </div>

            {/* 4. Ảnh minh họa */}
            <div style={styles.imageSection}>
                <label style={styles.label} htmlFor="image">Ảnh minh họa món ăn</label>
                {imagePreview && (
                    <div>
                        <img 
                            src={imagePreview} 
                            alt="Preview" 
                            style={styles.imagePreview} 
                        />
                    </div>
                )}
                <input 
                    type="file" 
                    id="image"
                    onChange={handleFileChange} 
                    style={{ display: 'block', margin: '10px auto' }}
                    accept="image/*"
                />
            </div>

            {/* 5. Video hướng dẫn */}
            <div style={styles.imageSection}>
                <label style={styles.label} htmlFor="video">📹 Video hướng dẫn (tùy chọn)</label>
                {videoPreview && (
                    <div>
                        <video 
                            src={videoPreview} 
                            alt="Video Preview" 
                            style={{...styles.imagePreview, width: '200px'}}
                            controls
                        />
                    </div>
                )}
                <input 
                    type="file" 
                    id="video"
                    onChange={handleVideoChange} 
                    style={{ display: 'block', margin: '10px auto' }}
                    accept="video/*"
                />
            </div>

            {/* 6. Nút Submit */}
            <button 
                type="submit" 
                style={styles.submitButton}
            >
                {id ? "💾 Cập Nhật Công Thức" : "💾 Lưu Công Thức Mới"}
            </button>
        </form>
    );
};

export default RecipeForm;