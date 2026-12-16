"use client";

import { useState } from "react";
import type { Product } from "@/lib/api";
import type { CatalogFilterControls } from "@/components/features/catalog/use-shop-filter";

const PAGE_SIZE = 24;

const DIACRITICS_RE = new RegExp(`[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`, "g");

function normalize(s: string) {
  return s.normalize("NFD").replace(DIACRITICS_RE, "").toLowerCase().trim();
}

/** Filtros de la Tienda: búsqueda, categorías y descuento, sin tamaños. */
export function useStoreFilter(baseProducts: Product[]) {
  const [search, setSearch] = useState("");
  const [cats, setCats] = useState<string[]>([]);
  const [onlyOffers, setOnlyOffers] = useState(false);
  const [page, setPage] = useState(1);

  const q = normalize(search);
  const filtered = baseProducts.filter((p) => {
    if (q && !normalize(`${p.name} ${p.internalCode ?? ""}`).includes(q)) return false;
    if (cats.length && (!p.cat || !cats.includes(p.cat))) return false;
    if (onlyOffers && !p.discount) return false;
    return true;
  });

  const totalCount = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const controls: CatalogFilterControls = {
    state: { search, cats, onlyOffers },
    set: {
      setSearch: (v) => {
        setSearch(v);
        setPage(1);
      },
      toggleCat: (v) => {
        setCats((prev) => (prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]));
        setPage(1);
      },
      setOnlyOffers: (v) => {
        setOnlyOffers(v);
        setPage(1);
      },
    },
    clearAll: () => {
      setSearch("");
      setCats([]);
      setOnlyOffers(false);
      setPage(1);
    },
    activeCount: cats.length + (onlyOffers ? 1 : 0) + (search.trim() ? 1 : 0),
  };

  return {
    ...controls,
    page: safePage,
    setPage,
    totalCount,
    totalPages,
    pageProducts: filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
  };
}
