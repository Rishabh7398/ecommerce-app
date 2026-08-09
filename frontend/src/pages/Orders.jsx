import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios.js";

const statusLabel = {
  placed: "Order Placed",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/mine").then((res) => setOrders(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="page-pad">Loading orders...</p>;
  if (orders.length === 0) {
    return (
      <div className="page-pad empty-state">
        <h2>You haven't placed any orders yet</h2>
        <Link to="/" className="btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="orders-page page-pad">
      <h1>My Orders</h1>
      {orders.map((order) => (
        <Link to={`/orders/${order._id}`} key={order._id} className="order-card">
          <div className="order-card-header">
            <span>Order #{order._id.slice(-8).toUpperCase()}</span>
            <span className={`status-pill status-${order.orderStatus}`}>
              {statusLabel[order.orderStatus]}
            </span>
          </div>
          <div className="order-card-items">
            {order.items.map((i) => (
              <img key={i.product} src={i.image} alt={i.name} title={i.name} />
            ))}
          </div>
          <div className="order-card-footer">
            <span>Placed on {new Date(order.placedAt).toLocaleDateString()}</span>
            <span>Total: ₹{order.totalPrice}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
