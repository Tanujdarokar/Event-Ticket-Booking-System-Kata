import { useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../api/api-client";
import AuthForm from "./AuthForm";
import type { AuthFormValues } from "./auth-validation";
import { getAuthErrorMessage } from "./auth-error";

function RegisterPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  async function register(values: AuthFormValues) {
    setServerError(null);
    try {
      await apiClient.post("/auth/register", values);
      navigate("/login", { replace: true });
    } catch (error) {
      setServerError(getAuthErrorMessage(error));
    }
  }

  return (
    <AuthForm mode="register" onSubmit={register} serverError={serverError} />
  );
}

export default RegisterPage;
