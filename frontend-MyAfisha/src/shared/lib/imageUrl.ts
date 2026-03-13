export const getImageUrl = (imageUrl?: string | null): string => {
  if (!imageUrl) {
    return "/placeholder.svg";
  }

  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }

  // В dev: /api и /uploads проксируются на localhost:8081. Относительный /uploads/* работает.
  const baseURL = import.meta.env.VITE_BASE_API_URL || import.meta.env.BASE_API_URL || "http://localhost:8081/api";
  const backendBase = import.meta.env.VITE_BACKEND_URL ?? baseURL.replace(/\/api\/?$/, "");

  if (imageUrl.startsWith("/")) {
    return backendBase ? `${backendBase}${imageUrl}` : imageUrl;
  }

  return imageUrl;
};

