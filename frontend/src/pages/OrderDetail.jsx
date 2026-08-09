import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios.js";

const statusLabel = {
  placed: "Order Placed",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};
const steps = ["placed", "shipped", "out_for_delivery", "delivered"];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [returnReason, setReturnReason] = useState("");
  const [showReturnForm, setShowReturnForm] = useState(false);

  const load = () => {
    api.get(`/orders/${id}`).then((res) => setOrder(res.data)).catch((e) =>
      setError(e.response?.data?.message || "Could not load order")
    );
  };
  useEffect(load, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Cancel this order?")) return;
    await api.put(`/orders/${id}/cancel`);
    load();
  };

  const handleReturn = async (e) => {
    e.preventDefault();
    await api.put(`/orders/${id}/return`, { reason: returnReason });
    setShowReturnForm(false);
    load();
  };

  if (error) return <p className="page-pad error">{error}</p>;
  if (!order) return <p className="page-pad">Loading...</p>;

  const currentStepIndex = steps.indexOf(order.orderStatus);

  return (
    <div className="order-detail page-pad">
      <h1>Order #{order._id.slice(-8).toUpperCase()}</h1>
      <p>Placed on {new Date(order.placedAt).toLocaleDateString()}</p>

      {["placed", "shipped", "out_for_delivery", "delivered"].includes(order.orderStatus) && (
        <div className="tracker">
          {steps.map((s, idx) => (
            <div key={s} className={`tracker-step ${idx <= currentStepIndex ? "done" : ""}`}>
              <div className="dot" />
              <span>{statusLabel[s]}</span>
            </div>
          ))}
        </div>
      )}
      {["cancelled", "returned"].includes(order.orderStatus) && (
        <p className={`status-pill status-${order.orderStatus}`}>{statusLabel[order.orderStatus]}</p>
      )}

      <p>Estimated delivery: {new Date(order.estimatedDeliveryDate).toLocaleDateString()}</p>
      {order.deliveredAt && <p>Delivered on: {new Date(order.deliveredAt).toLocaleDateString()}</p>}

      <div className="order-actions">
        {order.orderStatus === "placed" && (
          <button className="btn-secondary" onClick={handleCancel}>Cancel Order</button>
        )}
        {order.isReturnable && !showReturnForm && (
          <button className="btn-secondary" onClick={() => setShowReturnForm(true)}>
            Request Return
          </button>
        )}
      </div>

      {showReturnForm && (
        <form className="review-form" onSubmit={handleReturn}>
          <textarea
            placeholder="Reason for return"
            required
            value={returnReason}
            onChange={(e) => setReturnReason(e.target.value)}
          />
          <button type="submit">Submit Return Request</button>
        </form>
      )}

      <h3>Items</h3>
      <div className="order-items-list">
        {order.items.map((item) => (
          <div key={item.product} className="cart-item">
            <img src={item.image} alt={item.name} />
            <div className="cart-item-info">
              <span>{item.name}</span>
              <span>Qty: {item.quantity}</span>
            </div>
            <div className="cart-item-total">₹{item.price * item.quantity}</div>
          </div>
        ))}
      </div>

      <h3>Shipping Address</h3>
      <p>
        {order.shippingAddress.line1}, {order.shippingAddress.line2}<br />
        {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}<br />
        Phone: {order.shippingAddress.phone}
      </p>

      <h3>Payment</h3>
      <p>{order.paymentMethod} — {order.paymentStatus}</p>
      <p className="summary-row total"><span>Total Paid</span><span>₹{order.totalPrice}</span></p>
    </div>
  );
}
