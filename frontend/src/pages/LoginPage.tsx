import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/api-client";
import { useAuth } from "../auth/AuthContext";
import AuthForm from "./AuthForm";
import type { AuthFormValues } from "./auth-validation";
import { getAuthErrorMessage } from "./auth-error";

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  async function submitLogin(values: AuthFormValues) {
    setServerError(null);
    try {
      const response = await apiClient.post<{ token: string }>(
        "/auth/login",
        values,
      );
      if (!response.data.token) {
        throw new Error("Login response did not include a token");
      }

      login(response.data.token);
      navigate("/events", { replace: true });
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    }
  }

  return (
    <AuthForm
      mode="login"
      onSubmit={submitLogin}
      serverError={serverError}
    />
  );
}

export default LoginPage;
