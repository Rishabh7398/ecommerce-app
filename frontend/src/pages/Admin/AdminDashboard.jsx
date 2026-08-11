import { Link } from "react-router-dom";

export default function AdminDashboard() {
  return (
    <div className="page-pad admin-page">
      <h1>Admin Dashboard</h1>
      <p>Manage the store's catalog and incoming orders.</p>
      <div className="admin-hub-grid">
        <Link to="/admin/products" className="admin-hub-card">
          <h3>Manage Products</h3>
          <p>Add new products, edit prices and stock, or deactivate listings.</p>
        </Link>
        <Link to="/admin/orders" className="admin-hub-card">
          <h3>Manage Orders</h3>
          <p>View every order and update shipping status as it moves.</p>
        </Link>
      </div>
    </div>
  );
}