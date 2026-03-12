import { useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

import { PATHS } from "@shared/constants";
import { toast } from "@shared/lib/hooks/use-toast";
import { Card, CardContent } from "@shared/ui/card";

import { useAuth } from "../context/AuthContext";

export const OAuthCallbackPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuth, refresh } = useAuth();

  const token = searchParams.get("token");
  const provider = searchParams.get("provider") as "yandex" | "vk" | null;
  const error = searchParams.get("error");

  useEffect(() => {
    if (error) {
      toast({
        className: "bg-red-800 text-white hover:bg-red-700",
        title: "Ошибка авторизации",
        description: "Не удалось авторизоваться через социальную сеть"
      });
      navigate(PATHS.SIGNIN);
      return;
    }

    if (token) {
      // Токен в URL (обратная совместимость)
      setAuth(token, { id: "pending", fullName: "", email: "", role: "user" });
      toast({
        title: "Успешная авторизация",
        description: `Вы успешно вошли через ${provider === "yandex" ? "Яндекс" : provider === "vk" ? "ВКонтакте" : "социальную сеть"}`
      });
      navigate("/");
      return;
    }

    if (provider === "yandex") {
      // Новый flow: cookie установлен, вызываем refresh
      refresh().then((ok) => {
        if (ok) {
          toast({
            title: "Успешная авторизация",
            description: "Вы успешно вошли через Яндекс"
          });
          navigate("/");
        } else {
          toast({
            className: "bg-red-800 text-white hover:bg-red-700",
            title: "Ошибка",
            description: "Не удалось завершить авторизацию"
          });
          navigate(PATHS.SIGNIN);
        }
      });
      return;
    }

    toast({
      className: "bg-red-800 text-white hover:bg-red-700",
      title: "Ошибка",
      description: "Отсутствует токен авторизации"
    });
    navigate(PATHS.SIGNIN);
  }, [token, provider, error, navigate, setAuth, refresh]);

  return (
    <div className='flex min-h-svh items-center justify-center'>
      <Card className='w-full max-w-sm'>
        <CardContent className='pt-6'>
          <div className='flex flex-col items-center justify-center space-y-4'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent' />
            <p className='text-sm text-muted-foreground'>Завершение авторизации...</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

