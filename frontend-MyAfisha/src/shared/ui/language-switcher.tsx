import { useRef, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Globe, Check } from "lucide-react";

import { cn } from "@shared/lib/utils";

const LANGUAGES = [
  { code: "ru", label: "RU" },
  { code: "en", label: "EN" },
  { code: "de", label: "DE" }
] as const;

export const LanguageSwitcher = () => {
  const { i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const current = i18n.language?.slice(0, 2) || "ru";
  const currentLabel = LANGUAGES.find((l) => l.code === current)?.label ?? "RU";

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <div ref={containerRef} className='relative'>
      <button
        type='button'
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-9 min-w-[72px] items-center gap-2 rounded-lg border border-input bg-background px-2 shadow-sm",
          "transition-colors hover:border-primary/40 hover:bg-accent/50",
          "text-foreground"
        )}
        aria-label='Change language'
        aria-expanded={open}
        aria-haspopup='listbox'
      >
        <Globe className='h-4 w-4 flex-shrink-0 text-muted-foreground' aria-hidden />
        <span className='text-sm font-medium'>{currentLabel}</span>
      </button>

      {open && (
        <div
          role='listbox'
          className={cn(
            "absolute right-0 top-full z-50 mt-1 min-w-[72px] rounded-lg border border-border",
            "bg-popover py-1 text-popover-foreground shadow-lg"
          )}
        >
          {LANGUAGES.map(({ code, label }) => (
            <button
              key={code}
              role='option'
              aria-selected={code === current}
              onClick={() => {
                i18n.changeLanguage(code);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm",
                "transition-colors hover:bg-accent hover:text-accent-foreground",
                code === current && "bg-primary/10 text-primary font-medium"
              )}
            >
              <span>{label}</span>
              {code === current && <Check className='h-4 w-4 text-primary' />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
