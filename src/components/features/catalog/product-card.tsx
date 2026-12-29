import Link from "next/link";
import type { Finish, FinishId, Product, Size } from "@/lib/api";
import { Pill } from "@/components/ui/pill";
import { Placeholder } from "@/components/ui/placeholder";
import { coverImage } from "@/lib/images";
import { fromPrice, isStoreWorld, priceFor, storeHasPriceRange, usesOwnPrice, worldAccent } from "@/lib/pricing";
import { ars, breakAfterCommas } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  sizeId?: string;
  categoryName: string;
  allSizes: Record<string, Size>;
  finishes: Record<FinishId, Finish>;
}

export function ProductCard({
  product,
  sizeId,
  categoryName,
  allSizes,
  finishes,
}: ProductCardProps) {
  // Holístico: el precio es del producto (el tamaño solo agrupa), así que se
  // muestra el menor de sus acabados con "desde" si tiene más de uno.
  const ownPrice = usesOwnPrice(product.world);
  const fp =
    sizeId && !ownPrice
      ? priceFor(product, allSizes[sizeId], finishes.crudo, "crudo")
      : fromPrice(product, allSizes, finishes);
  // Tienda: "desde" solo si sus variaciones tienen precios distintos.
  const showFrom = isStoreWorld(product.world)
    ? storeHasPriceRange(product)
    : ownPrice
      ? product.finishes.length > 1
      : !sizeId;
  const sizeLabel = sizeId ? allSizes[sizeId]?.label : null;
  const href = sizeId && !ownPrice ? `/producto/${product.id}?size=${sizeId}` : `/producto/${product.id}`;
  const media = coverImage(product.images);

  return (
    <Link href={href} className="group flex min-w-0 cursor-pointer flex-col gap-3 animate-fade-in">
      <div style={{ position: "relative" }}>
        <Placeholder
          world={product.world}
          cat={product.cat}
          label={product.name}
          media={media}
          // Sobredimensionado ~1.6x sobre el ancho real de columna: con
          // object-cover en una caja 4/5 más angosta que la foto (~4/3), el
          // navegador escala por altura antes de recortar, así que necesita
          // más resolución que la que el ancho de columna sugiere.
          sizes="(max-width: 820px) 80vw, (max-width: 1080px) 55vw, 42vw"
          style={{ aspectRatio: "4/5" }}
          className="group-hover:shadow-[var(--shadow-brand)]"
        />
        <div className="absolute top-3 right-3 z-[2] flex flex-col items-end gap-1.5">
          {product.tag && <Pill kind={worldAccent(product.world)}>{product.tag}</Pill>}
          {fp.hasDiscount && product.discount && <Pill kind="sale">{product.discount.label}</Pill>}
        </div>
        {sizeLabel && (
          <div
            style={{
              position: "absolute",
              bottom: 8,
              left: 8,
              maxWidth: "calc(100% - 16px)",
              overflowWrap: "anywhere",
              background: "rgba(0,0,0,.55)",
              color: "#fff",
              fontSize: 12.5,
              fontWeight: 700,
              letterSpacing: ".04em",
              padding: "3px 8px",
              borderRadius: "var(--radius)",
            }}
          >
            {breakAfterCommas(sizeLabel)}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-[3px] wrap-anywhere">
        {product.internalCode && (
          <span className="max-w-full self-start">
            <Pill kind="outline" wrap>
              {product.internalCode}
            </Pill>
          </span>
        )}
        <span className="text-[12px] font-bold tracking-[0.1em] text-ink-soft uppercase">{breakAfterCommas(categoryName)}</span>
        <span className="font-display text-lg leading-[1.15] font-medium">{product.name}</span>
        <div className="mt-0.5 flex items-baseline gap-2">
          {showFrom && <span className="text-[11px] text-ink-soft">desde</span>}
          {fp.was && <span className="text-[13px] text-ink-soft line-through">{ars(fp.was)}</span>}
          <span className="text-base font-bold">{ars(fp.price)}</span>
        </div>
      </div>
    </Link>
  );
}
