"use client";

import { useState } from "react";
import type { Category } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { breakAfterCommas, cn, normalizeText } from "@/lib/utils";

const PAGE_SIZE = 10;

const pageBtnClass =
  "inline-flex h-7 w-7 cursor-pointer max-[880px]:h-10 max-[880px]:w-10 items-center justify-center rounded-full border border-line-strong bg-surface text-sm text-ink transition duration-150 hover:border-ink disabled:cursor-not-allowed disabled:opacity-35";

interface CategoryFilterProps {
  categories: Category[];
  selected: string[];
  onToggle: (id: string) => void;
  /** true si debajo hay otra lista (tamaños) con la que comparte el alto de la pantalla. */
  shareHeight: boolean;
}

/** Categorías de a 10, con buscador. Buscar o cambiar de página no pierde las elegidas. */
export function CategoryFilter({ categories, selected, onToggle, shareHeight }: CategoryFilterProps) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);

  const q = normalizeText(query);
  const matches = q ? categories.filter((c) => normalizeText(c.name).includes(q)) : categories;
  const pageCount = Math.ceil(matches.length / PAGE_SIZE);
  const start = page * PAGE_SIZE;
  const visible = matches.slice(start, start + PAGE_SIZE);

  return (
    <div className="flex shrink-0 flex-col gap-[9px]">
      <div className="flex min-h-7 items-center justify-between gap-2">
        <span className="text-[13px] font-bold tracking-[0.02em]">Categoría</span>
        {pageCount > 1 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              className={pageBtnClass}
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
              aria-label="Categorías anteriores"
            >
              <Ico.arrow className="rotate-180" />
            </button>
            <span className="text-[12px] whitespace-nowrap text-ink-soft" aria-live="polite">
              {start + 1}–{start + visible.length} de {matches.length}
            </span>
            <button
              type="button"
              className={pageBtnClass}
              disabled={page >= pageCount - 1}
              onClick={() => setPage(page + 1)}
              aria-label="Categorías siguientes"
            >
              <Ico.arrow />
            </button>
          </div>
        )}
      </div>

      {categories.length > PAGE_SIZE && (
        <div className="relative shrink-0">
          <Ico.search className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-ink-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
            placeholder="Buscar categoría..."
            aria-label="Buscar categoría"
            className="w-full rounded-full border-[1.5px] border-line-strong bg-surface py-[7px] pr-3 pl-8 text-[13px] text-ink outline-none transition duration-150 placeholder:text-ink-soft focus:border-ink max-[640px]:text-base"
          />
        </div>
      )}

      <div
        className={cn(
          "scroll-thin -ml-0.5 flex flex-col gap-[9px] pl-0.5",
          // Hasta la mitad del alto libre del sidebar: la otra mitad queda para los tamaños.
          shareHeight &&
            "min-[881px]:max-h-[max(88px,calc((100dvh-var(--header-h)-318px)/2))] min-[881px]:overflow-y-auto",
        )}
      >
        {visible.map((c) => (
          <label className="flex shrink-0 cursor-pointer items-start gap-2.5 text-sm text-ink" key={c.id}>
            <input
              type="checkbox"
              checked={selected.includes(c.id)}
              onChange={() => onToggle(c.id)}
              className="mt-px h-[17px] w-[17px] shrink-0 cursor-pointer accent-ink"
            />
            <span className="min-w-0 flex-1 wrap-anywhere">{breakAfterCommas(c.name)}</span>
            <span className="shrink-0 pr-1 text-[13px] text-ink-soft">{c.count}</span>
          </label>
        ))}
        {matches.length === 0 && <p className="text-[13px] text-ink-soft">Ninguna categoría coincide.</p>}
      </div>
    </div>
  );
}
