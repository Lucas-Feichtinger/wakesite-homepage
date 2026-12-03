import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../pages/authentication/auth-context";

export function RequireAccess({ roles }: { roles?: string[] }) {
   const { user } = useAuth();
   const location = useLocation();

   if (!user)
      return <Navigate to="/login" state={{ from: location }} replace />;
   if (roles && !roles.some((r) => user.roles?.includes(r))) {
      return <Navigate to="/unauthorized" replace />;
   }

   return <Outlet />;
}
