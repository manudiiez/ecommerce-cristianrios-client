"use client";

import Image from "next/image";
import { useState } from "react";
import type { CSSProperties } from "react";
import type { Media } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { mediaUrl, type MediaVariant } from "@/lib/images";

type Cat = string | undefined;
type World = "religioso" | "holistico" | "india" | "flash" | undefined;

const WORLD_TINT: Record<string, Record<string, string>> = {
  religioso: { jesus: "#e7dcc8", virgen: "#e3dbc9", santos: "#ecdfca", angeles: "#eae0cd", pesebres: "#e6dac3", _: "#e7dcc7" },
  holistico: { budas: "#ece0d3", elefantes: "#efd9dd", fuentes: "#dde6df", hornillos: "#efe2d2", mandalas: "#ecdde2", _: "#ecdfd6" },
  india: { _: "#efe0cc" },
};

/** No hay foto propia para Mundo India todavía: reusa el fallback holístico. */
const FALLBACK_IMAGE: Record<"religioso" | "holistico" | "india" | "flash", string> = {
  religioso: "/products/figura-religiosa.png",
  holistico: "/products/figura-holistica.png",
  india: "/products/figura-holistica.png",
  flash: "/products/oferta-flash.jpg",
};

function fallbackImage(world: World) {
  if (world === "religioso" || world === "holistico" || world === "india") return FALLBACK_IMAGE[world];
  return FALLBACK_IMAGE.flash;
}

function tintFor(world: World, cat: Cat) {
  const w = WORLD_TINT[world ?? ""] || {};
  return w[cat ?? ""] || w._ || "#e8ddca";
}

interface PlaceholderProps {
  world?: World;
  cat?: Cat;
  label?: string;
  tag?: string;
  tint?: string;
  offset?: number;
  active?: boolean;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  onPointerDown?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp?: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerCancel?: (e: React.PointerEvent<HTMLDivElement>) => void;
  media?: Media | null;
  variant?: MediaVariant;
  sizes?: string;
  zoomable?: boolean;
}

export function Placeholder({
  world,
  cat,
  label = "",
  tag,
  tint,
  active,
  className,
  style,
  onClick,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  media,
  variant = "thumbnail",
  sizes = "(max-width: 640px) 50vw, 300px",
  zoomable,
}: PlaceholderProps) {
  const t = tint || tintFor(world, cat);
  const classes = ["ph", className, active ? "active" : undefined].filter(Boolean).join(" ");
  const src = mediaUrl(media, variant) ?? fallbackImage(world);
  const alt =
    media?.alt ||
    (world === "religioso"
      ? `${label} — figura religiosa de yeso`
      : world === "holistico"
        ? `${label} — figura holística de yeso`
        : label);
  const [loadedSrcs, setLoadedSrcs] = useState<Set<string>>(() => new Set());
  const isLoading = !loadedSrcs.has(src);
  return (
    <div
      className={classes}
      style={{ ["--ph-tint" as string]: t, ...style }}
      onClick={onClick}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      role={onClick ? "button" : undefined}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="absolute inset-0 h-full w-full object-cover opacity-[0.88]"
        onLoad={() => setLoadedSrcs((prev) => (prev.has(src) ? prev : new Set(prev).add(src)))}
      />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,.04)_0%,rgba(0,0,0,.3)_100%)]" />
      {isLoading && (
        <div className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center bg-black/40">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        </div>
      )}
      {tag && (
        <div className="absolute top-3 left-3 z-[2] rounded-full bg-surface px-[9px] py-[5px] text-[10px] font-bold tracking-[0.1em] text-ink uppercase shadow-[var(--shadow-brand)]">
          {tag}
        </div>
      )}
      {zoomable && (
        <div className="pointer-events-none absolute right-3 bottom-3 z-[2] flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-sm">
          <Ico.expand style={{ fontSize: 15 }} />
        </div>
      )}
    </div>
  );
}
