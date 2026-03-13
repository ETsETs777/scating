import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@shared/lib/utils";
import { ThemeToggle } from "@shared/ui/theme-toggle";
import { Button } from "@shared/ui/button";
import type { AdminTab } from "../types";

interface AdminSidebarProps {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
}

const tabs = [
  { key: "users" as const, label: "Пользователи" },
  { key: "events" as const, label: "События" },
  { key: "requests" as const, label: "Заявки рекламодателей" },
  { key: "banners" as const, label: "Модерация баннеров" },
];

const SidebarContent = ({
  activeTab,
  setActiveTab,
  onItemClick
}: {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;
  onItemClick?: () => void;
}) => (
  <>
    <a href="/" className="mb-8 text-xl border-b border-border pb-2.5 text-foreground">
      myAfisha Админка
    </a>
    <nav>
      {tabs.map((tab) => (
        <div
          key={tab.key}
          className={cn(
            "px-4 py-3 cursor-pointer rounded-md mb-2 transition-colors text-foreground",
            activeTab === tab.key
              ? "bg-primary/14 text-primary border border-border"
              : "hover:bg-muted/60"
          )}
          onClick={() => {
            setActiveTab(tab.key);
            onItemClick?.();
          }}
        >
          {tab.label}
        </div>
      ))}
    </nav>
    <div className="mt-auto pt-6 border-t border-border">
      <ThemeToggle />
    </div>
  </>
);

export const AdminSidebar = ({ activeTab, setActiveTab }: AdminSidebarProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <Button
        variant="outline"
        size="icon"
        className="fixed left-4 top-4 z-50 lg:hidden"
        onClick={() => setMobileOpen(true)}
        aria-label="Открыть меню"
      >
        <Menu className="h-5 w-5" />
      </Button>

      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside
            className={cn(
              "fixed left-0 top-0 z-50 h-full w-[min(280px,85vw)] flex flex-col p-5 text-foreground border-r border-border shadow-2xl transition-transform duration-300 lg:hidden animate-in slide-in-from-left",
              "bg-card dark:bg-zinc-950"
            )}
          >
            <div className="flex items-center justify-between mb-6">
              <span className="text-lg font-semibold">Меню</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)} aria-label="Закрыть">
                <X className="h-5 w-5" />
              </Button>
            </div>
            <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} onItemClick={() => setMobileOpen(false)} />
          </aside>
        </>
      )}

      <aside className="hidden w-[250px] flex flex-col p-5 flex-shrink-0 bg-secondary text-foreground border-r border-border lg:flex">
        <SidebarContent activeTab={activeTab} setActiveTab={setActiveTab} />
      </aside>
    </>
  );
};