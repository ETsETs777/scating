import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, MapPin, Megaphone, Phone } from "lucide-react";
import { useTranslation } from "react-i18next";

import { useAuth } from "@modules/auth/context/AuthContext";
import { PATHS } from "@shared/constants";
import { VKIcon, TelegramIcon, YandexIcon } from "@shared/ui/social-icons";
import { Button } from "@shared/ui/button";
import { BecomeAdvertiserDialog } from "@shared/ui/BecomeAdvertiserDialog";
import { useGetProfileQuery } from "@modules/user/api/hooks/useGetProfileQuery";

export const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();
  const [becomeAdvertiserOpen, setBecomeAdvertiserOpen] = useState(false);
  const { isAuth } = useAuth();
  const { data: profileData } = useGetProfileQuery({ options: { enabled: isAuth } });
  const userRole = profileData?.data?.role?.toLowerCase();
  const isAdvertiser = userRole === "рекламодатель" || userRole === "advertiser";
  const showBecomeAdvertiser = isAuth && !isAdvertiser;

  return (
    <footer className='mt-auto border-t bg-muted/50'>
      <div className='container mx-auto px-3 sm:px-4 py-8 sm:py-12'>
        <div className='grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'>
          <div className='space-y-4'>
            <Link to='/' className='flex items-center gap-2'>
              <span className='text-2xl font-bold text-primary'>myAfisha</span>
            </Link>
            <p className='text-sm text-muted-foreground'>
              {t("footer.description")}
            </p>
            <div className='flex gap-4'>
              <a
                href='https://vk.com'
                target='_blank'
                rel='noopener noreferrer'
                className='rounded-full p-2 text-muted-foreground transition hover:bg-primary/10 hover:text-primary'
                aria-label={t("footer.ariaVk")}
              >
                <VKIcon />
              </a>
              <a
                href='https://t.me'
                target='_blank'
                rel='noopener noreferrer'
                className='rounded-full p-2 text-muted-foreground transition hover:bg-primary/10 hover:text-primary'
                aria-label={t("footer.ariaTelegram")}
              >
                <TelegramIcon />
              </a>
              <a
                href='https://yandex.ru'
                target='_blank'
                rel='noopener noreferrer'
                className='rounded-full p-2 text-muted-foreground transition hover:bg-primary/10 hover:text-primary'
                aria-label={t("footer.ariaYandex")}
              >
                <YandexIcon />
              </a>
            </div>
          </div>

          <div className='space-y-4'>
            <h3 className='text-sm font-semibold'>{t("footer.navigation")}</h3>
            <nav className='flex flex-col gap-2'>
              <Link
                to='/'
                className='text-sm text-muted-foreground transition hover:text-foreground'
              >
                {t("footer.events")}
              </Link>
              <Link
                to={PATHS.PROFILE}
                className='text-sm text-muted-foreground transition hover:text-foreground'
              >
                {t("footer.profile")}
              </Link>
              <Link
                to={PATHS.TICKETS}
                className='text-sm text-muted-foreground transition hover:text-foreground'
              >
                {t("footer.myTickets")}
              </Link>
              <Link
                to={PATHS.SIGNIN}
                className='text-sm text-muted-foreground transition hover:text-foreground'
              >
                {t("footer.signIn")}
              </Link>
            </nav>
          </div>

          <div className='space-y-4'>
            <h3 className='text-sm font-semibold'>{t("footer.info")}</h3>
            <nav className='flex flex-col gap-2'>
              <Link
                to={PATHS.ABOUT}
                className='text-sm text-muted-foreground transition hover:text-foreground'
              >
                {t("footer.about")}
              </Link>
              <Link
                to={PATHS.TERMS}
                className='text-sm text-muted-foreground transition hover:text-foreground'
              >
                {t("footer.terms")}
              </Link>
              <Link
                to={PATHS.PRIVACY}
                className='text-sm text-muted-foreground transition hover:text-foreground'
              >
                {t("footer.privacy")}
              </Link>
              <Link
                to={PATHS.CONTACTS}
                className='text-sm text-muted-foreground transition hover:text-foreground'
              >
                {t("footer.contacts")}
              </Link>
            </nav>
          </div>

          <div className='space-y-4'>
            <h3 className='text-sm font-semibold'>{t("footer.advertisers")}</h3>
            <p className='text-sm text-muted-foreground'>
              {t("footer.advertisersDesc")}
            </p>
            <div className='flex flex-col gap-2'>
              {showBecomeAdvertiser ? (
                <Button
                  variant='outline'
                  size='sm'
                  className='w-fit justify-start gap-2'
                  onClick={() => setBecomeAdvertiserOpen(true)}
                >
                  <Megaphone className='h-4 w-4' />
                  {t("footer.becomeAdvertiser")}
                </Button>
              ) : isAdvertiser ? (
                <Link
                  to={PATHS.ADVERTISER}
                  className='flex items-center gap-2 text-sm text-primary transition hover:underline'
                >
                  <Megaphone className='h-4 w-4 flex-shrink-0' />
                  {t("nav.ads")}
                </Link>
              ) : null}
              <a
                href='mailto:ads@myafisha.ru'
                className='flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground'
              >
                <Mail className='h-4 w-4 flex-shrink-0' />
                ads@myafisha.ru
              </a>
              <Link
                to={PATHS.CONTACTS}
                className='text-sm text-primary transition hover:underline'
              >
                {t("footer.contactAdmin")}
              </Link>
            </div>
          </div>

          <BecomeAdvertiserDialog open={becomeAdvertiserOpen} onOpenChange={setBecomeAdvertiserOpen} />

          <div className='space-y-4'>
            <h3 className='text-sm font-semibold'>{t("footer.contacts")}</h3>
            <div className='flex flex-col gap-3 text-sm text-muted-foreground'>
              <div className='flex items-center gap-2'>
                <MapPin className='h-4 w-4' />
                <span>{t("footer.location")}</span>
              </div>
              <div className='flex items-center gap-2'>
                <Phone className='h-4 w-4' />
                <a href='tel:+79001234567' className='transition hover:text-foreground'>
                  +7 (900) 123-45-67
                </a>
              </div>
              <div className='flex items-center gap-2'>
                <Mail className='h-4 w-4' />
                <a href='mailto:info@myafisha.ru' className='transition hover:text-foreground'>
                  info@myafisha.ru
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className='mt-8 border-t pt-8'>
          <div className='flex flex-col items-center justify-between gap-4 md:flex-row'>
            <p className='text-sm text-muted-foreground'>
              {t("footer.copyright", { year: currentYear })}
            </p>
            <p className='text-sm text-muted-foreground'>
              {t("footer.madeWith")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

