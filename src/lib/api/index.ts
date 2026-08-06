import { catalogService } from "./services/catalog.service";
import { flashService } from "./services/flash.service";
import { kitsService } from "./services/kits.service";
import { ordersService } from "./services/orders.service";
import { pricingService } from "./services/pricing.service";
import { productsService } from "./services/products.service";
import { storeService } from "./services/store.service";
import type { World } from "./types";

export const api = {
  store: storeService,
  catalog: catalogService,
  products: productsService,
  kits: kitsService,
  flash: flashService,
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
