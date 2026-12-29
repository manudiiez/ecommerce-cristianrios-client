import { FeaturedSection } from "@/components/features/home/featured-section";
import { HelpBanner } from "@/components/features/home/help-banner";
import { HowToBuy } from "@/components/features/home/how-to-buy";
import { WorldDoors } from "@/components/features/home/world-doors";
import { api, DEFAULT_STORE, safeCall, type WorldId } from "@/lib/api";

const FEATURED_LIMIT = 8;

const FEATURED_SECTIONS: { world: WorldId; title: string; linkLabel: string }[] = [
  { world: "religioso", title: "Figuras religiosas destacadas", linkLabel: "Ver todas" },
  { world: "holistico", title: "Figuras holísticas destacadas", linkLabel: "Ver todas" },
  { world: "tienda", title: "Productos destacados", linkLabel: "Ver la tienda" },
];

export default async function HomePage() {
  const [featured, categories, allSizes, finishes, store] = await Promise.all([
    Promise.all(
      FEATURED_SECTIONS.map(({ world }) =>
        safeCall(() => api.products.getFeatured(world, FEATURED_LIMIT), [], `products.getFeatured ${world} (home)`),
      ),
    ),
    safeCall(() => api.catalog.getCategories(), [], "catalog.getCategories (home)"),
    safeCall(() => api.catalog.getAllSizes(), null, "catalog.getAllSizes (home)"),
    safeCall(() => api.catalog.getFinishes(), null, "catalog.getFinishes (home)"),
    safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (home)"),
  ]);

  return (
    <main id="main">
      <WorldDoors />
      {/* Sin tamaños o acabados no se puede calcular el precio de las tarjetas. */}
      {allSizes &&
        finishes &&
        FEATURED_SECTIONS.map((section, i) => (
          <FeaturedSection
            key={section.world}
            {...section}
            products={featured[i]}
            categories={categories}
            allSizes={allSizes}
            finishes={finishes}
          />
        ))}
      <HowToBuy />
      <HelpBanner store={store} />
    </main>
  );
}
