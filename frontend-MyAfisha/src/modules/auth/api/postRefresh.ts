import { api } from "@shared/api/instance";

export interface RefreshResponse {
  token: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    role: string;
  };
}

export const postRefresh = () =>
  api.post<RefreshResponse>("auth/refresh", {}, { withCredentials: true });
