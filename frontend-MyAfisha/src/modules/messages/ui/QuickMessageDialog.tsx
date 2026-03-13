import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@shared/ui/dialog";
import { Button } from "@shared/ui/button";
import { Textarea } from "@shared/ui/textarea";
import { useToast } from "@shared/lib/hooks/use-toast";
import { PATHS } from "@shared/constants";

import { useSendMessageMutation } from "../api/hooks/useSendMessageMutation";

interface QuickMessageDialogProps {
  open: boolean;
  onClose: () => void;
  receiverId: string;
  receiverName: string;
  /** Заголовок модалки (по умолчанию «Написать организатору») */
  title?: string;
  /** Текст успешной отправки (по умолчанию «Организатор получит ваше сообщение») */
  successDescription?: string;
}

export const QuickMessageDialog = ({
  open,
  onClose,
  receiverId,
  receiverName,
  title = "Написать организатору",
  successDescription = "Организатор получит ваше сообщение"
}: QuickMessageDialogProps) => {
  const [message, setMessage] = useState("");
  const { toast } = useToast();
  const navigate = useNavigate();

  const sendMutation = useSendMessageMutation({
    onSuccess: () => {
      toast({
        title: "Сообщение отправлено",
        description: successDescription
      });
      setMessage("");
      onClose();
      navigate(`${PATHS.MESSAGES}?userId=${receiverId}`);
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.error || error?.message || "Не удалось отправить сообщение";
      toast({
        variant: "destructive",
        title: "Ошибка",
        description: msg
      });
    }
  });

  const handleSend = () => {
    if (!message.trim()) return;
    sendMutation.mutate({
      params: { receiverId, content: message.trim() }
    });
  };

  const handleClose = () => {
    setMessage("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? undefined : handleClose())}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            {title}
          </DialogTitle>
          <DialogDescription>
            Напишите сообщение {receiverName}. После отправки вы перейдёте в раздел «Сообщения» для продолжения переписки.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Введите сообщение..."
            className="min-h-[100px] resize-none"
            maxLength={2000}
          />
          {message.length > 1900 && (
            <p className="text-xs text-muted-foreground">{message.length} / 2000</p>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground sm:mr-auto"
            onClick={() => {
              handleClose();
              navigate(`${PATHS.MESSAGES}?userId=${receiverId}`);
            }}
          >
            Открыть полный чат →
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleClose} disabled={sendMutation.isPending}>
              Отмена
            </Button>
            <Button
              onClick={handleSend}
              disabled={!message.trim() || sendMutation.isPending}
            >
              {sendMutation.isPending ? "Отправка..." : "Отправить"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
