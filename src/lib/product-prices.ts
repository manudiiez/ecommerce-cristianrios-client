import { api, safeCall } from "@/lib/api";
import type { PriceQuote, Product, Size } from "@/lib/api";
import { basePrice, isStoreWorld, storePriceFor, usesOwnPrice } from "@/lib/pricing";

/**
 * Cotiza en el servidor cada opción comprable del producto y devuelve un mapa
 * clave → precio para la vista de detalle. Si una cotización falla, usa el
 * cálculo local como respaldo.
 *
 * Claves:
 * - Religioso / Holístico: `${sizeId}|${finishId}`. En Holístico el tamaño es
 *   el único del producto (solo agrupa) y no se manda a la cotización.
 * - Tienda: el id de la variación, o "" si el producto no tiene variaciones.
 */
export async function getProductPriceMap(
  product: Product,
  productSizes: Size[],
  allSizes: Record<string, Size>,
): Promise<Record<string, PriceQuote>> {
  if (isStoreWorld(product.world)) {
    const variantIds = product.variants.length ? product.variants.map((v) => v.id) : [""];
    const entries = await Promise.all(
      variantIds.map(async (variantId) => {
        const local = storePriceFor(product, variantId || undefined);
        const fallback: PriceQuote = { price: local.price, ...(local.was != null ? { was: local.was } : {}) };
        const quote = await safeCall(
          () => api.pricing.quote({ productSlug: product.id, ...(variantId ? { variantId } : {}) }),
          fallback,
          `pricing.quote (${product.id}|${variantId || "sin variación"})`,
        );
        return [variantId, quote] as const;
      }),
    );
    return Object.fromEntries(entries);
  }

  const ownPrice = usesOwnPrice(product.world);
  const sizeIds = ownPrice ? [product.availableSizes[0] ?? ""] : productSizes.map((s) => s.id);
  const entries = await Promise.all(
    sizeIds.flatMap((sizeId) =>
      product.finishes.map(async (finishId) => {
        const fallback: PriceQuote = { price: basePrice(product, allSizes[sizeId], finishId) ?? 0 };
        const quote = await safeCall(
          () =>
            api.pricing.quote({
              productSlug: product.id,
              finishSlug: finishId,
              ...(ownPrice ? {} : { sizeSlug: sizeId }),
            }),
          fallback,
          `pricing.quote (${sizeId}|${finishId})`,
        );
        return [`${sizeId}|${finishId}`, quote] as const;
      }),
    ),
  );
  return Object.fromEntries(entries);
}
