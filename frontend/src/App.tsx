import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import AppNavigation from "./components/AppNavigation";
import EventsDashboard from "./pages/EventsDashboard";
import LoginPage from "./pages/LoginPage";
import MyBookings from "./pages/MyBookings";
import RegisterPage from "./pages/RegisterPage";
import AdminPanel from "./pages/AdminPanel";

function App() {
  return (
    <AuthProvider>
      <AppNavigation />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/events" element={<EventsDashboard />} />
          <Route path="/bookings" element={<MyBookings />} />
        </Route>
        <Route element={<ProtectedRoute role="admin" />}>
          <Route path="/admin" element={<AdminPanel />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
