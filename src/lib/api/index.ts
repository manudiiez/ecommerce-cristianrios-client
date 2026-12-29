import { catalogService } from "./services/catalog.service";
import { kitsService } from "./services/kits.service";
import { ordersService } from "./services/orders.service";
import { pricingService } from "./services/pricing.service";
import { productsService } from "./services/products.service";
import { storeService } from "./services/store.service";
import type { World, WorldSlug } from "./types";

export const api = {
  store: storeService,
  catalog: catalogService,
  products: productsService,
  kits: kitsService,
  orders: ordersService,
  pricing: pricingService,
};

export * from "./types";
export * from "./errors";
export { safeCall } from "./safe";
export { DEFAULT_STORE } from "./store-fallback";
export type { CreateOrderInput } from "./services/orders.service";

export function getHeroWorlds(worlds: World[]): World[] {
  return worlds.filter((w) => w.order === 1 || w.order === 2).sort((a, b) => a.order - b.order);
}

/** Orden de los mundos en el menú. Es fijo: no depende del campo "orden" del
 * panel, que define cuáles son los dos mundos principales (getHeroWorlds). */
const MENU_ORDER: WorldSlug[] = ["religioso", "holistico", "tienda", "india"];

export function sortWorldsForMenu(worlds: World[]): World[] {
  const position = (w: World) => {
    const i = MENU_ORDER.indexOf(w.id);
    return i === -1 ? MENU_ORDER.length : i;
  };
  return [...worlds].sort((a, b) => position(a) - position(b));
}
