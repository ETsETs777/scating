import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { PATHS } from "@shared/constants";
import { useGetProfileQuery } from "@modules/user/api/hooks/useGetProfileQuery";

/** Защищает маршруты рекламодателя — доступ только для роли Рекламодатель */
export const AdvertiserRoute = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const { data, isPending } = useGetProfileQuery({ options: { retry: false } });
  const role = data?.data?.role?.toLowerCase();

  if (isPending) {
    return (
      <div className='flex min-h-[200px] items-center justify-center'>
        <p className='text-muted-foreground'>{t("common.checkingAccess")}</p>
      </div>
    );
  }

  const isAdvertiser = role === "рекламодатель" || role === "advertiser";

  if (!isAdvertiser) {
    return <Navigate to='/' state={{ from: location }} replace />;
  }

  return <Outlet />;
};
