import { useEffect, useState } from "react";

import { Button } from "@shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@shared/ui/dialog";
import { sessionExpiredStore } from "@shared/lib/sessionExpiredStore";
import { PATHS } from "@shared/constants";

export const SessionExpiredModal = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const unsub = sessionExpiredStore.subscribe(() => {
      setOpen(sessionExpiredStore.getIsExpired());
    });
    return unsub;
  }, []);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      sessionExpiredStore.reset();
    }
    setOpen(next);
  };

  const handleSignIn = () => {
    sessionExpiredStore.reset();
    setOpen(false);
    window.location.href = PATHS.SIGNIN;
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md" onPointerDownOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Сессия истекла</DialogTitle>
          <DialogDescription>
            Ваша сессия завершилась. Войдите снова, чтобы продолжить работу.
          </DialogDescription>
        </DialogHeader>
        <Button onClick={handleSignIn} className="w-full sm:w-auto">
          Войти
        </Button>
      </DialogContent>
    </Dialog>
  );
};
