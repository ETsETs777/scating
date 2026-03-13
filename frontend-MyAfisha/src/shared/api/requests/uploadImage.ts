import { api } from "@shared/api/instance";

interface UploadImageParams {
  file: File;
}

export type UploadImageConfig = RequestConfig<UploadImageParams>;

export const uploadImage = async ({ params, config }: UploadImageConfig) => {
  const formData = new FormData();
  formData.append("image", params.file);

  // Не указываем Content-Type — браузер сам добавит boundary для FormData
  return api.post<{ imageURL?: string; url?: string; path?: string }>("upload/image", formData, {
    ...config,
    headers: {
      ...config?.headers
    }
  });
};

