/**
 * Хранилище access-токена в памяти (не в localStorage).
 * Используется api instance для Authorization header.
 */
let accessToken: string | null = null;

export const authStore = {
  getToken: () => accessToken,
  setToken: (token: string | null) => {
    accessToken = token;
  },
  clear: () => {
    accessToken = null;
  }
};
