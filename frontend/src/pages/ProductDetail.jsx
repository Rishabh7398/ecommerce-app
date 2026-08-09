import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [message, setMessage] = useState("");

  const loadData = () => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data));
    api.get(`/reviews/${id}`).then((res) => setReviews(res.data));
  };

  useEffect(loadData, [id]);

  const handleAddToCart = async () => {
    if (!user) return navigate("/login");
    await addToCart(id, qty);
    setMessage("Added to cart!");
    setTimeout(() => setMessage(""), 2000);
  };

  const handleBuyNow = async () => {
    if (!user) return navigate("/login");
    await addToCart(id, qty);
    navigate("/checkout");
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    try {
      await api.post(`/reviews/${id}`, reviewForm);
      setReviewForm({ rating: 5, comment: "" });
      loadData();
    } catch (err) {
      alert(err.response?.data?.message || "Could not submit review");
    }
  };

  if (!product) return <p className="page-pad">Loading...</p>;

  return (
    <div className="product-detail page-pad">
      <div className="pd-top">
        <div className="pd-images">
          <img src={product.images[0]} alt={product.name} />
        </div>
        <div className="pd-info">
          <h1>{product.name}</h1>
          <p className="pd-brand">{product.brand} · {product.category}</p>
          <div className="rating">⭐ {product.ratingAverage} ({product.numReviews} reviews)</div>
          <div className="price-row">
            <span className="price big">₹{product.price}</span>
            <span className="mrp">₹{product.mrp}</span>
          </div>
          <p className="stock">{product.stock > 0 ? `In stock (${product.stock} left)` : "Out of stock"}</p>
          <p className="description">{product.description}</p>

          <div className="qty-row">
            <label>Qty:</label>
            <input
              type="number"
              min="1"
              max={product.stock}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
            />
          </div>

          <div className="pd-actions">
            <button className="btn-secondary" onClick={handleAddToCart} disabled={product.stock === 0}>
              Add to Cart
            </button>
            <button className="btn-primary" onClick={handleBuyNow} disabled={product.stock === 0}>
              Buy Now
            </button>
          </div>
          {message && <p className="success">{message}</p>}
        </div>
      </div>

      <section className="reviews-section">
        <h2>Customer Reviews</h2>

        <form className="review-form" onSubmit={submitReview}>
          <select
            value={reviewForm.rating}
            onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>{r} Star</option>
            ))}
          </select>
          <textarea
            placeholder="Write your review..."
            required
            value={reviewForm.comment}
            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
          />
          <button type="submit">Submit Review</button>
        </form>

        <div className="review-list">
          {reviews.length === 0 && <p>No reviews yet. Be the first to review!</p>}
          {reviews.map((r) => (
            <div key={r._id} className="review-item">
              <strong>{r.name}</strong> — ⭐ {r.rating}
              <p>{r.comment}</p>
              <span className="review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
