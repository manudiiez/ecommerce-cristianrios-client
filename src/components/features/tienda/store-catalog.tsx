"use client";

import { useState } from "react";
import type { Category, Finish, FinishId, Product, Size } from "@/lib/api";
import { ActiveFilterChips } from "@/components/features/catalog/active-filter-chips";
import { FiltersSidebar } from "@/components/features/catalog/filters-sidebar";
import { ProductCard } from "@/components/features/catalog/product-card";
import { SearchBar } from "@/components/features/catalog/search-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { Ico } from "@/components/ui/icon";
import { Pagination } from "@/components/ui/pagination";
import { useStoreFilter } from "./use-store-filter";

interface StoreCatalogProps {
  products: Product[];
  /** Todas las categorías (para el nombre en cada tarjeta). */
  categories: Category[];
  /** Categorías de la Tienda para el filtro. Vacío dentro de una categoría. */
  storeCats?: Category[];
  allSizes: Record<string, Size>;
  finishes: Record<FinishId, Finish>;
}

/** Listado de la Tienda: mismo esquema que los otros mundos, sin tamaños. */
export function StoreCatalog({ products, categories, storeCats = [], allSizes, finishes }: StoreCatalogProps) {
  const f = useStoreFilter(products);
  const [showFilters, setShowFilters] = useState(false);
  // Solo categorías que tienen productos: si la clienta no cargó ninguna, no hay sección.
  const usedCats = storeCats.filter((c) => products.some((p) => p.cat === c.id));

  if (products.length === 0) return <EmptyState message="Pronto vamos a sumar productos a la Tienda." />;

  return (
    <>
      <SearchBar value={f.state.search} onChange={f.set.setSearch} />

      <div className="sec-head" style={{ marginBottom: 16, alignItems: "center" }}>
        <p className="text-ink-soft" style={{ fontSize: 13, margin: 0 }}>
          {f.totalCount} {f.totalCount === 1 ? "producto" : "productos"}
        </p>
        <button
          className="hidden cursor-pointer items-center gap-2 rounded-full border-[1.5px] border-line-strong bg-surface py-[10px] px-4 text-sm font-semibold max-[880px]:inline-flex"
          onClick={() => setShowFilters((s) => !s)}
        >
          <Ico.box style={{ fontSize: 16 }} /> Filtros {f.activeCount > 0 ? `(${f.activeCount})` : ""}
        </button>
      </div>

      <ActiveFilterChips f={f} categories={categories} />

      <div className="grid grid-cols-[248px_minmax(0,1fr)] items-start gap-9 max-[880px]:grid-cols-1 max-[880px]:gap-[18px]">
        <FiltersSidebar f={f} worldCats={usedCats} worldSizes={[]} world="tienda" collapsed={!showFilters} />
        <div>
          {f.totalCount === 0 ? (
            <EmptyState message="Ningún producto coincide con los filtros." />
          ) : (
            <div className="grid grid-4">
              {f.pageProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  categoryName={categories.find((c) => c.id === p.cat)?.name ?? ""}
                  allSizes={allSizes}
                  finishes={finishes}
                />
              ))}
            </div>
          )}
          <div className="mt-8 flex justify-center">
            <Pagination page={f.page} totalPages={f.totalPages} onPageChange={f.setPage} />
          </div>
        </div>
      </div>
    </>
  );
}
