import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  const discount = Math.round(((product.mrp - product.price) / product.mrp) * 100);

  return (
    <Link to={`/product/${product._id}`} className="product-card">
      <img src={product.images[0]} alt={product.name} />
      <div className="product-card-body">
        <h3>{product.name}</h3>
        <div className="rating">
          ⭐ {product.ratingAverage || "New"} {product.numReviews > 0 && `(${product.numReviews})`}
        </div>
        <div className="price-row">
          <span className="price">₹{product.price}</span>
          <span className="mrp">₹{product.mrp}</span>
          {discount > 0 && <span className="discount">{discount}% off</span>}
        </div>
      </div>
    </Link>
  );
}
