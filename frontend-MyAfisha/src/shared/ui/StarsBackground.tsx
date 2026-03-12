import { useMemo } from "react";
import { cn } from "@shared/lib/utils";

interface StarsBackgroundProps {
  className?: string;
}

const STAR_COUNT = 120;
const LAYERS = 3;

const seededRandom = (seed: number) => {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
};

const generateStars = () => {
  const stars: Array<{ x: number; y: number; size: number; opacity: number; delay: number }> = [];
  for (let i = 0; i < STAR_COUNT; i++) {
    stars.push({
      x: seededRandom(i * 1.1) * 100,
      y: seededRandom(i * 2.3) * 100,
      size: 1 + Math.floor(seededRandom(i * 4.7) * 2),
      opacity: 0.3 + seededRandom(i * 5.9) * 0.7,
      delay: seededRandom(i * 7.1) * 3,
    });
  }
  return stars;
};

const STARS = generateStars();

export const StarsBackground = ({ className }: StarsBackgroundProps) => {
  const reducedMotion = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );

  return (
    <div
      className={cn(
        "stars-bg absolute inset-0 overflow-hidden pointer-events-none",
        className
      )}
      aria-hidden
    >
      {Array.from({ length: LAYERS }).map((_, layerIndex) => (
        <div
          key={layerIndex}
          className="absolute inset-0"
          style={{
            transform: `translateZ(${-layerIndex * 20}px) scale(${1 + layerIndex * 0.1})`,
            opacity: 0.4 + layerIndex * 0.2,
          }}
        >
          {STARS.map((_, i) => {
            const idx = (layerIndex * STAR_COUNT + i) % STAR_COUNT;
            const s = STARS[idx];
            return (
              <div
                key={`${layerIndex}-${idx}`}
                className="absolute rounded-full bg-[hsl(var(--star-color))]"
                style={{
                  left: `${s.x}%`,
                  top: `${s.y}%`,
                  width: s.size,
                  height: s.size,
                  opacity: reducedMotion ? s.opacity : undefined,
                  boxShadow: `0 0 ${s.size * 2}px hsl(var(--star-color-dim))`,
                  animation: reducedMotion ? undefined : "stars-bg-twinkle 4s ease-in-out infinite",
                  animationDelay: `${s.delay}s`,
                }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
};
