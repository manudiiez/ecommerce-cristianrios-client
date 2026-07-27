"use client";

import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/api";
import { cn } from "@/lib/utils";
import { WaCategoryPill } from "./wa-category-pill";

const PAGE_SIZE = 4;
const INTERVAL_MS = 7000;
const FADE_MS = 300;

// Ventana circular de 4 en vez de partición fija: así cada página siempre
// tiene 4 categorías (sin celdas vacías que hagan saltar el layout) aunque
// categories.length no sea múltiplo de 4.
function getPage(categories: Category[], pageIndex: number): Category[] {
  const n = categories.length;
  return Array.from({ length: PAGE_SIZE }, (_, i) => categories[(pageIndex * PAGE_SIZE + i) % n]);
}

export function WaCategoriesCarousel({ categories }: { categories: Category[] }) {
  const pageCount = Math.ceil(categories.length / PAGE_SIZE);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(true);
  const fadeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function goTo(next: number) {
    if (next === active) return;
    setVisible(false);
    if (fadeTimer.current) clearTimeout(fadeTimer.current);
    fadeTimer.current = setTimeout(() => {
      setActive(next);
      setVisible(true);
    }, FADE_MS);
  }

  useEffect(() => {
    if (pageCount <= 1) return;
    const id = setInterval(() => {
      setVisible(false);
      fadeTimer.current = setTimeout(() => {
        setActive((a) => (a + 1) % pageCount);
        setVisible(true);
      }, FADE_MS);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [pageCount]);

  useEffect(() => {
    return () => {
      if (fadeTimer.current) clearTimeout(fadeTimer.current);
    };
  }, []);

  const page = getPage(categories, active);

  return (
    <>
      <div className={cn("flex flex-wrap gap-[10px] transition-opacity duration-300", visible ? "opacity-100" : "opacity-0")}>
        {page.map((c) => (
          <WaCategoryPill key={c.id} category={c} />
        ))}
      </div>
      {pageCount > 1 && (
        <div className="mt-6 flex justify-center gap-2">
          {Array.from({ length: pageCount }, (_, i) => (
            <button
              key={i}
              type="button"
              className={cn(
                "h-[9px] w-[9px] cursor-pointer rounded-full border-0 p-0",
                i === active ? "bg-spice" : "bg-line-strong",
              )}
              onClick={() => goTo(i)}
              aria-label={`Ver página ${i + 1} de categorías por WhatsApp`}
            />
          ))}
        </div>
      )}
    </>
  );
}
