import { api } from "@shared/api/instance";

export interface PublicUserData {
  uid: string;
  fullName: string;
  mail: string;
  image?: string;
  role: string;
}

export const getUserById = ({
  params,
  config
}: RequestConfig<{ id: string }>) =>
  api.get<PublicUserData>(`user/${params.id}`, config);
