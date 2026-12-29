"use client";

import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Ico } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 6000;

interface FeaturedCarouselProps {
  title: string;
  link: ReactNode;
  children: ReactNode;
}

const arrowClass =
  "inline-flex h-[54px] w-[54px] cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-surface text-[26px] text-ink transition duration-150 hover:bg-paper-2";

/**
 * Pista con scroll horizontal nativo: 4 productos por vez en escritorio y 2 en
 * pantallas chicas (se puede deslizar con el dedo). Al avanzar, el navegador
 * frena en el último producto, así que nunca quedan lugares vacíos.
 */
export function FeaturedCarousel({ title, link, children }: FeaturedCarouselProps) {
  const track = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  // Cambia con cada click en las flechas para reiniciar la cuenta del avance automático.
  const [clicks, setClicks] = useState(0);
  const items = Children.toArray(children);

  const move = useCallback((dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    if (max <= 2) return;
    const page = el.clientWidth + (parseFloat(getComputedStyle(el).columnGap) || 0);
    const atEdge = dir === 1 ? el.scrollLeft >= max - 2 : el.scrollLeft <= 2;
    const left = atEdge ? (dir === 1 ? 0 : max) : el.scrollLeft + dir * page;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, []);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!document.hidden) move(1);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [paused, clicks, move]);

  function onArrow(dir: 1 | -1) {
    move(dir);
    setClicks((c) => c + 1);
  }

  return (
    <div
      role="group"
      aria-roledescription="carrusel"
      aria-label={title}
      className="grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-4 sm:grid-cols-[1fr_auto_auto] sm:gap-y-5"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
      onTouchCancel={() => setPaused(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <h2 className="font-display text-[clamp(32px,3.4vw,42px)] leading-[1.08] font-semibold max-sm:col-span-2">
        {title}
      </h2>
      <div className="max-sm:order-3">{link}</div>
      <div
        className={cn(
          "flex gap-2.5 max-sm:order-4",
          items.length <= 2 && "invisible",
          items.length <= 4 && "min-[821px]:invisible",
        )}
      >
        <button type="button" className={arrowClass} onClick={() => onArrow(-1)} aria-label={`${title}: ver anteriores`}>
          <Ico.arrow className="rotate-180" />
        </button>
        <button type="button" className={arrowClass} onClick={() => onArrow(1)} aria-label={`${title}: ver siguientes`}>
          <Ico.arrow />
        </button>
      </div>
      <ul
        ref={track}
        className="col-span-full m-0 flex list-none snap-x snap-mandatory gap-3.5 overflow-x-auto p-0 [scrollbar-width:none] max-sm:order-2 min-[821px]:gap-6 [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, i) => (
          <li
            key={i}
            className="w-[calc((100%-14px)/2)] shrink-0 snap-start min-[821px]:w-[calc((100%-72px)/4)]"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
