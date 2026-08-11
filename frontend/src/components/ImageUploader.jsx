import { useState } from "react";
import api from "../api/axios.js";

export default function ImageUploader({ images, onChange, max = 5 }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    if (images.length + files.length > max) {
      setError(`You can upload up to ${max} images total`);
      e.target.value = "";
      return;
    }
    setError("");
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("images", file));
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onChange([...images, ...data.urls]);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = ""; 
    }
  };

  const removeImage = (url) => {
    onChange(images.filter((img) => img !== url));
  };

  return (
    <div className="image-uploader">
      <div className="image-preview-grid">
        {images.map((url) => (
          <div key={url} className="image-preview-item">
            <img src={url} alt="Product" />
            <button type="button" className="remove-image-btn" onClick={() => removeImage(url)}>
              ×
            </button>
          </div>
        ))}
        {images.length < max && (
          <label className="image-upload-slot">
            {uploading ? "Uploading..." : "+ Add Photo"}
            <input type="file" accept="image/*" multiple onChange={handleFiles} disabled={uploading} hidden />
          </label>
        )}
      </div>
      {error && <p className="error">{error}</p>}
      <p className="upload-hint">
        Add up to {max} photos — front, back, side, and a real-life/model shot work best.
      </p>
    </div>
  );
}