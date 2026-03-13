import { useMutation } from "@tanstack/react-query";

import type {
  UpdateProfileConfig,
  UpdateProfileWithAvatarConfig
} from "../requests/updateProfile";
import {
  updateProfile,
  updateProfileWithAvatar
} from "../requests/updateProfile";

export const useUpdateProfileMutation = (
  settings?: MutationSettings<UpdateProfileConfig, typeof updateProfile>
) =>
  useMutation({
    mutationKey: ["updateProfile"],
    mutationFn: ({ params, config }) =>
      updateProfile({ params, config: { ...settings?.config, ...config } }),
    ...settings?.options
  });

export const useUpdateProfileWithAvatarMutation = (
  settings?: MutationSettings<UpdateProfileWithAvatarConfig, typeof updateProfileWithAvatar>
) =>
  useMutation({
    mutationKey: ["updateProfile"],
    mutationFn: ({ params, config }) =>
      updateProfileWithAvatar({ params, config: { ...settings?.config, ...config } }),
    ...settings?.options
  });

