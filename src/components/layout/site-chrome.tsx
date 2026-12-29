"use client";

import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { Category, Size, Store, World, WorldSlug } from "@/lib/api";
import { Toast } from "@/components/ui/toast";
import { useCart } from "@/hooks/use-cart";
import { Drawer } from "./drawer";
import { Footer } from "./footer";
import { Header } from "./header";

interface SiteChromeProps {
  worlds: World[];
  categories: Category[];
  store: Store;
  sizesByWorld: Partial<Record<WorldSlug, Size[]>>;
  children: ReactNode;
}

export function SiteChrome({ worlds, categories, store, sizesByWorld, children }: SiteChromeProps) {
  const pathname = usePathname();
  const cart = useCart();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // cierra el drawer al cambiar de ruta — ajuste de estado durante el render
  // (no un efecto) siguiendo el patrón recomendado por React para "resetear
  // estado cuando cambia una prop": https://react.dev/learn/you-might-not-need-an-effect
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setDrawerOpen(false);
  }

  return (
    <>
      <Header onMenu={() => setDrawerOpen(true)} store={store} worlds={worlds} />
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} store={store} worlds={worlds} />
      {children}
      <Footer categories={categories} store={store} worlds={worlds} sizesByWorld={sizesByWorld} />
      <Toast msg={cart.toastMsg} />
    </>
  );
}
