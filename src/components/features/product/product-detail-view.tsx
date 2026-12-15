"use client";

import { useState } from "react";
import type { Category, Finish, FinishId, PriceQuote, Product, Size, Store } from "@/lib/api";
import { ProductCard } from "@/components/features/catalog/product-card";
import { Button, LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Ico } from "@/components/ui/icon";
import { Lightbox } from "@/components/ui/lightbox";
import { Pill } from "@/components/ui/pill";
import { Placeholder } from "@/components/ui/placeholder";
import { QtyStepper } from "@/components/ui/qty-stepper";
import { useCart } from "@/hooks/use-cart";
import { useSwipe } from "@/hooks/use-swipe";
import { mediaUrl, productImageIndex } from "@/lib/images";
import { discountApplies, toPriceResult, usesOwnPrice, worldAccent } from "@/lib/pricing";
import { ars, cn, waLink } from "@/lib/utils";

const GALLERY_VIEWS = ["Frente", "Perfil", "Detalle", "Escala"];

const optClass =
  "relative cursor-pointer rounded border-[1.5px] border-line-strong bg-surface py-3 px-4 min-w-[86px] transition duration-150 hover:border-ink-soft";
const optActiveClass = "border-ink bg-paper-2";

interface ProductDetailViewProps {
  product: Product;
  category: Category | null;
  productSizes: Size[];
  allSizes: Record<string, Size>;
  finishes: Record<FinishId, Finish>;
  initialSizeId: string;
  related: Product[];
  categories: Category[];
  priceMap: Record<string, PriceQuote>;
  store: Store;
}

