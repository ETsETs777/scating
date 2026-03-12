import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "./context/AuthContext";
import { PATHS } from "@shared/constants";

export const AuthLayout = () => {
  const { isAuth, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && isAuth) {
      navigate(PATHS.PROFILE, { replace: true });
    }
  }, [isAuth, isLoading, navigate]);

  if (isLoading || isAuth) {
    return isLoading ? (
      <div className="flex min-h-svh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    ) : null;
  }

  return (
    <main className='flex min-h-svh'>
      <Outlet />
    </main>
  );
};
