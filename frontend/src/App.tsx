import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import { getHomePath } from "./auth/get-home-path";
import ProtectedRoute from "./auth/ProtectedRoute";
import AppNavigation from "./components/AppNavigation";
import EventsDashboard from "./pages/EventsDashboard";
import LoginPage from "./pages/LoginPage";
import MyBookings from "./pages/MyBookings";
import NotFoundPage from "./pages/NotFoundPage";
import RegisterPage from "./pages/RegisterPage";
import AdminPanel from "./pages/AdminPanel";

function HomeRedirect() {
  const { user } = useAuth();
  return <Navigate to={getHomePath(user?.role)} replace />;
}

function GuestRoute() {
  const { user } = useAuth();
  if (user) {
    return <Navigate to={getHomePath(user.role)} replace />;
  }
  return <Outlet />;
}

function App() {
  return (
    <AuthProvider>
      <AppNavigation />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route element={<GuestRoute />}>
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/events" element={<EventsDashboard />} />
          <Route path="/bookings" element={<MyBookings />} />
        </Route>
        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminPanel />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
