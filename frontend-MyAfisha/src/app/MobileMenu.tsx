import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams, useLocation } from "react-router-dom";
import { Menu, X, User, Ticket, Search, Shield, Megaphone, MessageCircle } from "lucide-react";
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
import { cn } from "@shared/lib/utils";

export const MobileMenu = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const { isAuth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isEventsPage = location.pathname === "/";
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

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  return (
    <>
      <Button onClick={toggleMenu} variant='ghost' size='icon' className='sm:hidden'>
        {isOpen ? <X className='h-5 w-5' /> : <Menu className='h-5 w-5' />}
      </Button>
      {isOpen && (
        <>
          <div
            className='fixed inset-0 z-40 bg-black/50 sm:hidden animate-in fade-in duration-200'
            onClick={closeMenu}
            aria-hidden='true'
          />
          <div
            className={cn(
              "fixed right-0 top-0 z-50 h-full w-[min(280px,85vw)] max-w-[280px] border-l border-border p-4 shadow-2xl transition-transform duration-300 ease-out sm:hidden animate-in slide-in-from-right",
              "bg-card dark:bg-zinc-950",
              isOpen ? "translate-x-0" : "translate-x-full"
            )}
          >
            <div className='flex flex-col gap-4'>
              {isEventsPage && (
                <div className='relative'>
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
              {isAuth ? (
                <>
                  <Button asChild variant='ghost' className='w-full justify-start gap-2' onClick={closeMenu}>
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
                  <Button asChild variant='ghost' className='w-full justify-start gap-2' onClick={closeMenu}>
                    <Link to={PATHS.TICKETS}>
                      <Ticket className='h-4 w-4' />
                      {t("nav.myEvents")}
                    </Link>
                  </Button>
                  <Button asChild variant='ghost' className='w-full justify-start gap-2 relative' onClick={closeMenu}>
                    <Link to={PATHS.MESSAGES} className='flex items-center gap-2'>
                      <MessageCircle className='h-4 w-4' />
                      {t("nav.messages")}
                      {totalUnread > 0 && (
                        <span className='rounded-full bg-destructive px-1.5 py-0.5 text-xs font-medium text-destructive-foreground'>
                          {totalUnread > 99 ? "99+" : totalUnread}
                        </span>
                      )}
                    </Link>
                  </Button>
                  {isAdmin && (
                    <Button asChild variant='ghost' className='w-full justify-start gap-2' onClick={closeMenu}>
                      <Link to={PATHS.ADMIN}>
                        <Shield className='h-4 w-4' />
                        {t("nav.admin")}
                      </Link>
                    </Button>
                  )}
                  {userRole === "рекламодатель" && (
                    <Button asChild variant='ghost' className='w-full justify-start gap-2' onClick={closeMenu}>
                      <Link to={PATHS.ADVERTISER}>
                        <Megaphone className='h-4 w-4' />
                        {t("nav.ads")}
                      </Link>
                    </Button>
                  )}
                  <div className='border-t pt-4'>
                    <div className='flex items-center justify-between'>
                      <span className='text-sm text-muted-foreground'>{t("nav.theme")}</span>
                      <ThemeToggle />
                    </div>
                    <div className='mt-2 flex items-center justify-between'>
                      <span className='text-sm text-muted-foreground'>{t("nav.language")}</span>
                      <LanguageSwitcher />
                    </div>
                  </div>
                  <div onClick={closeMenu}>
                    <LogoutButton />
                  </div>
                </>
              ) : (
                <>
                  <Button asChild variant='outline' className='w-full' onClick={closeMenu}>
                    <Link to={PATHS.SIGNIN}>{t("nav.signIn")}</Link>
                  </Button>
                  <Button asChild className='w-full' onClick={closeMenu}>
                    <Link to={PATHS.SIGNUP}>{t("nav.signUp")}</Link>
                  </Button>
                  <div className='border-t pt-4'>
                    <div className='flex items-center justify-between'>
                      <span className='text-sm text-muted-foreground'>{t("nav.theme")}</span>
                      <ThemeToggle />
                    </div>
                    <div className='mt-2 flex items-center justify-between'>
                      <span className='text-sm text-muted-foreground'>{t("nav.language")}</span>
                      <LanguageSwitcher />
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
};

