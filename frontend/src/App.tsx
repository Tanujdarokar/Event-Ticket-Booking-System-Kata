import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import ProtectedRoute from "./auth/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route
            path="/events"
            element={
              <main className="p-8">
                <h1 className="text-3xl font-semibold">Events</h1>
              </main>
            }
          />
        </Route>
        <Route element={<ProtectedRoute role="admin" />}>
          <Route
            path="/admin"
            element={
              <main className="p-8">
                <h1 className="text-3xl font-semibold">Admin dashboard</h1>
              </main>
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
