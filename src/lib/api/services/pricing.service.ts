import { payloadPost } from "../payload/client";
import type { PriceQuote } from "../types";

export interface PricingQuoteInput {
  productSlug: string;
  /** Obligatorio en Religioso; en Holístico y Tienda se omite. */
  sizeSlug?: string;
  /** Obligatorio en Religioso y Holístico; en Tienda se omite. */
  finishSlug?: string;
  /** Solo Tienda: obligatorio si el producto tiene variaciones. */
  variantId?: string;
}

export interface PricingService {
  quote(input: PricingQuoteInput): Promise<PriceQuote>;
}

export const pricingService: PricingService = {
  async quote(input) {
    return payloadPost<PriceQuote>("/pricing/quote", input);
  },
};
