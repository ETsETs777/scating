import { api } from "@shared/api/instance";

interface UpdateProfileParams {
  fullName?: string;
  phone?: string;
  tag?: string;
  birthDate?: string;
  imageURL?: string;
  interestIds?: string[];
}

export type UpdateProfileConfig = RequestConfig<UpdateProfileParams>;

export const updateProfile = async ({ params, config }: UpdateProfileConfig) =>
  api.put<any>("user/profile", params, config);

/** Обновление профиля с аватаром через multipart/form-data (надёжнее, чем upload + JSON) */
interface UpdateProfileWithAvatarParams {
  file: File;
  fullName?: string;
}

export type UpdateProfileWithAvatarConfig = RequestConfig<UpdateProfileWithAvatarParams>;

export const updateProfileWithAvatar = async ({ params, config }: UpdateProfileWithAvatarConfig) => {
  const formData = new FormData();
  formData.append("avatar", params.file);
  if (params.fullName) {
    formData.append("fullName", params.fullName);
  }
  return api.put<any>("user/profile", formData, {
    ...config,
    headers: {
      ...config?.headers
      // Content-Type не указываем — браузер сам добавит boundary для FormData
    }
  });
};

