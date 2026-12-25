import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../stores/user.store";

export default function ProtectedRoute() {
  const { current, initialized, restoreSession } = useAuth();

  useEffect(() => {
    if (!initialized) restoreSession();
  }, [initialized, restoreSession]);

  if (!initialized) {
    return <div style={{ padding: 24 }}>Загрузка…</div>;
  }

  if (!current) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
