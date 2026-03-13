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
      <div className="flex min-h-svh items-center justify-center bg-gradient-to-br from-slate-100 to-amber-50/50 dark:from-zinc-950 dark:to-zinc-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    ) : null;
  }

  return (
    <main className='relative flex min-h-svh items-center justify-center overflow-hidden p-4 sm:p-6'>
      {/* Фон: градиент + декоративные элементы */}
      <div className='absolute inset-0 -z-10 bg-gradient-to-br from-slate-100 via-orange-50/30 to-amber-50 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950' />
      <div className='absolute inset-0 -z-10 opacity-30 dark:opacity-20'>
        <div className='absolute -left-40 -top-40 h-80 w-80 rounded-full bg-primary/20 blur-3xl' />
        <div className='absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl dark:bg-amber-900/20' />
      </div>
      <div className='absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-transparent via-transparent to-black/5 dark:to-white/5' />
      <div className='relative z-10 w-full max-w-md'>
        <Outlet />
      </div>
    </main>
  );
};
