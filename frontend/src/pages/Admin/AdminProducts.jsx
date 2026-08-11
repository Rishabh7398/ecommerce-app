import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios.js";

const emptyForm = {
  name: "", description: "", brand: "", category: "",
  price: "", mrp: "", stock: "", images: "",
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    // limit=100 so the admin table shows the whole catalog, not just page 1
    api.get("/products", { params: { limit: 100 } })
      .then((res) => setProducts(res.data.products))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const startCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
  };

  const startEdit = (p) => {
    setForm({
      name: p.name,
      description: p.description,
      brand: p.brand,
      category: p.category,
      price: p.price,
      mrp: p.mrp,
      stock: p.stock,
      images: p.images.join(", "),
    });
    setEditingId(p._id);
    setShowForm(true);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const payload = {
      ...form,
      price: Number(form.price),
      mrp: Number(form.mrp),
      stock: Number(form.stock),
      images: form.images.split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
      } else {
        await api.post("/products", payload);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save product");
    }
  };

  const handleDeactivate = async (id) => {
    if (!window.confirm("Deactivate this product? It will be hidden from the storefront.")) return;
    await api.delete(`/products/${id}`);
    load();
  };

  return (
    <div className="page-pad admin-page">
      <div className="admin-page-header">
        <h1>Manage Products</h1>
        <div>
          <Link to="/admin" className="btn-secondary">Back to Dashboard</Link>
          <button className="btn-primary" onClick={startCreate}>+ Add Product</button>
        </div>
      </div>

      {showForm && (
        <form className="admin-form" onSubmit={handleSubmit}>
          <h3>{editingId ? "Edit Product" : "New Product"}</h3>
          {error && <p className="error">{error}</p>}
          <div className="form-row">
            <input placeholder="Name" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input placeholder="Brand" value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          </div>
          <textarea placeholder="Description" required value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="form-row">
            <input placeholder="Category" required value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <input placeholder="Stock" type="number" required value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </div>
          <div className="form-row">
            <input placeholder="Price (₹)" type="number" required value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <input placeholder="MRP (₹)" type="number" required value={form.mrp}
              onChange={(e) => setForm({ ...form, mrp: e.target.value })} />
          </div>
          <input placeholder="Image URLs, comma-separated" required value={form.images}
            onChange={(e) => setForm({ ...form, images: e.target.value })} />
          <div className="form-row">
            <button type="submit" className="btn-primary">
              {editingId ? "Save Changes" : "Create Product"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.category}</td>
                <td>₹{p.price}</td>
                <td>{p.stock}</td>
                <td>{p.isActive ? "Active" : "Deactivated"}</td>
                <td className="admin-actions">
                  <button className="link-btn" onClick={() => startEdit(p)}>Edit</button>
                  {p.isActive && (
                    <button className="link-btn danger" onClick={() => handleDeactivate(p._id)}>
                      Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}