import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

type Theme = "light" | "dark";

const getInitialTheme = (): Theme => {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem("theme") as Theme;
  if (stored) return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const DURATION = 600;
const EASING = "ease-out";

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = (event?: React.MouseEvent) => {
    const nextTheme = theme === "light" ? "dark" : "light";

    const doToggle = () => {
      flushSync(() => setTheme(nextTheme));
    };

    if (
      typeof document !== "undefined" &&
      "startViewTransition" in document &&
      typeof (document as Document & { startViewTransition: (cb: () => void) => { ready: Promise<void> } }).startViewTransition === "function"
    ) {
      const x = event?.clientX ?? innerWidth / 2;
      const y = event?.clientY ?? innerHeight / 2;
      const endRadius = Math.hypot(
        Math.max(x, innerWidth - x),
        Math.max(y, innerHeight - y)
      );

      const clipPath = [
        `circle(0px at ${x}px ${y}px)`,
        `circle(${endRadius}px at ${x}px ${y}px)`
      ];

      const transition = (document as Document & { startViewTransition: (cb: () => void) => { ready: Promise<void> } }).startViewTransition(doToggle);

      transition.ready.then(() => {
        document.documentElement.animate(
          { clipPath },
          {
            duration: DURATION,
            easing: EASING,
            pseudoElement: "::view-transition-new(root)"
          }
        );
      });
    } else {
      doToggle();
    }
  };

  return { theme, toggleTheme };
};

if (typeof document !== "undefined") {
  const initialTheme = getInitialTheme();
  const root = document.documentElement;
  if (initialTheme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

