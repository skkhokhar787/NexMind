import { useSelector } from "react-redux";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function ProtectedRoute() {
  const { user, status } = useSelector(state => state.auth);
  const location = useLocation();
  if (status === "checking") {
    return <p role="status" className="grid min-h-dvh place-items-center text-muted">Checking session…</p>;
  }
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}
