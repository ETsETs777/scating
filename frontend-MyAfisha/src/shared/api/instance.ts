import axios, { type InternalAxiosRequestConfig } from "axios";

import { authStore } from "@shared/lib/authStore";
import { sessionExpiredStore } from "@shared/lib/sessionExpiredStore";
import { toast } from "@shared/lib/hooks/use-toast";

export const api = axios.create({
  baseURL:
    import.meta.env.VITE_BASE_API_URL ||
    import.meta.env.BASE_API_URL ||
    (import.meta.env.DEV ? "/api" : "http://localhost:8081/api"),
  withCredentials: true
});

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = authStore.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error?.config;

    if (error?.response?.status === 401 && !originalRequest?._retry) {
      if (originalRequest?.url?.includes("/auth/refresh")) {
        authStore.clear();
        sessionExpiredStore.setExpired();
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve) => {
          addRefreshSubscriber((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await api.post("auth/refresh", {}, { withCredentials: true });
        const token = (res.data as { token?: string })?.token;
        if (token) {
          authStore.setToken(token);
          onRefreshed(token);
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        authStore.clear();
        onRefreshed("");
        sessionExpiredStore.setExpired();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const status = error?.response?.status;
    const data = error?.response?.data as { error?: string; message?: string } | undefined;
    const errorMessage = data?.error || data?.message;
    const url = (originalRequest?.url ?? error?.config?.url ?? "") as string;

    // Не показывать toast для опциональных эндпоинтов при 404 — backend может не отвечать или не иметь маршрутов
    const skipToast404 =
      status === 404 &&
      (url === "ads" ||
        url.startsWith("ads?") ||
        url.includes("advertiser/request/status") ||
        url.includes("auth/refresh") ||
        url.includes("/api/ads") ||
        url.includes("/api/advertiser/request/status") ||
        url.includes("/api/auth/refresh"));

    if (skipToast404) {
      return Promise.reject(error);
    }

    if (status === 403) {
      toast({
        title: "Доступ запрещён",
        description: errorMessage || "Недостаточно прав для выполнения действия",
        variant: "destructive"
      });
    } else if (status === 404) {
      toast({
        title: "Не найдено",
        description: errorMessage || "Запрашиваемый ресурс не найден",
        variant: "destructive"
      });
    } else if (status && status >= 500) {
      toast({
        title: "Ошибка сервера",
        description: errorMessage || "Попробуйте позже",
        variant: "destructive"
      });
    } else if (status && status >= 400) {
      toast({
        title: "Ошибка",
        description: errorMessage || "Произошла ошибка при выполнении запроса",
        variant: "destructive"
      });
    } else if (!error?.response) {
      toast({
        title: "Ошибка сети",
        description: error?.message || "Проверьте подключение к интернету",
        variant: "destructive"
      });
    }

    return Promise.reject(error);
  }
);
