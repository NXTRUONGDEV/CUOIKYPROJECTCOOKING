import React, { useState } from "react";
import axios from "axios";
import { authHeader } from "../../utils/auth";
import RecipeForm from "../../pages/ChefDashboard/RecipeForm";
import { useNavigate } from "react-router-dom";

export default function AddRecipe() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    ingredients: "",
    steps: "",
    time: "",
    difficulty: "easy",
    tags: "",
  });

  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [video, setVideo] = useState(null);
  const [videoPreview, setVideoPreview] = useState("");
  
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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

    if (!image) return alert("Vui lòng chọn ảnh minh họa");

    try {
      const data = new FormData();
      data.append("title", form.title);
      data.append("description", form.description);
      data.append("ingredients", JSON.stringify(form.ingredients.split("\n").filter(Boolean)));
      data.append("steps", JSON.stringify(form.steps.split("\n").filter(Boolean)));
      data.append("time", form.time);
      data.append("difficulty", form.difficulty);
      data.append("tags", JSON.stringify(form.tags.split(",").map(t => t.trim()).filter(Boolean)));

      if (image instanceof File) data.append("image", image);
      if (video instanceof File) data.append("video", video);

      await axios.post(
        "http://localhost:5000/api/recipes",
        data,
        { headers: { ...authHeader().headers } } // không set Content-Type
      );

      alert("✅ Thêm công thức thành công!");
      navigate("/chef/dashboard");
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  return (
    <>
      <h2></h2>
      <RecipeForm
        form={form}
        onChange={handleChange}
        onSubmit={handleSubmit}
        imagePreview={preview}
        onImageChange={handleImageChange}
        videoPreview={videoPreview}
        onVideoChange={handleVideoChange}
        isEdit={false}
      />
    </>
  );
}
