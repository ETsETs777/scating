import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@modules/auth/context/AuthContext";
import { PATHS } from "@shared/constants";

export const PrivateRoute = () => {
  const location = useLocation();
  const { isAuth, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuth) {
    return <Navigate to={PATHS.SIGNIN} state={{ from: location }} replace />;
  }

  return <Outlet />;
};
