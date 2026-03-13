import { useState, useRef, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MessageCircle, Send, User as UserIcon, Check, CheckCheck, ArrowLeft } from "lucide-react";

import { useAuth } from "@modules/auth/context/AuthContext";
import { PATHS } from "@shared/constants";
import { Button } from "@shared/ui/button";
import { Card, CardContent } from "@shared/ui/card";
import { Textarea } from "@shared/ui/textarea";
import { getImageUrl } from "@shared/lib/imageUrl";
import { Breadcrumbs } from "@shared/ui/Breadcrumbs";
import { useToast } from "@shared/lib/hooks/use-toast";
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

const formatRelativeTime = (dateStr: string) => {
  const d = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffMins < 1) return "только что";
  if (diffMins < 60) return `${diffMins} мин`;
  if (diffHours < 24 && d.toDateString() === now.toDateString()) return `${diffHours} ч`;
  if (diffDays === 1) return "вчера";
  if (diffDays < 7) return `${diffDays} дн`;
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
};

export const MessagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const userIdParam = searchParams.get("userId");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(userIdParam);
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toastShownRef = useRef(false);
  const { toast } = useToast();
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
    if (selectedUserId) {
      inputRef.current?.focus();
    }
  }, [selectedUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const selectedConv = conversations.find((c) => c.userId === selectedUserId);
  const { data: selectedUserData, isError: selectedUserError } = useGetUserByIdQuery({
    params: { id: selectedUserId || "" },
    options: {
      enabled: !!selectedUserId && !selectedConv,
      retry: false
    }
  });
  const selectedUser = selectedUserData?.data as { fullName?: string; image?: string } | undefined;

  useEffect(() => {
    if (selectedUserId && selectedUserError && !selectedConv && !toastShownRef.current) {
      toastShownRef.current = true;
      toast({
        title: "Пользователь не найден",
        description: "Не удалось загрузить данные пользователя",
        variant: "destructive"
      });
    }
    if (!selectedUserError) toastShownRef.current = false;
  }, [selectedUserId, selectedUserError, selectedConv, toast]);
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
      <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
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
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <Breadcrumbs items={[{ label: "Афиша", href: "/" }, { label: "Сообщения" }]} className="mb-4" />
      <h1 className="mb-4 sm:mb-6 text-xl sm:text-2xl font-bold">Сообщения</h1>

      <div className="flex flex-col md:flex-row gap-0 md:gap-4 rounded-xl border bg-card min-h-[400px]">
        <div
          className={cn(
            "w-full md:w-72 flex-shrink-0 border-b md:border-b-0 md:border-r p-3",
            selectedUserId && "hidden md:block"
          )}
        >
          {displayConversations.length === 0 ? (
            <div className="space-y-3 p-4">
              <p className="text-sm text-muted-foreground">Нет диалогов.</p>
              <p className="text-sm text-muted-foreground">Напишите организатору со страницы события — нажмите «Написать» в блоке «Организатор».</p>
              <Button variant="outline" size="sm" asChild className="w-full">
                <Link to="/">Перейти к афише</Link>
              </Button>
            </div>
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
                    "flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors",
                    selectedUserId === c.userId ? "bg-primary/10 text-primary" : "hover:bg-muted/50"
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
                    <p className="truncate text-xs text-muted-foreground">
                      {c.lastMessage ? (
                        <>
                          {c.lastMessage}
                          {c.lastAt && <span className="ml-1">· {formatRelativeTime(c.lastAt)}</span>}
                        </>
                      ) : (
                        c.lastAt ? formatRelativeTime(c.lastAt) : "Нет сообщений"
                      )}
                    </p>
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

        <div
          className={cn(
            "flex flex-1 flex-col min-h-[350px] md:min-h-[400px]",
            !selectedUserId && "hidden md:flex"
          )}
        >
          {selectedUserId ? (
            <>
              <div className="border-b bg-muted/30 px-3 sm:px-4 py-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedUserId(null);
                    setSearchParams({});
                  }}
                  className="md:hidden flex items-center gap-1 text-primary hover:underline shrink-0"
                  aria-label="Назад к списку"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Назад
                </button>
                <Link
                  to={`/profile/${selectedUserId}`}
                  className="font-medium hover:text-primary hover:underline truncate flex-1 min-w-0"
                  title="Открыть профиль"
                >
                  {selectedUserName}
                </Link>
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
                          "max-w-[80%] rounded-lg px-3 py-2 shadow-sm",
                          m.isMine ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"
                        )}
                      >
                        <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                        <div className="mt-1 flex items-center justify-end gap-1">
                          <span className={cn("text-xs", m.isMine ? "text-primary-foreground/80" : "text-muted-foreground")}>
                            {formatTime(m.createdAt)}
                          </span>
                          {m.isMine && (
                            <span className="flex shrink-0" title={m.readAt ? "Прочитано" : "Доставлено"}>
                              {m.readAt ? (
                                <CheckCheck className="h-3.5 w-3.5 text-primary-foreground/80" aria-hidden />
                              ) : (
                                <Check className="h-3.5 w-3.5 text-primary-foreground/80" aria-hidden />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
                <div ref={messagesEndRef} />
              </div>
              <div className="flex gap-2 border-t p-3">
                <Textarea
                  ref={inputRef}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Введите сообщение... (Enter — отправить, Shift+Enter — новая строка)"
                  className="min-h-[44px] max-h-32 resize-none flex-1"
                  rows={1}
                />
                <Button
                  onClick={handleSend}
                  disabled={!inputText.trim() || sendMutation.isPending}
                  size="icon"
                  className="h-11 w-11 shrink-0"
                  aria-label="Отправить сообщение"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
              <MessageCircle className="h-12 w-12 text-muted-foreground" />
              <p className="text-muted-foreground">Выберите диалог слева или напишите организатору со страницы события</p>
              <Button variant="outline" asChild>
                <Link to="/">К афише</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
