"use client";

import { useState } from "react";
import type { Category, Finish, FinishId, Product, Size } from "@/lib/api";
import { ProductCard } from "@/components/features/catalog/product-card";
import { SearchBar } from "@/components/features/catalog/search-bar";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 24;

const chipClass =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border border-line-strong bg-surface py-[9px] px-[15px] text-[13.5px] font-semibold transition duration-150 hover:border-ink";
const chipActiveClass = "border-ink bg-ink text-paper";

const DIACRITICS_RE = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, "g");

function normalize(s: string) {
  return s.normalize("NFD").replace(DIACRITICS_RE, "").toLowerCase().trim();
}

interface StoreCatalogProps {
  products: Product[];
  /** Categorías de la Tienda. Si no hay, no se muestra el filtro. */
  categories: Category[];
  allSizes: Record<string, Size>;
  finishes: Record<FinishId, Finish>;
  /** false dentro de una categoría, donde ya está filtrado. */
  showCategoryFilter?: boolean;
}

/** Listado de la Tienda: sin tamaños; búsqueda y filtro por categoría. */
export function StoreCatalog({ products, categories, allSizes, finishes, showCategoryFilter = true }: StoreCatalogProps) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const usedCats = showCategoryFilter ? categories.filter((c) => products.some((p) => p.cat === c.id)) : [];
  const q = normalize(search);
  const filtered = products.filter((p) => {
    if (cat && p.cat !== cat) return false;
    return !q || normalize(`${p.name} ${p.internalCode ?? ""}`).includes(q);
  });

  const changeSearch = (v: string) => {
    setSearch(v);
    setVisible(PAGE_SIZE);
  };
  const changeCat = (id: string | null) => {
    setCat(id);
    setVisible(PAGE_SIZE);
  };

  return (
    <>
      <SearchBar value={search} onChange={changeSearch} />

      {usedCats.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-[10px]">
          <button type="button" className={cn(chipClass, !cat && chipActiveClass)} onClick={() => changeCat(null)}>
            Todo
          </button>
          {usedCats.map((c) => (
            <button
              key={c.id}
              type="button"
              className={cn(chipClass, cat === c.id && chipActiveClass)}
              onClick={() => changeCat(cat === c.id ? null : c.id)}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState message={products.length === 0 ? "Pronto vamos a sumar productos a la Tienda." : "Ningún producto coincide con la búsqueda."} />
      ) : (
        <>
          <div className="grid grid-4">
            {filtered.slice(0, visible).map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                categoryName={categories.find((c) => c.id === p.cat)?.name ?? ""}
                allSizes={allSizes}
                finishes={finishes}
              />
            ))}
          </div>
          {filtered.length > visible && (
            <div className="mt-8 flex justify-center">
              <Button variant="ghost" size="sm" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Ver más productos
              </Button>
            </div>
          )}
        </>
      )}
    </>
  );
}
