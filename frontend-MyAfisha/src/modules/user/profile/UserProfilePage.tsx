import { Link, useParams } from "react-router-dom";
import { MessageCircle, User as UserIcon } from "lucide-react";

import { useAuth } from "@modules/auth/context/AuthContext";
import { PATHS } from "@shared/constants";
import { Button } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { getImageUrl } from "@shared/lib/imageUrl";

import { useGetUserByIdQuery } from "../api/hooks/useGetUserByIdQuery";

export const UserProfilePage = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuth } = useAuth();

  const { data, isPending, error } = useGetUserByIdQuery({
    params: { id: id || "" },
    options: { enabled: !!id }
  });

  const user = data?.data;

  if (isPending) {
    return (
      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <p className="text-muted-foreground">Загрузка...</p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <p className="text-muted-foreground">Пользователь не найден</p>
        <Link to="/" className="mt-4 inline-block text-primary hover:underline">
          На главную
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <Card className="max-w-md mx-auto">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center gap-4">
            {user.image ? (
              <img
                src={getImageUrl(user.image)}
                alt=""
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                <UserIcon className="h-10 w-10 text-primary" />
              </div>
            )}
            <div className="text-center">
              <h1 className="text-xl font-bold">{user.fullName}</h1>
              <p className="text-sm text-muted-foreground">{user.role}</p>
            </div>
            {isAuth && (
              <Button
                asChild
                className="mt-2 gap-2"
              >
                <Link to={`${PATHS.MESSAGES}?userId=${user.uid}`}>
                  <MessageCircle className="h-4 w-4" />
                  Написать
                </Link>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
