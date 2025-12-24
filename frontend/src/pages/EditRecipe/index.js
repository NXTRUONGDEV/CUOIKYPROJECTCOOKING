import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { authHeader } from "../../utils/auth";
import RecipeForm from "../../pages/ChefDashboard/RecipeForm";

export default function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(null);
  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [preview, setPreview] = useState("");
  const [videoPreview, setVideoPreview] = useState("");

  // 🔥 LOAD DATA
  useEffect(() => {
    axios.get(`http://localhost:5000/api/recipes/${id}`)
      .then(res => {
        const r = res.data;
        setForm({
          title: r.title,
          description: r.description,
          ingredients: r.ingredients.join("\n"),
          steps: r.steps.join("\n"),
          time: r.time,
          difficulty: r.difficulty,
          tags: r.tags.join(", "),
        });
        if (r.image) setPreview(`http://localhost:5000${r.image}`);
        if (r.video) setVideoPreview(`http://localhost:5000${r.video}`);
      });
  }, [id]);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImage(file);
    if (file) setPreview(URL.createObjectURL(file));
  };

  const handleVideoChange = (e) => {
    const file = e.target.files[0];
    setVideo(file);
    if (file) setVideoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!id) return alert("ID không hợp lệ");

    try {
      const data = new FormData();

      Object.entries(form).forEach(([key, value]) => {
        if (!value) value = ""; // tránh undefined
        if (["ingredients", "steps", "tags"].includes(key)) {
          data.append(
            key,
            JSON.stringify(value.split("\n").map(i => i.trim()).filter(Boolean))
          );
        } else {
          data.append(key, value);
        }
      });

      // Chỉ append nếu user chọn file mới
      if (image && image instanceof File) data.append("image", image);
      if (video && video instanceof File) data.append("video", video);

      await axios.put(
        `http://localhost:5000/api/chef/recipes/${id}`,
        data,
        {
          headers: {
            ...authHeader().headers,
            "Content-Type": "multipart/form-data"
          }
        }
      );

      alert("Cập nhật thành công!");
      navigate("/chef/dashboard");
    } catch (err) {
      console.error("Lỗi khi cập nhật:", err);
      alert("Cập nhật thất bại, kiểm tra console.");
    }
  };

  if (!form) return <p>Đang tải...</p>;

  return (
    <>
      <h2>✏️ Sửa công thức</h2>
      <RecipeForm
        form={form}
        onChange={handleChange}
        onSubmit={handleSubmit}
        imagePreview={preview}
        onImageChange={handleImageChange}
        videoPreview={videoPreview}
        onVideoChange={handleVideoChange}
        isEdit={true}
      />
    </>
  );
}
