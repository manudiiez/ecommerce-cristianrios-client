import type { Finish, PriceQuote, PriceResult, Product, ProductDiscount, Size, WorldId } from "@/lib/api";

export function round100(n: number) {
  return Math.round(n / 100) * 100;
}

/**
 * Determina si un descuento de producto aplica a una combinación tamaño+terminación.
 * Ambos filtros (acabado y tamaño) son un AND: los dos deben pasar.
 */
export function discountApplies(discount: ProductDiscount | undefined, sizeId: string, finishId: string): boolean {
  if (!discount) return false;
  const finishOk = discount.scope === "all" || discount.scope === `finish:${finishId}`;
  const sizeOk = discount.sizeScope !== "specific" || (discount.sizes?.includes(sizeId) ?? false);
  return finishOk && sizeOk;
}

const NO_PRICE: PriceResult = { price: 0, was: null, hasDiscount: false };

/**
 * Holístico tiene precio propio por producto: el tamaño solo agrupa y ordena.
 * Religioso sigue con el precio del tamaño. Igual que `usesOwnPrice` del panel.
 */
export function usesOwnPrice(world: WorldId | "flash"): boolean {
  return world === "holistico";
}

type PricedProduct = Pick<Product, "world" | "price" | "paintedPrice" | "discount">;

/** Precio base (sin descuento) para un acabado; null si no se vende con ese acabado. */
export function basePrice(product: PricedProduct, size: Size | undefined, finishId: string): number | null {
  if (usesOwnPrice(product.world)) return finishId === "pintada" ? product.paintedPrice : product.price;
  if (!size || size.price == null) return null;
  return size.price + (finishId === "pintada" ? size.paintedAdd || 0 : 0);
}

/**
 * Precio para una combinación tamaño+terminación, aplicando descuentos.
 * Religioso: precio plano del tamaño. Holístico: precio propio del producto.
 */
export function priceFor(
  product: PricedProduct,
  size: Size | undefined,
  finish: Finish | undefined,
  finishId: string,
): PriceResult {
  if (!finish) return NO_PRICE;
  const base = basePrice(product, size, finishId);
  if (base == null) return NO_PRICE;
  let price = base;
  let was: number | null = null;
  const d = product.discount;
  if (discountApplies(d, size?.id ?? "", finishId)) {
    was = price;
    price = round100(price * (1 - d!.pct / 100));
  }
  return { price, was, saveLabel: d?.label, hasDiscount: was !== null };
}

/**
 * Precio "desde" para tarjetas.
 * Religioso: primer tamaño disponible, primera terminación.
 * Holístico: el menor entre los acabados con precio.
 */
export function fromPrice(
  product: Product,
  allSizes: Record<string, Size>,
  finishes: Record<string, Finish>,
): PriceResult {
  const size = allSizes[product.availableSizes[0]];
  if (usesOwnPrice(product.world)) {
    const options = product.finishes
      .map((fid) => priceFor(product, size, finishes[fid], fid))
      .filter((r) => r.price > 0);
    return options.reduce((min, r) => (r.price < min.price ? r : min), options[0] ?? NO_PRICE);
  }
  const finishId = product.finishes[0];
  return priceFor(product, size, finishes[finishId], finishId);
}

export function worldAccent(world: WorldId | "flash"): "clay" | "rose" {
  return world === "religioso" ? "clay" : "rose";
}

/**
 * Adapta la respuesta de /api/pricing/quote (calculada en el server) a la
 * forma PriceResult que ya consumen los componentes. No hace ningún cálculo.
 */
export function toPriceResult(quote: PriceQuote | undefined, discountLabel?: string): PriceResult {
  if (!quote) return { price: 0, was: null, hasDiscount: false };
  return {
    price: quote.price,
    was: quote.was ?? null,
    saveLabel: discountLabel,
    hasDiscount: quote.was !== undefined,
  };
}
