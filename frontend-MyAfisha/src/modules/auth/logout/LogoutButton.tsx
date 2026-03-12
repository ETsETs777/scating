import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useTranslation } from "react-i18next";

import { PATHS } from "@shared/constants";
import { Button } from "@shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@shared/ui/dialog";

import { useAuth } from "../context/AuthContext";
import { usePostLogoutMutation } from "./api/usePostLogout";

export const LogoutButton = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { mutate } = usePostLogoutMutation({
    options: {
      onSuccess: () => {
        logout();
        navigate(PATHS.SIGNIN);
      }
    }
  });

  const handleLogout = () => {
    mutate({});
    setIsDialogOpen(false);
  };

  return (
    <>
      <Button
        onClick={() => setIsDialogOpen(true)}
        variant='ghost'
        className='gap-2 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400'
      >
        <LogOut className='h-4 w-4' />
        {t("auth.logout")}
      </Button>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("auth.logoutConfirm")}</DialogTitle>
            <DialogDescription>
              {t("auth.logoutConfirmText")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant='outline' onClick={() => setIsDialogOpen(false)}>
              {t("common.cancel")}
            </Button>
            <Button variant='destructive' onClick={handleLogout}>
              {t("auth.logout")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
