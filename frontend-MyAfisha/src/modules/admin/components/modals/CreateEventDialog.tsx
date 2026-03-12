import { zodResolver } from "@hookform/resolvers/zod";
import { useGetCategoriesQuery } from "@modules/categories/api/hooks/useGetCategoriesQuery";
import { useCreateEventMutation } from "@modules/events/api/hooks/useCreateEventMutation";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useToast } from "@shared/lib/hooks/use-toast";
import { cn } from "@shared/lib/utils";
import { Badge } from "@shared/ui/badge";
import { Button } from "@shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@shared/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@shared/ui/form";
import { Input } from "@shared/ui/input";
import { Textarea } from "@shared/ui/textarea";
import { YandexMapPicker } from "@shared/ui/yandex-map-picker";

import { useGetUsersQuery } from "../../api/hooks/useGetUsersQuery";

const createEventSchema = z
  .object({
    title: z.string().min(1, "Название обязательно").max(200, "Максимум 200 символов"),
    shortDescription: z.string().max(500, "Максимум 500 символов").optional(),
    fullDescription: z
      .string()
      .min(1, "Полное описание обязательно")
      .max(5000, "Максимум 5000 символов"),
    startDate: z.string().min(1, "Дата начала обязательна"),
    startTime: z.string().min(1, "Время начала обязательно"),
    endDate: z.string().min(1, "Дата окончания обязательна"),
    endTime: z.string().min(1, "Время окончания обязательно"),
    imageFile: z.instanceof(File, { message: "Изображение обязательно" }).optional(),
    imageUrl: z
      .union([
        z.literal(""),
        z.string().max(1000, "Максимум 1000 символов").url("Введите корректную ссылку")
      ])
      .optional(),
    paymentInfo: z.string().max(1000, "Максимум 1000 символов").optional(),
    maxParticipants: z.coerce
      .number()
      .int()
      .positive("Должно быть положительным числом")
      .optional(),
    address: z.string().max(500, "Максимум 500 символов").optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    yandexMapLink: z.string().max(1000, "Максимум 1000 символов").optional()
  })
  .refine(
    (data) => {
      if (data.startDate && data.startTime && data.endDate && data.endTime) {
        const start = new Date(`${data.startDate}T${data.startTime}`);
        const end = new Date(`${data.endDate}T${data.endTime}`);
        return end > start;
      }
      return true;
    },
    {
      message: "Дата и время окончания должны быть позже даты и времени начала",
      path: ["endDate"]
    }
  )
  .refine(
    (data) => {
      if (data.startDate && data.startTime) {
        const start = new Date(`${data.startDate}T${data.startTime}`);
        return start > new Date();
      }
      return true;
    },
    {
      message: "Дата и время начала должны быть в будущем",
      path: ["startDate"]
    }
  )
  .refine(
    (data) => data.imageFile instanceof File || (data.imageUrl && data.imageUrl.trim().length > 0),
    {
      message: "Загрузите изображение или укажите ссылку",
      path: ["imageFile"]
    }
  )
  .refine(
    (data) =>
      !(
        data.imageFile instanceof File &&
        data.imageUrl &&
        data.imageUrl.trim().length > 0
      ),
    {
      message: "Укажите либо файл, либо ссылку (не оба)",
      path: ["imageUrl"]
    }
  );

type CreateEventFormValues = z.infer<typeof createEventSchema>;

