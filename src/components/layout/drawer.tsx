"use client";

import Link from "next/link";
import type { Store, World } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { Logo } from "@/components/layout/header";
import { cn } from "@/lib/utils";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  store: Store;
  worlds: World[];
}

const navRowClass =
  "flex items-center gap-3 py-3.5 px-3.5 text-[15px] font-semibold text-ink cursor-pointer transition duration-150 hover:bg-paper-2 not-last:border-b not-last:border-line";
const accentBg: Record<World["accent"], string> = { clay: "bg-clay", rose: "bg-rose", spice: "bg-spice" };

function Chevron() {
  return <Ico.arrow className="ml-auto shrink-0 text-ink-soft" style={{ fontSize: 16 }} />;
}

export function Drawer({ open, onClose, store, worlds }: DrawerProps) {
  if (!open) return null;

  const sortedWorlds = [...worlds].sort((a, b) => a.order - b.order);

  return (
    <>
      <div className="fixed inset-0 z-[80] bg-[rgba(20,16,10,.4)] backdrop-blur-[2px]" onClick={onClose}></div>
      <div className="fixed top-0 right-0 bottom-0 z-[81] flex w-[min(86vw,340px)] flex-col gap-6 overflow-y-auto border-l border-line bg-surface p-[22px]">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Logo store={store} onClick={onClose} />
          <button
            className="inline-flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded border border-line-strong bg-surface"
            onClick={onClose}
          >
            <Ico.x style={{ fontSize: 20 }} />
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="kicker px-1">Mundos</span>
          <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-paper">
            {sortedWorlds.map((w) => (
              <Link key={w.id} href={`/${w.id}`} className={navRowClass} onClick={onClose}>
                <span className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full", accentBg[w.accent])}></span>
                {w.name}
                <Chevron />
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="kicker px-1">Más</span>
          <div className="flex flex-col overflow-hidden rounded-lg border border-line bg-paper">
            <Link href="/kits" className={navRowClass} onClick={onClose}>
              <Ico.box className="shrink-0 text-ink-soft" style={{ fontSize: 18 }} />
              Kits y combos
              <Chevron />
            </Link>
            <Link href="/ofertas-flash" className={cn(navRowClass, "bg-flash/5 text-flash")} onClick={onClose}>
              <Ico.bolt className="shrink-0" style={{ fontSize: 18 }} />
              Ofertas Flash
              <Chevron />
            </Link>
            <Link href="/contacto" className={navRowClass} onClick={onClose}>
              <Ico.mail className="shrink-0 text-ink-soft" style={{ fontSize: 18 }} />
              Contacto
              <Chevron />
            </Link>
            <Link href="/pedido" className={navRowClass} onClick={onClose}>
              <Ico.truck className="shrink-0 text-ink-soft" style={{ fontSize: 18 }} />
              Mi pedido
              <Chevron />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
