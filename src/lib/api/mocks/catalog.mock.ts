import type { WhatsAppItem } from "../types";
import type { CatalogService } from "../services/catalog.service";
import { categoriesData } from "./data/categories.data";
import { finishesData } from "./data/finishes.data";
import { mockMedia } from "./data/media.mock";
import { allSizesData, sizesForWorld } from "./data/sizes.data";
import { whatsappItemsData } from "./data/whatsapp-items.data";
import { worldsData } from "./data/worlds.data";

const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

const allWhatsappItems: WhatsAppItem[] = whatsappItemsData.map((item, i) => ({
  ...item,
  image: i % 7 === 6 ? null : mockMedia(`wa-${item.cat}-${item.id}`, item.name),
}));

export const catalogMock: CatalogService = {
  async getWorlds() {
    await delay();
    return [...worldsData].sort((a, b) => a.order - b.order);
  },
  async getCategories() {
    await delay();
    return categoriesData;
  },
  async getCategoryById(id) {
    await delay();
    return categoriesData.find((c) => c.id === id) ?? null;
  },
  async getSizesForWorld(world) {
    await delay();
    return Object.values(sizesForWorld(world));
  },
  async getAllSizes() {
    await delay();
    return allSizesData;
  },
  async getFinishes() {
    await delay();
    return finishesData;
  },
  async getWhatsappItems(filters) {
    await delay();
    return allWhatsappItems.filter(
      (i) => (!filters?.cat || i.cat === filters.cat) && (!filters?.world || i.world === filters.world),
    );
  },
};
