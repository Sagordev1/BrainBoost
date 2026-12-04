import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Route guard.
//   <ProtectedRoute>                      -> any logged-in user
//   <ProtectedRoute roles={["teacher"]}>  -> only these roles (others go to the home page)
// This only hides the UI: the REAL protection is the role check in the backend (requireRole).
export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <Navigate to="/account" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;

  return children;
}