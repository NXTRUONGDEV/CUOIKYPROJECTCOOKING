import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getRecipeById, updateRecipe } from "../../api/chefApi";

export default function EditRecipe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [form, setForm] = useState({
    title: "",
    description: "",
    ingredients: "",
    steps: "",
    time: "",
    difficulty: "easy",
  });

  const [image, setImage] = useState(null);
  const [video, setVideo] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  const [previewVideo, setPreviewVideo] = useState("");

  // ✅ Load dữ liệu cũ
  useEffect(() => {
    getRecipeById(id, token).then(res => {
      const r = res.data;
      setForm({
        title: r.title,
        description: r.description,
        ingredients: r.ingredients.join("\n"),
        steps: r.steps.join("\n"),
        time: r.time,
        difficulty: r.difficulty,
      });
      if (r.imageUrl) setPreviewImage(r.imageUrl);
      if (r.videoUrl) setPreviewVideo(r.videoUrl);
    });
  }, [id]);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();

    const data = new FormData();
    data.append("title", form.title);
    data.append("description", form.description);
    // Filter out empty lines
    data.append("ingredients", JSON.stringify(form.ingredients.split("\n").filter(Boolean)));
    data.append("steps", JSON.stringify(form.steps.split("\n").filter(Boolean)));
    data.append("time", form.time);
    data.append("difficulty", form.difficulty);

    if (image) data.append("image", image);
    if (video) data.append("video", video);

    try {
      await updateRecipe(id, data, token);
      alert("Cập nhật thành công!");
      navigate("/chef");
    } catch (err) {
      console.error(err);
      alert("Cập nhật thất bại");
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 800, margin: "40px auto" }}>
      <h2> Sửa công thức</h2>

      <input name="title" value={form.title} onChange={handleChange} placeholder="Tên món" required />
      <textarea name="description" value={form.description} onChange={handleChange} />

      <textarea name="ingredients" value={form.ingredients} onChange={handleChange} rows={5} />
      <textarea name="steps" value={form.steps} onChange={handleChange} rows={5} />

      <input type="number" name="time" value={form.time} onChange={handleChange} />
      <select name="difficulty" value={form.difficulty} onChange={handleChange}>
        <option value="easy">Dễ</option>
        <option value="medium">Trung bình</option>
        <option value="hard">Khó</option>
      </select>

      <div>
        <label>Ảnh mới</label>
        <input type="file" accept="image/*" onChange={e => setImage(e.target.files[0])} />
        {previewImage && <img src={previewImage} width={150} />}
      </div>

      <div>
        <label>Video hướng dẫn</label>
        <input type="file" accept="video/*" onChange={e => setVideo(e.target.files[0])} />
        {previewVideo && <video src={previewVideo} width={200} controls />}
      </div>

      <button type="submit">💾 Lưu thay đổi</button>
    </form>
  );
}
