import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Role } from "../lib/types";

// Guards routes behind auth and (optionally) role.
export function ProtectedRoute({ children, roles }: { children: React.ReactNode; roles?: Role[] }) {
  const { user } = useAuth();
  const loc = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-center">
        <div>
          <p className="text-2xl font-bold text-white">Access Restricted</p>
          <p className="mt-2 text-slate-400">Your role ({user.role}) cannot view this page.</p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
