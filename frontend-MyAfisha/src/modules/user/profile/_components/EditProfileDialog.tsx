import { useEffect, useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Camera, Loader2 } from "lucide-react";
import { z } from "zod";

import { toast } from "@shared/lib/hooks/use-toast";
import { Button } from "@shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@shared/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@shared/ui/form";
import { Input } from "@shared/ui/input";
import { Badge } from "@shared/ui/badge";
import { cn } from "@shared/lib/utils";

import type { UserData } from "../../types";
import { getImageUrl } from "@shared/lib/imageUrl";
import {
  useUpdateProfileMutation,
  useUpdateProfileWithAvatarMutation
} from "../../api/hooks/useUpdateProfileMutation";
import { useGetInterestsQuery } from "../../api/hooks/useGetInterestsQuery";

const editProfileSchema = z.object({
  firstName: z.string().min(1, { message: "Имя обязательно для заполнения" }),
  secondName: z.string().min(1, { message: "Фамилия обязательна для заполнения" }),
  phone: z.string().optional(),
  tag: z.string().optional(),
  birthDate: z.string().optional(),
  avatar: z.instanceof(File).optional()
});

interface EditProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userData: UserData;
  onSuccess?: () => void;
}

export const EditProfileDialog = ({
  open,
  onOpenChange,
  userData,
  onSuccess
}: EditProfileDialogProps) => {
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    userData.image?.fileUrl || null
  );
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    userData.interests?.map((i) => i.id) || []
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateProfileMutation = useUpdateProfileMutation();
  const updateProfileWithAvatarMutation = useUpdateProfileWithAvatarMutation();
  const { data: interestsData, isLoading: isLoadingInterests } = useGetInterestsQuery({
    options: { enabled: open }
  });

  useEffect(() => {
    if (open && userData) {
      if (userData.interests) {
        setSelectedInterests(userData.interests.map((i) => i.id));
      }
      const full = userData.fullName?.trim() || "";
      const parts = full.split(/\s+/);
      const first = parts[0] || "";
      const second = parts.slice(1).join(" ") || "";
      form.reset({
        firstName: userData.firstName || first,
        secondName: userData.secondName || second,
        phone: userData.phone || "",
        tag: userData.tag || "",
        birthDate: userData.birthDate || ""
      });
      setAvatarPreview(userData.image ? (typeof userData.image === "string" ? userData.image : userData.image?.fileUrl) : null);
    }
  }, [open, userData]);

  const form = useForm<z.infer<typeof editProfileSchema>>({
    resolver: zodResolver(editProfileSchema),
    defaultValues: {
      firstName: userData.firstName || "",
      secondName: userData.secondName || "",
      phone: userData.phone || "",
      tag: userData.tag || "",
      birthDate: userData.birthDate || ""
    }
  });

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const AVATAR_FORMAT = "JPEG, PNG, GIF, WebP";
    const AVATAR_MAX_MB = 5;

    if (!file.type.startsWith("image/")) {
      const msg = `Выберите файл изображения. Формат: ${AVATAR_FORMAT}. Макс. размер: ${AVATAR_MAX_MB} МБ`;
      console.error("[Avatar validation]", { error: "Invalid file type", fileType: file.type, requirements: { format: AVATAR_FORMAT, maxSizeMB: AVATAR_MAX_MB } });
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: "Ошибка",
        description: msg
      });
      return;
    }

    if (file.size > AVATAR_MAX_MB * 1024 * 1024) {
      const msg = `Размер файла не должен превышать ${AVATAR_MAX_MB} МБ. Формат: ${AVATAR_FORMAT}`;
      console.error("[Avatar validation]", { error: "File too large", fileSize: file.size, maxSizeBytes: AVATAR_MAX_MB * 1024 * 1024, format: AVATAR_FORMAT });
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: "Ошибка",
        description: msg
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    form.setValue("avatar", file);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const onSubmit = async (values: z.infer<typeof editProfileSchema>) => {
    try {
      setIsUploadingAvatar(!!values.avatar);

      const fullName =
        values.firstName && values.secondName
          ? `${values.firstName} ${values.secondName}`
          : values.firstName || values.secondName || undefined;

      if (values.avatar) {
        await updateProfileWithAvatarMutation.mutateAsync({
          params: { file: values.avatar, fullName }
        });
      }

      const updateData: { fullName?: string; phone?: string; tag?: string; birthDate?: string; interestIds?: string[] } = {};
      if (fullName) updateData.fullName = fullName;
      if (values.phone !== undefined) updateData.phone = values.phone;
      if (values.tag !== undefined) updateData.tag = values.tag;
      if (values.birthDate) updateData.birthDate = values.birthDate;
      updateData.interestIds = selectedInterests;

      await updateProfileMutation.mutateAsync({
        params: updateData
      });

      toast({
        title: "Профиль обновлен",
        description: "Изменения успешно сохранены"
      });
      onOpenChange(false);
      onSuccess?.();
    } catch (error: any) {
      const backendError = error?.response?.data?.error || error?.response?.data?.message;
      const errorMessage = backendError || "Не удалось обновить профиль";
      const avatarRequirements = "Аватар: формат JPEG, PNG, GIF, WebP; макс. размер 5 МБ";
      console.error("[Profile update error]", {
        message: errorMessage,
        requirements: avatarRequirements,
        status: error?.response?.status,
        response: error?.response?.data
      });
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: "Ошибка",
        description: errorMessage.includes("формат") || errorMessage.includes("размер") ? errorMessage : `${errorMessage}. ${avatarRequirements}`
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle>Редактировать профиль</DialogTitle>
          <DialogDescription>Внесите изменения в информацию о себе</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
            <div className='flex justify-center'>
              <div className='relative'>
                <div
                  onClick={handleAvatarClick}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-full",
                    isUploadingAvatar && "opacity-50"
                  )}
                >
                  {avatarPreview ? (
                    <img
                      src={avatarPreview.startsWith("data:") || avatarPreview.startsWith("blob:") ? avatarPreview : getImageUrl(avatarPreview)}
                      alt='Аватар'
                      className='h-24 w-24 object-cover transition-opacity group-hover:opacity-80'
                    />
                  ) : (
                    <div className='flex h-24 w-24 items-center justify-center bg-primary/10 transition-colors group-hover:bg-primary/20'>
                      <Camera className='h-12 w-12 text-primary' />
                    </div>
                  )}
                  <div className='absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100'>
                    {isUploadingAvatar ? (
                      <Loader2 className='h-6 w-6 animate-spin text-white' />
                    ) : (
                      <Camera className='h-6 w-6 text-white' />
                    )}
                  </div>
                </div>
                <input
                  ref={fileInputRef}
                  type='file'
                  accept='image/*'
                  onChange={handleAvatarChange}
                  className='hidden'
                />
              </div>
            </div>
            <FormField
              control={form.control}
              name='firstName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Имя</FormLabel>
                  <FormControl>
                    <Input placeholder='Введите имя' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='secondName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Фамилия</FormLabel>
                  <FormControl>
                    <Input placeholder='Введите фамилию' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='phone'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Телефон</FormLabel>
                  <FormControl>
                    <Input placeholder='Введите телефон' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='tag'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Тег</FormLabel>
                  <FormControl>
                    <Input placeholder='Введите тег (например, @username)' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='birthDate'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Дата рождения</FormLabel>
                  <FormControl>
                    <Input type='date' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormItem>
              <FormLabel>Интересы</FormLabel>
              {isLoadingInterests ? (
                <div className='text-sm text-muted-foreground'>Загрузка интересов...</div>
              ) : (
                <div className='flex flex-wrap gap-2'>
                  {interestsData?.data?.data?.map((interest) => {
                    const isSelected = selectedInterests.includes(interest.id);
                    return (
                      <Badge
                        key={interest.id}
                        variant={isSelected ? "selected" : "outline"}
                        className={cn(
                          "cursor-pointer transition-colors",
                          isSelected
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "hover:bg-accent hover:text-accent-foreground"
                        )}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedInterests((prev) => prev.filter((id) => id !== interest.id));
                          } else {
                            setSelectedInterests((prev) => [...prev, interest.id]);
                          }
                        }}
                      >
                        {interest.name}
                      </Badge>
                    );
                  })}
                  {(!interestsData?.data?.data || interestsData.data.data.length === 0) && (
                    <div className='text-sm text-muted-foreground'>Интересы не найдены</div>
                  )}
                </div>
              )}
            </FormItem>
            <DialogFooter>
              <Button type='button' variant='outline' onClick={() => onOpenChange(false)}>
                Отмена
              </Button>
              <Button type='submit'>Сохранить</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

