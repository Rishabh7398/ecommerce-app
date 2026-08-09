import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Wrap any page element with this to require login, e.g.
// <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
