import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const [keyword, setKeyword] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(keyword ? `/?keyword=${encodeURIComponent(keyword)}` : "/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">ShopEasy</Link>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search for products..."
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      <div className="nav-links">
        <Link to="/cart" className="cart-link">
          Cart{cartCount > 0 && <span className="badge">{cartCount}</span>}
        </Link>
        {user ? (
          <>
            <Link to="/orders">My Orders</Link>
            {user.role === "admin" && <Link to="/admin">Admin Dashboard</Link>}
            <span className="hello">Hi, {user.name.split(" ")[0]}</span>
            <button className="link-btn" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
