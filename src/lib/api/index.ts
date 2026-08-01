import { USE_MOCKS } from "./config";
import { catalogMock } from "./mocks/catalog.mock";
import { flashMock } from "./mocks/flash.mock";
import { kitsMock } from "./mocks/kits.mock";
import { ordersMock } from "./mocks/orders.mock";
import { pricingMock } from "./mocks/pricing.mock";
import { productsMock } from "./mocks/products.mock";
import { storeMock } from "./mocks/store.mock";
import { catalogService } from "./services/catalog.service";
import { flashService } from "./services/flash.service";
import { kitsService } from "./services/kits.service";
import { ordersService } from "./services/orders.service";
import { pricingService } from "./services/pricing.service";
import { productsService } from "./services/products.service";
import { storeService } from "./services/store.service";
import type { World } from "./types";

export const api = {
  store: USE_MOCKS ? storeMock : storeService,
  catalog: USE_MOCKS ? catalogMock : catalogService,
  products: USE_MOCKS ? productsMock : productsService,
  kits: USE_MOCKS ? kitsMock : kitsService,
  flash: USE_MOCKS ? flashMock : flashService,
  orders: USE_MOCKS ? ordersMock : ordersService,
  pricing: USE_MOCKS ? pricingMock : pricingService,
};

export * from "./types";
export * from "./errors";
export { safeCall } from "./safe";
export { DEFAULT_STORE } from "./store-fallback";
export type { CreateOrderInput } from "./services/orders.service";

export function getHeroWorlds(worlds: World[]): World[] {
  return worlds.filter((w) => w.order === 1 || w.order === 2).sort((a, b) => a.order - b.order);
}