interface CreateEventDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const CreateEventDialog = ({ open, onOpenChange, onSuccess }: CreateEventDialogProps) => {
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);

  const { data: categoriesData, isLoading: isLoadingCategories } = useGetCategoriesQuery({
    options: { enabled: open }
  });
  const { data: usersData, isLoading: isLoadingUsers } = useGetUsersQuery({
    params: {
      limit: 1000,
      status: "Активен"
    },
    options: {
      enabled: open
    }
  });
  const createEventMutation = useCreateEventMutation({
    options: {
      onSuccess: () => {
        toast({
          title: "Событие создано",
          description: "Событие успешно добавлено в систему"
        });
        form.reset();
        setImagePreview(null);
        setSelectedCategories([]);
        setSelectedParticipants([]);
        onOpenChange(false);
        onSuccess?.();
      },
      onError: (error: any) => {
        const errorMessage = error?.response?.data?.message || "Не удалось создать событие";
        toast({
          className: "bg-red-800 text-white hover:bg-red-700",
          title: "Ошибка",
          description: errorMessage
        });
      }
    }
  });

  const form = useForm<CreateEventFormValues>({
    resolver: zodResolver(createEventSchema),
    defaultValues: {
      title: "",
      shortDescription: "",
      fullDescription: "",
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
      paymentInfo: "",
      maxParticipants: undefined,
      imageUrl: "",
      address: "",
      latitude: undefined,
      longitude: undefined,
      yandexMapLink: ""
    }
  });
  const imageFile = form.watch("imageFile");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: "Ошибка",
        description: "Выберите файл изображения"
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: "Ошибка",
        description: "Размер файла не должен превышать 10 МБ"
      });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    form.setValue("imageFile", file);
    form.setValue("imageUrl", "");
  };

  const handleLocationSelect = (coordinates: { lat: number; lon: number }, address?: string) => {
    form.setValue("latitude", coordinates.lat);
    form.setValue("longitude", coordinates.lon);
    form.setValue("address", address || "");
  };

  const onSubmit = async (values: CreateEventFormValues) => {
    console.log("onSubmit вызван", values);
    console.log("imageFile:", values.imageFile);
    console.log("imageUrl:", values.imageUrl);
    
    try {
      const imageURL = values.imageUrl?.trim() || undefined;
      const fileToUpload = values.imageFile;

      if (!imageURL && !fileToUpload) {
        toast({
          className: "bg-red-800 text-white hover:bg-red-700",
          title: "Ошибка",
          description: "Загрузите изображение или укажите ссылку"
        });
        return;
      }

      const parseLocalDateTime = (date: string, time: string) => new Date(`${date}T${time}`);
      const toIsoPreserveLocal = (dt: Date) =>
        new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString();

      const startDateTime = parseLocalDateTime(values.startDate, values.startTime);
      const endDateTime = parseLocalDateTime(values.endDate, values.endTime);

      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        toast({
          className: "bg-red-800 text-white hover:bg-red-700",
          title: "Ошибка",
          description: "Неверный формат даты или времени"
        });
        return;
      }

      if (startDateTime <= new Date()) {
        toast({
          className: "bg-red-800 text-white hover:bg-red-700",
          title: "Ошибка",
          description: "Дата и время начала должны быть в будущем"
        });
        return;
      }

      if (endDateTime <= startDateTime) {
        toast({
          className: "bg-red-800 text-white hover:bg-red-700",
          title: "Ошибка",
          description: "Дата окончания должна быть позже даты начала"
        });
        return;
      }

      const startDateISO = toIsoPreserveLocal(startDateTime);
      const endDateISO = toIsoPreserveLocal(endDateTime);

      await createEventMutation.mutateAsync({
        params: {
          title: values.title,
          shortDescription: values.shortDescription || undefined,
          fullDescription: values.fullDescription,
          startDate: startDateISO,
          endDate: endDateISO,
          imageURL,
          imageFile: fileToUpload,
          paymentInfo: values.paymentInfo || undefined,
          maxParticipants: values.maxParticipants,
          categoryIDs: selectedCategories.length > 0 ? selectedCategories : undefined,
          participantIDs: selectedParticipants.length > 0 ? selectedParticipants : undefined,
          address: values.address || undefined,
          latitude: values.latitude,
          longitude: values.longitude,
          yandexMapLink: values.yandexMapLink || undefined
        }
      });
    } catch (error: any) {
      console.error("Error creating event:", error);
      const errorMessage =
        error?.response?.data?.error ||
        error?.response?.data?.message ||
        error?.message ||
        "Не удалось создать событие";
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: "Ошибка",
        description: errorMessage
      });
    }
  };

  const isLoading = createEventMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-3xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Создание события</DialogTitle>
          <DialogDescription>
            Заполните форму для создания нового события. Поля, отмеченные *, обязательны для
            заполнения.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form 
            onSubmit={form.handleSubmit(
              onSubmit,
              (errors) => {
                console.log("Ошибки валидации формы:", errors);
                toast({
                  className: "bg-red-800 text-white hover:bg-red-700",
                  title: "Ошибка валидации",
                  description: "Проверьте заполнение всех обязательных полей"
                });
              }
            )} 
            className='space-y-4'
          >
            <FormField
              control={form.control}
              name='title'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Название события *</FormLabel>
                  <FormControl>
                    <Input placeholder='Введите название события' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='shortDescription'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Краткое описание</FormLabel>
                  <FormControl>
                    <Input placeholder='Краткое описание для карточки события' {...field} />
                  </FormControl>
                  <FormDescription>Будет отображаться в карточке события</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='fullDescription'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Полное описание *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Подробное описание события'
                      rows={4}
                      className='resize-none'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className='space-y-4'>
              <div className='grid grid-cols-2 gap-4'>
                <FormField
                  control={form.control}
                  name='startDate'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Дата начала *</FormLabel>
                      <FormControl>
                        <Input type='date' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='startTime'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Время начала *</FormLabel>
                      <FormControl>
                        <Input
                          type='time'
                          lang='ru'
                          inputMode='numeric'
                          pattern='[0-9]{2}:[0-9]{2}'
                          step={60}
                          placeholder='ЧЧ:ММ'
                          className='[&::-webkit-datetime-edit-ampm-field]:hidden'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <FormField
                  control={form.control}
                  name='endDate'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Дата окончания *</FormLabel>
                      <FormControl>
                        <Input type='date' {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name='endTime'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Время окончания *</FormLabel>
                      <FormControl>
                        <Input
                          type='time'
                          lang='ru'
                          inputMode='numeric'
                          pattern='[0-9]{2}:[0-9]{2}'
                          step={60}
                          placeholder='ЧЧ:ММ'
                          className='[&::-webkit-datetime-edit-ampm-field]:hidden'
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name='imageFile'
              render={({ field: { onChange, ...field } }) => (
                <FormItem>
                  <FormLabel>Изображение *</FormLabel>
                  <FormControl>
                    <div className='space-y-2'>
                      <Input
                        type='file'
                        accept='image/*'
                        onChange={(e) => {
                          handleImageChange(e);
                          onChange(e.target.files?.[0]);
                        }}
                        {...field}
                      />
                      {imagePreview && (
                        <div className='relative w-full h-48 rounded-md overflow-hidden border'>
                          <img
                            src={imagePreview}
                            alt='Предпросмотр'
                            className='w-full h-full object-cover'
                          />
                        </div>
                      )}
                      {(imagePreview || imageFile) && (
                        <Button
                          type='button'
                          variant='outline'
                          size='sm'
                          onClick={() => {
                            form.setValue("imageFile", undefined);
                            setImagePreview(null);
                          }}
                        >
                          Очистить выбранный файл
                        </Button>
                      )}
                    </div>
                  </FormControl>
                  <FormDescription>Максимальный размер файла: 10 МБ</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {!imageFile && (
              <FormField
                control={form.control}
                name='imageUrl'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ссылка на изображение (альтернатива загрузке)</FormLabel>
                    <FormControl>
                      <Input placeholder='https://example.com/image.jpg' {...field} />
                    </FormControl>
                    <FormDescription>Можно указать ссылку вместо загрузки файла</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name='paymentInfo'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Информация об оплате</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Реквизиты, сумма, способ оплаты...'
                      rows={3}
                      className='resize-none'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name='maxParticipants'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Максимальное количество участников</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Не указано'
                      min={1}
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(e.target.value ? Number(e.target.value) : undefined)
                      }
                    />
                  </FormControl>
                  <FormDescription>Оставьте пустым, если лимит не установлен</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormItem>
              <FormLabel>Участники</FormLabel>
              {isLoadingUsers ? (
                <div className='text-sm text-muted-foreground'>Загрузка пользователей...</div>
              ) : (
                <div className='space-y-2'>
                  <div className='max-h-48 overflow-y-auto border rounded-md p-2 space-y-1'>
                    {usersData?.data?.data?.map((user) => {
                      const isSelected = selectedParticipants.includes(user.id);
                      return (
                        <div
                          key={user.id}
                          className={cn(
                            "flex items-center gap-2 p-2 rounded-md cursor-pointer transition-colors",
                            isSelected ? "bg-primary/10 border border-primary" : "hover:bg-accent"
                          )}
                          onClick={() => {
                            if (isSelected) {
                              setSelectedParticipants((prev) =>
                                prev.filter((id) => id !== user.id)
                              );
                            } else {
                              setSelectedParticipants((prev) => [...prev, user.id]);
                            }
                          }}
                        >
                          <input
                            type='checkbox'
                            checked={isSelected}
                            onChange={() => {}}
                            className='cursor-pointer'
                          />
                          <span className='text-sm'>{user.fullName}</span>
                          <span className='text-xs text-muted-foreground ml-auto'>
                            {user.email}
                          </span>
                        </div>
                      );
                    })}
                    {(!usersData?.data?.data || usersData.data.data.length === 0) && (
                      <div className='text-sm text-muted-foreground p-2'>
                        Пользователи не найдены
                      </div>
                    )}
                  </div>
                  {selectedParticipants.length > 0 && (
                    <div className='text-sm text-muted-foreground'>
                      Выбрано участников: {selectedParticipants.length}
                    </div>
                  )}
                </div>
              )}
              <FormDescription>
                Выберите пользователей, которые будут участниками события. Им будет отправлено
                уведомление.
              </FormDescription>
            </FormItem>

            <FormItem>
              <FormLabel>Категории</FormLabel>
              {isLoadingCategories ? (
                <div className='text-sm text-muted-foreground'>Загрузка категорий...</div>
              ) : (
                <div className='flex flex-wrap gap-2'>
                  {categoriesData?.data?.data?.map((category) => {
                    const isSelected = selectedCategories.includes(category.id);
                    return (
                      <Badge
                        key={category.id}
                        variant={isSelected ? "selected" : "outline"}
                        className={cn(
                          "cursor-pointer transition-colors",
                          isSelected
                            ? "bg-primary text-primary-foreground hover:bg-primary/90"
                            : "hover:bg-accent hover:text-accent-foreground"
                        )}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedCategories((prev) =>
                              prev.filter((id) => id !== category.id)
                            );
                          } else {
                            setSelectedCategories((prev) => [...prev, category.id]);
                          }
                        }}
                      >
                        {category.name}
                      </Badge>
                    );
                  })}
                  {(!categoriesData?.data?.data || categoriesData.data.data.length === 0) && (
                    <div className='text-sm text-muted-foreground'>Категории не найдены</div>
                  )}
                </div>
              )}
              <FormDescription>Выберите категории для события</FormDescription>
            </FormItem>

            <FormField
              control={form.control}
              name='address'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Место проведения</FormLabel>
                  <FormControl>
                    <div className='space-y-2'>
                      <YandexMapPicker
                        onLocationSelect={handleLocationSelect}
                        initialCoordinates={
                          form.watch("latitude") && form.watch("longitude")
                            ? { lat: form.watch("latitude")!, lon: form.watch("longitude")! }
                            : undefined
                        }
                      />
                      <Input
                        placeholder='Адрес будет заполнен автоматически при выборе на карте'
                        {...field}
                        readOnly
                      />
                    </div>
                  </FormControl>
                  <FormDescription>
                    Кликните на карте, чтобы выбрать место проведения
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => {
                  form.reset();
                  setImagePreview(null);
                  setSelectedCategories([]);
                  setSelectedParticipants([]);
                  onOpenChange(false);
                }}
                disabled={isLoading}
              >
                Отмена
              </Button>
              <Button type='submit' disabled={isLoading}>
                {isLoading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
                Создать событие
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