export function ProductDetailView({
  product,
  category,
  productSizes,
  allSizes,
  finishes,
  initialSizeId,
  related,
  categories,
  priceMap,
  store,
}: ProductDetailViewProps) {
  const cart = useCart();
  // Holístico: precio propio del producto; el tamaño solo agrupa (sin selector).
  const ownPrice = usesOwnPrice(product.world);
  const [sizeId, setSizeId] = useState(initialSizeId);
  const [finishId, setFinishId] = useState<FinishId | undefined>(undefined);
  const [sizeSelected, setSizeSelected] = useState(false);
  const [lastChanged, setLastChanged] = useState<"finish" | "size" | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [legacyIdx, setLegacyIdx] = useState(0);
  const [manualSelection, setManualSelection] = useState<{ key: string; idx: number } | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const selectionKey = `${finishId ?? ""}|${sizeSelected ? sizeId : ""}`;

  const hasImages = product.images.length > 0;
  const mainIdx =
    manualSelection?.key === selectionKey
      ? manualSelection.idx
      : productImageIndex(product.images, {
          finishId,
          sizeId: sizeSelected ? sizeId : undefined,
          priority: lastChanged === "size" ? "size" : "finish",
        });

  const galleryCount = product.images.length;
  const goToIndex = (idx: number) => {
    const next = ((idx % galleryCount) + galleryCount) % galleryCount;
    setManualSelection({ key: selectionKey, idx: next });
  };
  const mainSwipe = useSwipe({
    onSwipeLeft: () => goToIndex(mainIdx + 1),
    onSwipeRight: () => goToIndex(mainIdx - 1),
    disabled: galleryCount <= 1,
  });
  const legacySwipe = useSwipe({
    onSwipeLeft: () => setLegacyIdx((i) => (i + 1) % GALLERY_VIEWS.length),
    onSwipeRight: () => setLegacyIdx((i) => (i - 1 + GALLERY_VIEWS.length) % GALLERY_VIEWS.length),
    disabled: GALLERY_VIEWS.length <= 1,
  });

  const displayFinishId = finishId ?? product.finishes[0];
  const pr = toPriceResult(priceMap[`${sizeId}|${displayFinishId}`], product.discount?.label);
  const savePct = pr.was ? Math.round((1 - pr.price / pr.was) * 100) : 0;
  const currentSize = allSizes[sizeId];

  const addToCart = () => {
    if (!finishId) return;
    const media = product.images[mainIdx]?.image;
    cart.add({
      key: `${product.id}|${sizeId}|${finishId}`,
      id: product.id,
      name: product.name,
      world: product.world,
      cat: product.cat,
      sizeId,
      finishId,
      sizeLabel: currentSize?.label ?? sizeId,
      finishLabel: finishes[finishId]?.label ?? finishId,
      price: pr.price,
      qty,
      imageUrl: mediaUrl(media, "thumbnail"),
      imageAlt: media?.alt,
    });
  };

  return (
    <>
      {hasImages && lightboxIndex !== null && (
        <Lightbox
          images={product.images.map((i) => i.image)}
          index={lightboxIndex}
          onIndexChange={setLightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
      <div className="wrap grid grid-cols-2 items-start gap-[50px] pt-[26px] pb-2.5 max-[880px]:grid-cols-1 max-[880px]:gap-7">
        {/* Galería */}
        <div className="sticky top-[90px] flex flex-col gap-3 max-[880px]:static">
          {hasImages ? (
            <>
              <Placeholder
                world={product.world}
                cat={product.cat}
                label={product.name}
                tag={finishId === "pintada" ? "Pintada a mano" : "Sin pintar"}
                media={product.images[mainIdx]?.image}
                variant="original"
                sizes="(max-width: 880px) 100vw, 50vw"
                zoomable
                style={{ ...mainSwipe.style, aspectRatio: "1", borderRadius: "var(--radius-lg)", cursor: "pointer" }}
                onClick={() => {
                  if (mainSwipe.wasDragging()) return;
                  setLightboxIndex(mainIdx);
                }}
                {...mainSwipe.handlers}
              />
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img, i) => (
                  <Placeholder
                    key={img.image.id}
                    world={product.world}
                    cat={product.cat}
                    label={product.name}
                    media={img.image}
                    variant="original"
                    active={i === mainIdx}
                    className={cn(
                      "opacity-70 transition-opacity duration-150 hover:opacity-100",
                      i === mainIdx && "opacity-100",
                    )}
                    style={{ aspectRatio: "1", cursor: "pointer", borderRadius: "var(--radius)" }}
                    onClick={() => setManualSelection({ key: selectionKey, idx: i })}
                  />
                ))}
              </div>
            </>
          ) : (
            <>
              <Placeholder
                world={product.world}
                cat={product.cat}
                label={product.name}
                tag={finishId === "pintada" ? "Pintada a mano" : "Sin pintar"}
                offset={legacyIdx}
                style={{ ...legacySwipe.style, aspectRatio: "1", borderRadius: "var(--radius-lg)" }}
                {...legacySwipe.handlers}
              />
              <div className="grid grid-cols-4 gap-3">
                {GALLERY_VIEWS.map((v, i) => (
                  <Placeholder
                    key={v}
                    world={product.world}
                    cat={product.cat}
                    label={product.name}
                    offset={i}
                    active={i === legacyIdx}
                    className={cn(
                      "opacity-70 transition-opacity duration-150 hover:opacity-100",
                      i === legacyIdx && "opacity-100",
                    )}
                    style={{ aspectRatio: "1", cursor: "pointer", borderRadius: "var(--radius)" }}
                    onClick={() => setLegacyIdx(i)}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* Info */}
        <div>
          {category && (
            <span className="kicker" style={{ color: product.world === "religioso" ? "var(--color-clay-deep)" : "var(--color-rose-deep)" }}>
              {category.name}
            </span>
          )}
          <h1 className="display">{product.name}</h1>
          <div style={{ display: "flex", gap: 8, margin: "4px 0 0", flexWrap: "wrap" }}>
            {product.internalCode && <Pill kind="outline">{product.internalCode}</Pill>}
            {product.tag && <Pill kind={worldAccent(product.world)}>{product.tag}</Pill>}
            {product.discount && <Pill kind="sale">{product.discount.label}</Pill>}
          </div>
          <p className="max-w-[46ch] text-base text-ink-soft" style={{ marginTop: 16 }}>
            {product.blurb}
          </p>

          <div className="my-5 flex items-baseline gap-3">
            <span className="font-display text-[38px] font-semibold">{ars(pr.price)}</span>
            {pr.was && <span className="text-[19px] text-ink-soft line-through">{ars(pr.was)}</span>}
            {pr.was && (
              <span className="text-[13px] font-bold" style={{ color: "var(--color-flash)" }}>
                Ahorrás {ars(pr.was - pr.price)} ({savePct}%)
              </span>
            )}
          </div>

          {/* TERMINACIÓN */}
          <div className="my-[22px]">
            <div className="mb-[11px] flex items-baseline justify-between">
              <b className="text-[13px] tracking-[0.04em] uppercase">
                <Ico.brush style={{ verticalAlign: "-2px", marginRight: 6 }} />
                Terminación
              </b>
              <span className="text-[13px] text-ink-soft">{finishId ? finishes[finishId].label : "Elegí una opción"}</span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.finishes.map((fid) => {
                const f = finishes[fid];
                const hasFinishDisc = discountApplies(product.discount, sizeId, fid);
                const active = fid === finishId;
                return (
                  <div
                    key={fid}
                    className={cn(optClass, "flex items-center gap-2.5", active && optActiveClass)}
                    onClick={() => {
                      setFinishId(fid);
                      setLastChanged("finish");
                    }}
                  >
                    <span className="h-[22px] w-[22px] shrink-0 rounded-full border border-[rgba(0,0,0,.15)]" style={{ background: f.swatch }}></span>
                    <span>
                      <span className="block text-sm font-semibold">{f.label}</span>
                      <span className="text-[11.5px] text-ink-soft">{f.add > 0 ? `+${ars(f.add)}` : f.sub}</span>
                    </span>
                    {hasFinishDisc && (
                      <span className="absolute -top-[9px] -right-2">
                        <Pill kind="sale">{product.discount!.label}</Pill>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* TAMAÑO (solo Religioso) */}
          {!ownPrice && (
            <div className="my-[22px]">
              <div className="mb-[11px] flex items-baseline justify-between">
                <b className="text-[13px] tracking-[0.04em] uppercase">
                  <Ico.ruler style={{ verticalAlign: "-2px", marginRight: 6 }} />
                  Tamaño
                </b>
                <span className="text-[13px] text-ink-soft">
                  {currentSize ? currentSize.label : ""} · {ars(pr.price)}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {productSizes.map((s) => {
                  const pp = toPriceResult(priceMap[`${s.id}|${displayFinishId}`], product.discount?.label);
                  const hasSizeDisc = discountApplies(product.discount, s.id, displayFinishId);
                  const active = s.id === sizeId;
                  return (
                    <div
                      key={s.id}
                      className={cn(optClass, active && optActiveClass)}
                      onClick={() => {
                        setSizeId(s.id);
                        setSizeSelected(true);
                        setLastChanged("size");
                      }}
                    >
                      <span className="block text-sm font-semibold">{s.label}</span>
                      <span className="text-[11.5px] text-ink-soft">{ars(pp.price)}</span>
                      {hasSizeDisc && (
                        <span className="absolute -top-[9px] -right-2">
                          <Pill kind="sale">{product.discount!.label}</Pill>
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CANTIDAD + ACCIONES */}
          <div className="my-[26px] mb-5 flex flex-wrap items-center gap-3">
            <QtyStepper value={qty} onChange={setQty} />
            <Button variant="dark" size="lg" onClick={addToCart} disabled={!finishId}>
              <Ico.cart style={{ fontSize: 18 }} /> Agregar al pedido
            </Button>
            <LinkButton
              variant="wa"
              href={waLink(
                store.whatsapp,
                `¡Hola! Me interesa: ${product.name}\n${ownPrice ? "" : `Tamaño: ${currentSize ? currentSize.label : sizeId}\n`}Terminación: ${finishId ? finishes[finishId].label : "Sin elegir"}\nCantidad: ${qty}\nPrecio ref.: ${ars(pr.price)} c/u`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              <Ico.wa style={{ fontSize: 18 }} /> Consultar
            </LinkButton>
          </div>
          {!finishId && (
            <p className="text-ink-soft" style={{ fontSize: 13, marginTop: -14, marginBottom: 6 }}>
              Elegí una terminación para agregar al pedido.
            </p>
          )}
          <p className="text-ink-soft" style={{ fontSize: 13, marginTop: -6 }}>
            No se paga en la web. Sumás al pedido y coordinamos pago y envío por WhatsApp o email.
          </p>

          <div className="mt-[22px] flex flex-col gap-3 border-t border-line pt-5">
            <div className="flex items-start gap-3 text-sm">
              <span className="w-5 shrink-0 text-ink-soft">
                <Ico.truck />
              </span>
              <div>
                <b>Envíos a todo el país.</b> <span className="text-ink-soft">Coordinamos por correo o transporte según la zona.</span>
              </div>
            </div>
            <div className="flex items-start gap-3 text-sm">
              <span className="w-5 shrink-0 text-ink-soft">
                <Ico.brush />
              </span>
              <div>
                <b>Pintada a mano.</b> <span className="text-ink-soft">Cada pieza pintada es única; puede variar levemente.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap section">
        <div className="sec-head">
          <div>
            <span className="kicker">También te puede gustar</span>
            <h2 style={{ fontSize: 30 }}>Relacionados</h2>
          </div>
        </div>
        {related.length === 0 ? (
          <EmptyState message="Sin productos relacionados por ahora." />
        ) : (
          <div className="grid grid-4">
            {related.map((rp) => {
              const cat = categories.find((c) => c.id === rp.cat);
              return (
                <ProductCard
                  key={rp.id}
                  product={rp}
                  categoryName={cat?.name ?? ""}
                  allSizes={allSizes}
                  finishes={finishes}
                />
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
