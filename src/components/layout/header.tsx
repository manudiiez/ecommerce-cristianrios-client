"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import type { Store, World } from "@/lib/api";
import { sortWorldsForMenu } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";

const accentBg: Record<World["accent"], string> = { clay: "bg-clay", rose: "bg-rose", spice: "bg-spice" };

function Logo({ store, onClick }: { store: Store; onClick?: () => void }) {
  return (
    <Link href="/" className="flex min-w-0 cursor-pointer items-center gap-3" onClick={onClick}>
      <Image src="/logo.jpeg" alt={store.name} width={46} height={46} className="h-[46px] w-[46px] shrink-0 object-contain" />
      {/* <Image src="/logo-hanna.png" alt={store.name} width={46} height={46} className="h-[46px] w-[46px] object-contain" /> */}
      <div className="min-w-0 leading-none">
        <b className="font-display block text-[21px] leading-none font-medium tracking-display min-[351px]:whitespace-nowrap max-[400px]:text-[18px] max-[350px]:text-[17px]">{store.name}</b>
        {store.tagline && <span className="text-[10px] tracking-[0.26em] text-ink-soft uppercase max-[350px]:hidden">{store.tagline}</span>}
      </div>
    </Link>
  );
}

const navLinkClass =
  "rounded py-2 px-[13px] text-[13.5px] font-medium text-ink-soft cursor-pointer transition duration-150 whitespace-nowrap hover:text-ink hover:bg-paper-2";

export function Header({ onMenu, store, worlds }: { onMenu: () => void; store: Store; worlds: World[] }) {
  const cart = useCart();
  const pathname = usePathname();
  const isWorld = (world: string) => pathname === `/${world}`;
  const active = (test: boolean) => cn(navLinkClass, test && "text-ink");
  const sortedWorlds = sortWorldsForMenu(worlds);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-(--header-h) border-b border-line bg-[color-mix(in_oklab,var(--color-paper)_88%,transparent)] backdrop-blur-[14px] backdrop-saturate-[1.4]">
      <div className="mx-auto flex h-[70px] max-w-[1240px] items-center gap-[18px] px-7 max-[640px]:px-[18px]">
        <Logo store={store} />
        <nav className="ml-auto flex items-center gap-1 max-[860px]:hidden">
          {sortedWorlds.map((w) => (
            <Link key={w.id} href={`/${w.id}`} className={active(isWorld(w.id))}>
              {w.name}
            </Link>
          ))}
          <Link href="/kits" className={active(pathname?.startsWith("/kits") ?? false)}>
            Kits
          </Link>
          <Link href="/contacto" className={active(pathname === "/contacto")}>
            Contacto
          </Link>
        </nav>
        <div className="flex shrink-0 items-center gap-2 max-[860px]:ml-auto">
          <Link
            href="/pedido"
            className="relative inline-flex items-center gap-2 rounded-full border-0 bg-ink py-[9px] px-4 text-[13.5px] font-semibold text-paper transition duration-150 hover:-translate-y-px max-[860px]:px-3"
          >
            <Ico.cart style={{ fontSize: 18 }} />
            <span className="max-[860px]:hidden">Pedido</span>
            {cart.count > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-deep px-[5px] text-[11.5px] font-bold text-white">
                {cart.count}
              </span>
            )}
          </Link>
          <button
            className="hidden max-[860px]:inline-flex max-[860px]:h-[42px] max-[860px]:w-[42px] max-[860px]:cursor-pointer max-[860px]:items-center max-[860px]:justify-center max-[860px]:rounded max-[860px]:border max-[860px]:border-line-strong max-[860px]:bg-surface"
            onClick={onMenu}
            aria-label="Menú"
          >
            <Ico.menu style={{ fontSize: 22 }} />
          </button>
        </div>
      </div>
      <div className="border-t border-line max-[860px]:hidden">
        <div className="mx-auto flex h-11 max-w-[1240px] items-center gap-[26px] px-7 text-[13px] max-[640px]:px-[18px]">
          {sortedWorlds.map((w, i) => (
            <Fragment key={w.id}>
              {i > 0 && <div className="h-[18px] w-px bg-line-strong"></div>}
              <Link href={`/${w.id}`} className="flex items-center gap-2 font-medium text-ink-soft hover:text-ink">
                <span className={cn("h-2 w-2 rounded-full", accentBg[w.accent])}></span> {w.name}
              </Link>
            </Fragment>
          ))}
          <div style={{ marginLeft: "auto", display: "flex", gap: 18, color: "var(--color-ink-soft)", fontSize: 12.5 }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <Ico.truck style={{ fontSize: 15 }} /> Envíos a todo el país
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
              <Ico.box style={{ fontSize: 15 }} /> Todas las figuras se venden pintadas a mano o sin pintar
            </span>
          </div>
        </div>
      </div>
      </header>
      {/* Reserva el lugar del navbar, que está fuera del flujo por ser fixed. */}
      <div aria-hidden className="h-(--header-h)" />
    </>
  );
}

export { Logo };
