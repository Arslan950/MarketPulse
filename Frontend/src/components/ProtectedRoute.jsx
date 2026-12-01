import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/AuthStore";

export function ProtectedRoute({ children }) {
  const isLoggedIn = useAuthStore((state) => state.isLoggedIn);
  const isLoading = useAuthStore((state) => state.isLoading);

  if (isLoading) return null;
  if (!isLoggedIn) return <Navigate to="/login" replace />;

  return children;
}