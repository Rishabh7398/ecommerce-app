import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios.js";
import { useCart } from "../context/CartContext.jsx";

export default function Checkout() {
  const { cart, cartTotal, refreshCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    line1: "", line2: "", city: "", state: "", pincode: "", phone: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [upiId, setUpiId] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const shipping = cartTotal > 999 ? 0 : 49;
  const total = cartTotal + shipping;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    setPlacing(true);
    try {
      const { data } = await api.post("/orders", {
        shippingAddress: address,
        paymentMethod,
        upiId: paymentMethod === "UPI" ? upiId : undefined,
      });
      await refreshCart();
      navigate(`/orders/${data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Could not place order");
    } finally {
      setPlacing(false);
    }
  };

  if (cart.items.length === 0) {
    return <div className="page-pad"><p>Your cart is empty.</p></div>;
  }

  return (
    <div className="checkout-page page-pad">
      <h1>Checkout</h1>
      <form className="checkout-layout" onSubmit={handlePlaceOrder}>
        <div className="checkout-form">
          <h3>Shipping Address</h3>
          <input placeholder="Address line 1" required
            value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
          <input placeholder="Address line 2 (optional)"
            value={address.line2} onChange={(e) => setAddress({ ...address, line2: e.target.value })} />
          <div className="form-row">
            <input placeholder="City" required
              value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
            <input placeholder="State" required
              value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
          </div>
          <div className="form-row">
            <input placeholder="Pincode" required
              value={address.pincode} onChange={(e) => setAddress({ ...address, pincode: e.target.value })} />
            <input placeholder="Phone number" required
              value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
          </div>

          <h3>Payment Method</h3>
          <label className="radio-row">
            <input type="radio" checked={paymentMethod === "COD"}
              onChange={() => setPaymentMethod("COD")} />
            Cash on Delivery
          </label>
          <label className="radio-row">
            <input type="radio" checked={paymentMethod === "UPI"}
              onChange={() => setPaymentMethod("UPI")} />
            UPI
          </label>
          {paymentMethod === "UPI" && (
            <input placeholder="yourname@upi" required
              value={upiId} onChange={(e) => setUpiId(e.target.value)} />
          )}

          {error && <p className="error">{error}</p>}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          {cart.items.map((item) => (
            <div key={item.product._id} className="summary-row small">
              <span>{item.product.name} × {item.quantity}</span>
              <span>₹{item.product.price * item.quantity}</span>
            </div>
          ))}
          <div className="summary-row"><span>Shipping</span><span>{shipping === 0 ? "FREE" : `₹${shipping}`}</span></div>
          <div className="summary-row total"><span>Total</span><span>₹{total}</span></div>
          <button type="submit" className="btn-primary full-width" disabled={placing}>
            {placing ? "Placing order..." : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
}
