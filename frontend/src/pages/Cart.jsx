import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export default function Cart() {
  const { cart, refreshCart, updateQuantity, removeFromCart, cartTotal } = useCart();
  const navigate = useNavigate();

  useEffect(() => { refreshCart(); }, [refreshCart]);

  if (cart.items.length === 0) {
    return (
      <div className="page-pad empty-state">
        <h2>Your cart is empty</h2>
        <Link to="/" className="btn-primary">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="cart-page page-pad">
      <h1>Shopping Cart</h1>
      <div className="cart-layout">
        <div className="cart-items">
          {cart.items.map((item) => (
            <div key={item.product._id} className="cart-item">
              <img src={item.product.images[0]} alt={item.product.name} />
              <div className="cart-item-info">
                <Link to={`/product/${item.product._id}`}>{item.product.name}</Link>
                <p>₹{item.product.price} each</p>
                <div className="qty-row">
                  <button onClick={() => updateQuantity(item.product._id, item.quantity - 1)}>-</button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stock}
                  >
                    +
                  </button>
                  <button className="link-btn danger" onClick={() => removeFromCart(item.product._id)}>
                    Remove
                  </button>
                </div>
              </div>
              <div className="cart-item-total">₹{item.product.price * item.quantity}</div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row"><span>Subtotal</span><span>₹{cartTotal}</span></div>
          <div className="summary-row"><span>Shipping</span><span>{cartTotal > 999 ? "FREE" : "₹49"}</span></div>
          <div className="summary-row total"><span>Total</span><span>₹{cartTotal > 999 ? cartTotal : cartTotal + 49}</span></div>
          <button className="btn-primary full-width" onClick={() => navigate("/checkout")}>
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}
