import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import type { z } from "zod";

import { PATHS } from "@shared/constants";
import { toast } from "@shared/lib/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/card";

import { useAuth } from "../context/AuthContext";
import { EmailForm } from "./_components/EmailForm";
import { OAuthButtons } from "./_components/OAuthButtons";
import { usePostLoginMutation } from "./api/usePostLoginMutation";
import type { signInMailSchema } from "./lib/signInMailSchema";

export const SignInPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const redirectTo = searchParams.get("redirect") || location.state?.pathname || "/";
  const { setAuth } = useAuth();

  const { mutateAsync, isPending } = usePostLoginMutation({
    options: {
      onSuccess: (data) => {
        const res = data?.data as { token?: string; user?: { id: string; fullName: string; email: string; role: string } };
        const token = res?.token ?? (data?.data as any)?.token;
        const user = res?.user ?? (data?.data as any)?.user;
        if (token && user) {
          setAuth(token, {
            id: user.id,
            fullName: user.fullName ?? "",
            email: user.email ?? "",
            role: user.role ?? ""
          });
          navigate(redirectTo, { replace: true });
        } else {
          toast({
            className: "bg-red-800 text-white hover:bg-red-700",
            title: "Ошибка авторизации",
            description: "Токен не получен от сервера"
          });
        }
      },
      onError(error: any) {
        const errorMessage = error?.response?.data?.message || 
                           error?.response?.data?.error || 
                           error?.message ||
                           "Неверные данные для входа";
        toast({
          className: "bg-red-800 text-white hover:bg-red-700",
          title: "Ошибка авторизации",
          description: errorMessage
        });
        console.error("Login error:", error);
      }
    }
  });

  const onSubmit = async (values: z.infer<typeof signInMailSchema>) => {
    await mutateAsync({ params: values });
  };

  return (
    <Card className='relative z-10 w-full border-2 border-border/80 bg-card/95 shadow-xl backdrop-blur-sm dark:bg-card'>
      <CardHeader className='space-y-1'>
        <div className='mb-2 flex items-center justify-center'>
          <img src='/favicon.svg' alt='MyAfisha' className='h-12 w-12' />
        </div>
        <CardTitle className='text-center text-2xl'>Вход</CardTitle>
      </CardHeader>
      <CardContent>
        <EmailForm onSubmit={onSubmit} isPending={isPending} />
        <div className='mt-6'>
          <OAuthButtons />
        </div>
        <div className='mt-4 text-center text-sm'>
          У вас нет учетной записи?{" "}
          <Link to={PATHS.SIGNUP} className='underline'>
            Зарегистрироваться
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};
