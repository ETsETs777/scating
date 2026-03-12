import { useState, useRef, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MessageCircle, Send, User as UserIcon } from "lucide-react";

import { useAuth } from "@modules/auth/context/AuthContext";
import { PATHS } from "@shared/constants";
import { Button } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { getImageUrl } from "@shared/lib/imageUrl";
import { Breadcrumbs } from "@shared/ui/Breadcrumbs";
import { cn } from "@shared/lib/utils";

import { useGetConversationsQuery } from "../api/hooks/useGetConversationsQuery";
import { MessagesSkeleton } from "./MessagesSkeleton";
import { useGetMessagesQuery } from "../api/hooks/useGetMessagesQuery";
import { useSendMessageMutation } from "../api/hooks/useSendMessageMutation";
import { useGetUserByIdQuery } from "@modules/user/api/hooks/useGetUserByIdQuery";
import type { Conversation } from "../api/requests/getConversations";
import type { Message } from "../api/requests/getMessages";

const formatTime = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
};

export const MessagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const userIdParam = searchParams.get("userId");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(userIdParam);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { isAuth } = useAuth();

  const { data: convData, isLoading: convLoading, refetch: refetchConversations } = useGetConversationsQuery({
    options: { enabled: isAuth }
  });
  const conversations = (convData?.data ?? []) as Conversation[];

  const { data: messagesData, isLoading: messagesLoading, refetch: refetchMessages } = useGetMessagesQuery({
    params: { userId: selectedUserId || "" },
    options: {
      enabled: !!selectedUserId && isAuth,
      refetchInterval: selectedUserId ? 5000 : false
    }
  });
  const messages = (messagesData?.data ?? []) as Message[];

  const sendMutation = useSendMessageMutation({
    onSuccess: () => {
      setInputText("");
      refetchMessages();
      refetchConversations();
    },
    onError: () => {
      // Toast показывается в axios interceptor
    }
  });

  useEffect(() => {
    if (userIdParam) setSelectedUserId(userIdParam);
  }, [userIdParam]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectedConv = conversations.find((c) => c.userId === selectedUserId);
  const { data: selectedUserData } = useGetUserByIdQuery({
    params: { id: selectedUserId || "" },
    options: { enabled: !!selectedUserId && !selectedConv }
  });
  const selectedUser = selectedUserData?.data as { fullName?: string; image?: string } | undefined;
  const selectedUserName = selectedConv?.fullName ?? selectedUser?.fullName ?? "Пользователь";

  const displayConversations: Conversation[] =
    selectedUserId && !selectedConv
      ? [
          {
            userId: selectedUserId,
            fullName: selectedUser?.fullName ?? "Пользователь",
            avatarURL: selectedUser?.image,
            lastMessage: undefined,
            lastAt: new Date().toISOString(),
            unreadCount: 0
          },
          ...conversations
        ]
      : conversations;

  const handleSend = () => {
    if (!selectedUserId || !inputText.trim()) return;
    sendMutation.mutate({
      params: { receiverId: selectedUserId, content: inputText.trim() }
    });
  };

  if (!isAuth) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-12">
            <MessageCircle className="h-12 w-12 text-muted-foreground" />
            <p className="text-muted-foreground">Войдите, чтобы видеть сообщения</p>
            <Button asChild>
              <Link to={PATHS.SIGNIN}>Войти</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (convLoading) {
    return <MessagesSkeleton />;
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <Breadcrumbs items={[{ label: "Афиша", href: "/" }, { label: "Сообщения" }]} className="mb-4" />
      <p className="mb-2 text-sm font-medium uppercase tracking-wider text-primary">Сообщения</p>
      <h1 className="mb-6 text-2xl font-bold">Переписка</h1>

      <div className="flex gap-4 rounded-xl border bg-card">
        <div className="w-72 flex-shrink-0 border-r p-2">
          {displayConversations.length === 0 ? (
            <p className="p-4 text-sm text-muted-foreground">Нет диалогов. Напишите организатору события.</p>
          ) : (
            <div className="space-y-1">
              {displayConversations.map((c) => (
                <button
                  key={c.userId}
                  type="button"
                  onClick={() => {
                    setSelectedUserId(c.userId);
                    setSearchParams({ userId: c.userId });
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg p-3 text-left transition",
                    selectedUserId === c.userId ? "bg-primary/10" : "hover:bg-muted/50"
                  )}
                >
                  {c.avatarURL ? (
                    <img
                      src={getImageUrl(c.avatarURL)}
                      alt=""
                      className="h-10 w-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                      <UserIcon className="h-5 w-5 text-primary" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{c.fullName}</p>
                    <p className="truncate text-xs text-muted-foreground">{c.lastMessage || "Нет сообщений"}</p>
                  </div>
                  {c.unreadCount > 0 && (
                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                      {c.unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col min-h-[400px]">
          {selectedUserId ? (
            <>
              <div className="border-b p-3">
                <p className="font-medium">{selectedUserName}</p>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messagesLoading ? (
                  <div className="flex flex-col gap-3">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`max-w-[80%] rounded-lg h-12 animate-pulse bg-muted ${i % 2 === 0 ? "ml-auto" : ""}`}
                      />
                    ))}
                  </div>
                ) : (
                  <>
                    {messages.map((m) => (
                      <div
                        key={m.id}
                        className={cn(
                          "max-w-[80%] rounded-lg px-3 py-2",
                          m.isMine ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"
                        )}
                      >
                        <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                        <p className={cn("mt-1 text-xs", m.isMine ? "text-primary-foreground/80" : "text-muted-foreground")}>
                          {formatTime(m.createdAt)}
                        </p>
                      </div>
                    ))}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="flex gap-2 border-t p-3">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                  placeholder="Введите сообщение..."
                  className="flex-1 rounded-lg border bg-background px-3 py-2 text-sm"
                />
                <Button
                  onClick={handleSend}
                  disabled={!inputText.trim() || sendMutation.isPending}
                  size="icon"
                  aria-label="Отправить сообщение"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-muted-foreground">
              <p>Выберите диалог или напишите организатору события</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
