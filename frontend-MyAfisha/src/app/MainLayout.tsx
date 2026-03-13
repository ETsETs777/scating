import { Link, Outlet, useSearchParams, useLocation } from "react-router-dom";
import { User, Ticket, Search, Shield, Megaphone, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState, useLayoutEffect } from "react";
import { useTranslation } from "react-i18next";

import { useAuth } from "@modules/auth/context/AuthContext";
import { PATHS } from "@shared/constants";
import { useGetConversationsQuery } from "@modules/messages/api/hooks/useGetConversationsQuery";
import { LanguageSwitcher } from "@shared/ui/language-switcher";
import { Button } from "@shared/ui/button";
import { Input } from "@shared/ui/input";
import { ThemeToggle } from "@shared/ui/theme-toggle";
import { LogoutButton } from "@modules/auth";
import { useGetProfileQuery } from "@modules/user/api/hooks/useGetProfileQuery";
import { getAvatarUrl } from "@modules/user/types";
import { getImageUrl } from "@shared/lib/imageUrl";
import { MobileMenu } from "./MobileMenu";
import { Footer } from "./Footer";

export const MainLayout = () => {
  const { t } = useTranslation();
  const { isAuth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isEventsPage = location.pathname === "/";
  const isAdminRoute = location.pathname.startsWith(PATHS.ADMIN);
  const { data: profileData } = useGetProfileQuery({
    options: {
      enabled: isAuth
    }
  });
  
  const userRole = profileData?.data?.role?.toLowerCase();
  const isAdmin = isAuth && (userRole === "admin" || userRole === "администратор");

  const { data: convData } = useGetConversationsQuery({
    options: { enabled: isAuth }
  });
  const totalUnread =
    (convData?.data ?? []).reduce((sum: number, c: { unreadCount?: number }) => sum + (c.unreadCount ?? 0), 0) || 0;

  useEffect(() => {
    const urlSearch = searchParams.get("search") || "";
    setSearchQuery(urlSearch);
  }, [searchParams]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  useEffect(() => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      if (isEventsPage) {
        const newParams = new URLSearchParams(searchParams);
        if (searchQuery) {
          newParams.set("search", searchQuery);
        } else {
          newParams.delete("search");
        }
        setSearchParams(newParams, { replace: true });
      }
    }, 500);
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, isEventsPage, searchParams, setSearchParams]);

  return (
    <div className='flex min-h-screen flex-col'>
      {!isAdminRoute && (
        <header className='sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
          <div className='container mx-auto flex h-14 sm:h-16 items-center justify-between gap-2 sm:gap-4 px-3 sm:px-4'>
            <div className='flex min-w-0 flex-shrink-0 items-center gap-2 sm:gap-4 lg:gap-6'>
              <Link to='/' className='flex items-center gap-2 transition hover:opacity-90 shrink-0'>
                <span className='text-xl sm:text-2xl font-bold text-primary'>myAfisha</span>
              </Link>
              {isAuth && (
                <nav className='hidden items-center gap-2 sm:flex'>
                  <Button asChild variant='ghost' className='gap-2'>
                    <Link to={PATHS.TICKETS}>
                      <Ticket className='h-4 w-4' />
                      {t("nav.myEvents")}
                    </Link>
                  </Button>
                  <Button asChild variant='ghost' className='gap-2 relative'>
                    <Link to={PATHS.MESSAGES} className='flex items-center gap-2'>
                      <MessageCircle className='h-4 w-4' />
                      {t("nav.messages")}
                      {totalUnread > 0 && (
                        <span className='absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-medium text-destructive-foreground'>
                          {totalUnread > 99 ? "99+" : totalUnread}
                        </span>
                      )}
                    </Link>
                  </Button>
                  {isAdmin && (
                    <Button asChild variant='ghost' className='gap-2'>
                      <Link to={PATHS.ADMIN}>
                        <Shield className='h-4 w-4' />
                        {t("nav.admin")}
                      </Link>
                    </Button>
                  )}
                  {userRole === "рекламодатель" && (
                    <Button asChild variant='ghost' className='gap-2'>
                      <Link to={PATHS.ADVERTISER}>
                        <Megaphone className='h-4 w-4' />
                        {t("nav.ads")}
                      </Link>
                    </Button>
                  )}
                </nav>
              )}
            </div>
            {isEventsPage && (
              <div className='relative hidden min-w-0 flex-1 max-w-md sm:block'>
                <Search className='absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
                <Input
                  type='text'
                  placeholder={t("nav.searchPlaceholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className='pl-9'
                />
              </div>
            )}
            <div className='flex flex-shrink-0 items-center gap-2 sm:gap-4'>
              {isAuth ? (
                <>
                  <div className='hidden items-center gap-4 sm:flex'>
                    <Button asChild variant='ghost' className='gap-2'>
                      <Link to={PATHS.PROFILE} className='flex items-center gap-2'>
                        {getAvatarUrl(profileData?.data) ? (
                          <img
                            src={getImageUrl(getAvatarUrl(profileData?.data)!)}
                            alt=''
                            className='h-8 w-8 rounded-full object-cover'
                          />
                        ) : (
                          <User className='h-4 w-4' />
                        )}
                        {t("nav.profile")}
                      </Link>
                    </Button>
                    <LanguageSwitcher />
                    <LogoutButton />
                    <ThemeToggle />
                  </div>
                  <MobileMenu />
                </>
              ) : (
                <>
                  <div className='hidden items-center gap-4 sm:flex'>
                    <LanguageSwitcher />
                    <Button asChild variant='outline'>
                      <Link to={PATHS.SIGNIN}>{t("nav.signIn")}</Link>
                    </Button>
                    <Button asChild>
                      <Link to={PATHS.SIGNUP}>{t("nav.signUp")}</Link>
                    </Button>
                    <ThemeToggle />
                  </div>
                  <MobileMenu />
                </>
              )}
            </div>
          </div>
        </header>
      )}
      <main className='flex-1'>
        <Outlet />
      </main>
      {!isAdminRoute && <Footer />}
    </div>
  );
};

