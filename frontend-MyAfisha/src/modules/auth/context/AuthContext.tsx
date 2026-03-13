import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode
} from "react";

import { authStore } from "@shared/lib/authStore";

import { postRefresh } from "../api/postRefresh";

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  isAuth: boolean;
  user: AuthUser | null;
  isLoading: boolean;
  setAuth: (token: string, user: AuthUser) => void;
  logout: () => void;
  refresh: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
};

export const useAuthOptional = () => useContext(AuthContext);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const setAuth = useCallback((token: string, userData: AuthUser) => {
    authStore.setToken(token);
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    authStore.clear();
    setUser(null);
  }, []);

  const refresh = useCallback(async (): Promise<boolean> => {
    try {
      const res = await postRefresh();
      const data = res.data as { token?: string; user?: AuthUser };
      const token = data.token ?? (res.data as any)?.token;
      const userData = data.user ?? (res.data as any)?.user;
      if (token && userData) {
        setAuth(token, {
          id: userData.id ?? (userData as any).id,
          fullName: userData.fullName ?? (userData as any).fullName ?? "",
          email: userData.email ?? (userData as any).email ?? "",
          role: userData.role ?? (userData as any).role ?? ""
        });
        return true;
      }
      return false;
    } catch {
      authStore.clear();
      setUser(null);
      return false;
    }
  }, [setAuth]);

  useEffect(() => {
    let mounted = true;
    const timeoutId = setTimeout(() => {
      if (mounted) setIsLoading(false);
    }, 3000);

    postRefresh()
      .then((res) => {
        if (!mounted) return;
        const data = res.data as { token?: string; user?: AuthUser };
        const token = data.token ?? (res.data as any)?.token;
        const userData = data.user ?? (res.data as any)?.user;
        if (token && userData) {
          authStore.setToken(token);
          setUser({
            id: userData.id ?? (userData as any).id,
            fullName: userData.fullName ?? (userData as any).fullName ?? "",
            email: userData.email ?? (userData as any).email ?? "",
            role: userData.role ?? (userData as any).role ?? ""
          });
        }
      })
      .catch(() => {
        if (mounted) {
          authStore.clear();
          setUser(null);
        }
      })
      .finally(() => {
        clearTimeout(timeoutId);
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
      clearTimeout(timeoutId);
    };
  }, []);

  const value: AuthContextValue = {
    isAuth: !!user,
    user,
    isLoading,
    setAuth,
    logout,
    refresh
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
