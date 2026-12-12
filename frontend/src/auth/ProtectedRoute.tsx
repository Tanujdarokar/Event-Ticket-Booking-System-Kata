import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";
import type { UserRole } from "./AuthContext";

function ProtectedRoute({ role }: { role?: UserRole }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    return <Navigate to="/events" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
