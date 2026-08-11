import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios.js";

const STATUS_OPTIONS = ["placed", "shipped", "out_for_delivery", "delivered", "cancelled"];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = () => {
    setLoading(true);
    api.get("/orders").then((res) => setOrders(res.data)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, orderStatus: status } : o))
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="page-pad admin-page">
      <div className="admin-page-header">
        <h1>Manage Orders</h1>
        <Link to="/admin" className="btn-secondary">Back to Dashboard</Link>
      </div>

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th><th>Customer</th><th>Payment</th><th>Total</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>
                  <Link to={`/orders/${o._id}`}>#{o._id.slice(-8).toUpperCase()}</Link>
                  <div className="admin-cell-sub">{new Date(o.placedAt).toLocaleDateString()}</div>
                </td>
                <td>
                  {o.user?.name}
                  <div className="admin-cell-sub">{o.user?.email}</div>
                </td>
                <td>{o.paymentMethod} · {o.paymentStatus}</td>
                <td>₹{o.totalPrice}</td>
                <td>
                  {["cancelled", "returned"].includes(o.orderStatus) ? (
                    <span className={`status-pill status-${o.orderStatus}`}>{o.orderStatus}</span>
                  ) : (
                    <select
                      value={o.orderStatus}
                      disabled={updatingId === o._id}
                      onChange={(e) => handleStatusChange(o._id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
                      ))}
                    </select>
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