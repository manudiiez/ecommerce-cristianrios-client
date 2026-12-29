"use client";

import { useState } from "react";
import type { Product, Size, WorldId } from "@/lib/api";

const PAGE_SIZE = 24;

function catHasDiscount(product: Product) {
  return !!product.discount;
}

function toggle<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v];
}

const DIACRITICS_RE = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, "g");

function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(DIACRITICS_RE, "")
    .toLowerCase()
    .trim();
}

export function useShopFilter(baseProducts: Product[], world: WorldId, worldSizes: Size[], initialSizeId?: string) {
  const [search, setSearch] = useState("");
  const [activeSizeId, setActiveSizeId] = useState<string>(initialSizeId ?? worldSizes[0]?.id ?? "");
  const [cats, setCats] = useState<string[]>([]);
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [page, setPage] = useState(1);

  const normalizedSearch = normalize(search);

  const preSizeFiltered = baseProducts.filter((p) => {
    if (normalizedSearch) {
      const haystack = normalize(`${p.name} ${p.internalCode ?? ""}`);
      if (!haystack.includes(normalizedSearch)) return false;
    }
    if (cats.length && (!p.cat || !cats.includes(p.cat))) return false;
    if (onlyOffers && !catHasDiscount(p)) return false;
    return true;
  });

  const availableSizes = worldSizes.filter((s) =>
    preSizeFiltered.some((p) => p.availableSizes.includes(s.id)),
  );

  const rawSizeIndex = availableSizes.findIndex((s) => s.id === activeSizeId);
  const activeSizeIndex = rawSizeIndex === -1 ? 0 : rawSizeIndex;
  const activeSize = availableSizes[activeSizeIndex];

  const selectSize = (id: string) => {
    setActiveSizeId(id);
    setPage(1);
  };
  const goToSize = (index: number) => {
    if (index < 0 || index >= availableSizes.length) return;
    selectSize(availableSizes[index].id);
  };
  const nextSize = () => goToSize(activeSizeIndex + 1);
  const prevSize = () => goToSize(activeSizeIndex - 1);

  const changeSearch = (v: string) => {
    setSearch(v);
    setPage(1);
  };
  const toggleCat = (v: string) => {
    setCats((prev) => toggle(prev, v));
    setPage(1);
  };
  const changeOnlyOffers = (v: boolean) => {
    setOnlyOffers(v);
    setPage(1);
  };

  const clearAll = () => {
    setSearch("");
    setCats([]);
    setOnlyOffers(false);
    setPage(1);
  };
  const activeCount = cats.length + (onlyOffers ? 1 : 0) + (search.trim() ? 1 : 0);

  const filteredProducts = preSizeFiltered.filter(
    (p) => !!activeSize && p.availableSizes.includes(activeSize.id),
  );

  const totalCount = filteredProducts.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return {
    state: { search, activeSizeId: activeSize?.id ?? activeSizeId, cats, onlyOffers, page: safePage },
    set: {
      setSearch: changeSearch,
      selectSize,
      toggleCat,
      setOnlyOffers: changeOnlyOffers,
      setPage,
    },
    activeSize,
    availableSizes,
    hasPrevSize: activeSizeIndex > 0,
    hasNextSize: activeSizeIndex >= 0 && activeSizeIndex < availableSizes.length - 1,
    nextSize,
    prevSize,
    filteredProducts: pageProducts,
    totalCount,
    totalPages,
    clearAll,
    activeCount,
  };
}

export type ShopFilter = ReturnType<typeof useShopFilter>;

/** Lo mínimo que necesitan el sidebar y los chips de filtros activos. */
export interface CatalogFilterControls {
  state: { search: string; cats: string[]; onlyOffers: boolean; activeSizeId?: string };
  set: {
    setSearch: (v: string) => void;
    toggleCat: (v: string) => void;
    setOnlyOffers: (v: boolean) => void;
    selectSize?: (id: string) => void;
  };
  clearAll: () => void;
  activeCount: number;
}
