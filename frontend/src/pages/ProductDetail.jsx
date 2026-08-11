import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import StarRating from "../components/StarRating.jsx";
import ProductImageGallery from "../components/ProductImageGallery.jsx";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [qty, setQty] = useState(1);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [message, setMessage] = useState("");
  const [reviewError, setReviewError] = useState("");

  const loadData = () => {
    api.get(`/products/${id}`).then((res) => setProduct(res.data));
    api.get(`/reviews/${id}`).then((res) => setReviews(res.data));
  };

  useEffect(loadData, [id]);

  const myReview = user ? reviews.find((r) => String(r.user) === String(user._id)) : null;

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

  const startEditingReview = (review) => {
    setReviewForm({ rating: review.rating, comment: review.comment });
    setEditingReviewId(review._id);
    setReviewError("");
  };

  const cancelEditingReview = () => {
    setEditingReviewId(null);
    setReviewForm({ rating: 5, comment: "" });
    setReviewError("");
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    setReviewError("");
    try {
      if (editingReviewId) {
        await api.put(`/reviews/${editingReviewId}`, reviewForm);
      } else {
        await api.post(`/reviews/${id}`, reviewForm);
      }
      setEditingReviewId(null);
      setReviewForm({ rating: 5, comment: "" });
      loadData();
    } catch (err) {
      setReviewError(err.response?.data?.message || "Could not submit review");
    }
  };

  const deleteReview = async (reviewId) => {
    if (!window.confirm("Delete your review? This can't be undone.")) return;
    await api.delete(`/reviews/${reviewId}`);
    setEditingReviewId(null);
    setReviewForm({ rating: 5, comment: "" });
    loadData();
  };

  if (!product) return <p className="page-pad">Loading...</p>;

  return (
    <div className="product-detail page-pad">
      <div className="pd-top">
        <div className="pd-images">
          <ProductImageGallery images={product.images} name={product.name} />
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

        {(!myReview || editingReviewId) && (
          <form className="review-form" onSubmit={submitReview}>
            <h4>{editingReviewId ? "Edit Your Review" : "Write a Review"}</h4>
            <StarRating
              rating={reviewForm.rating}
              onChange={(star) => setReviewForm({ ...reviewForm, rating: star })}
            />
            <textarea
              placeholder="Write your review..."
              required
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
            />
            {reviewError && <p className="error">{reviewError}</p>}
            <div className="form-row">
              <button type="submit">{editingReviewId ? "Save Changes" : "Submit Review"}</button>
              {editingReviewId && (
                <button type="button" className="btn-secondary" onClick={cancelEditingReview}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        )}

        <div className="review-list">
          {reviews.length === 0 && <p>No reviews yet. Be the first to review!</p>}
          {reviews.map((r) => {
            const isMine = user && String(r.user) === String(user._id);
            return (
              <div key={r._id} className="review-item">
                <div className="review-item-header">
                  <strong>{r.name}</strong>
                  <StarRating rating={r.rating} readOnly size={16} />
                  {isMine && <span className="badge-own">Your review</span>}
                </div>
                <p>{r.comment}</p>
                <div className="review-item-footer">
                  <span className="review-date">
                    {new Date(r.createdAt).toLocaleDateString()}
                    {r.updatedAt && r.updatedAt !== r.createdAt && " (edited)"}
                  </span>
                  {isMine && (
                    <span className="review-item-actions">
                      <button className="link-btn" onClick={() => startEditingReview(r)}>Edit</button>
                      <button className="link-btn danger" onClick={() => deleteReview(r._id)}>Delete</button>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}