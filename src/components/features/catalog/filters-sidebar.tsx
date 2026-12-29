"use client";

import type { Category, Size, WorldId } from "@/lib/api";
import { CategoryFilter } from "./category-filter";
import { breakAfterCommas, cn } from "@/lib/utils";
import type { CatalogFilterControls } from "./use-shop-filter";

const fchipClass =
  "max-w-full cursor-pointer text-left wrap-anywhere rounded-2xl border-[1.5px] border-line-strong bg-surface py-[7px] px-[13px] text-[13px] font-semibold text-ink transition duration-150 hover:border-ink-soft";
const foptClass = "flex cursor-pointer items-center gap-2.5 text-sm text-ink";

interface FiltersSidebarProps {
  f: CatalogFilterControls;
  worldCats?: Category[];
  /** Vacío en la Tienda: no se muestra la sección Tamaño. */
  worldSizes: Size[];
  world: WorldId;
  collapsed: boolean;
}

export function FiltersSidebar({ f, worldCats, worldSizes, collapsed }: FiltersSidebarProps) {
  const { state, set, clearAll, activeCount } = f;

  return (
    <aside
      className={cn(
        "flex min-w-0 flex-col gap-[18px] rounded-lg border border-line bg-surface p-5 max-[880px]:static min-[881px]:sticky min-[881px]:top-[calc(var(--header-h)+16px)] min-[881px]:max-h-[calc(100dvh-var(--header-h)-32px)] min-[881px]:overflow-y-auto",
        collapsed && "max-[880px]:hidden",
      )}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h4 className="m-0 text-[13px] font-semibold tracking-[0.14em] text-ink-soft uppercase">Filtros</h4>
        {activeCount > 0 && (
          <a className="text-ink-soft" style={{ fontSize: 12.5, cursor: "pointer" }} onClick={clearAll}>
            Limpiar ({activeCount})
          </a>
        )}
      </div>

      {worldCats && worldCats.length > 0 && (
        <CategoryFilter categories={worldCats} selected={state.cats} onToggle={set.toggleCat} shareHeight={worldSizes.length > 0} />
      )}

      {worldSizes.length > 0 && set.selectSize && (
      <div className="flex min-h-0 flex-col gap-[9px]">
        <span className="text-[13px] font-bold tracking-[0.02em]">Tamaño</span>
        <div className="scroll-thin flex min-h-0 min-w-0 flex-wrap gap-[7px] min-[881px]:overflow-y-auto">
          {worldSizes.map((s) => (
            <button
              key={s.id}
              className={cn(fchipClass, state.activeSizeId === s.id && "border-ink bg-ink text-paper")}
              onClick={() => set.selectSize?.(s.id)}
            >
              {breakAfterCommas(s.label)}
            </button>
          ))}
        </div>
      </div>
      )}

      <div className="flex shrink-0 flex-col gap-[9px]">
        <span className="text-[13px] font-bold tracking-[0.02em]">Ofertas</span>
        <label className={foptClass}>
          <input
            type="checkbox"
            checked={state.onlyOffers}
            onChange={(e) => set.setOnlyOffers(e.target.checked)}
            className="h-[17px] w-[17px] cursor-pointer accent-ink"
          />
          Solo con descuento
        </label>
      </div>
    </aside>
  );
}
