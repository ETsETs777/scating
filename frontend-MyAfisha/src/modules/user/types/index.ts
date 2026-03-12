export interface Image {
  uid?: string;
  name?: string;
  fileUrl?: string;
}

export interface UserData {
  uid: string;
  firstName?: string;
  secondName?: string;
  fullName?: string;
  mail: string;
  phone?: string;
  tag?: string;
  birthDate?: string;
  /** URL аватара: строка от бэкенда или object.fileUrl */
  image?: string | Image;
  role: string;
  interests?: Array<{ id: string; name: string }>;
}

/** Возвращает URL аватара пользователя */
export const getAvatarUrl = (user?: UserData | null): string | null => {
  if (!user?.image) return null;
  if (typeof user.image === "string") return user.image;
  return user.image?.fileUrl ?? null;
}
