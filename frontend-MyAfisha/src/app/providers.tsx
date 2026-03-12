import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router-dom";

import { AuthProvider } from "@modules/auth/context/AuthContext";
import { queryClient } from "@shared/constants/queryClient";
import { ErrorBoundary } from "@shared/ui/ErrorBoundary";
import { SessionExpiredModal } from "@shared/ui/SessionExpiredModal";
import { Toaster } from "@shared/ui/toaster";

import { routes } from "./router";

export const Providers = () => (
  <ErrorBoundary>
    <AuthProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={routes} />
        <Toaster />
        <SessionExpiredModal />
      </QueryClientProvider>
    </AuthProvider>
  </ErrorBoundary>
);
