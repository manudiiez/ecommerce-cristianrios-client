import { FeaturedRow } from "@/components/features/home/featured-row";
import { FlashCarousel } from "@/components/features/home/flash-carousel";
import { FlashTeaser } from "@/components/features/home/flash-teaser";
import { IndiaTeaser } from "@/components/features/home/india-teaser";
import { KitsTeaser } from "@/components/features/home/kits-teaser";
import { SplitEntry } from "@/components/features/home/split-entry";
import { Strip } from "@/components/features/home/strip";
import { WaTeaser } from "@/components/features/home/wa-teaser";
import { EmptyState } from "@/components/ui/empty-state";
import { api, DEFAULT_STORE, safeCall } from "@/lib/api";

export default async function HomePage() {
  const [worlds, categories, featuredReligioso, featuredHolistico, kits, flash, allSizes, finishes, soonestFlash, store, waItems] =
    await Promise.all([
      api.catalog.getWorlds(),
      safeCall(() => api.catalog.getCategories(), [], "catalog.getCategories (home)"),
      safeCall(() => api.products.getFeatured("religioso", 8), [], "products.getFeatured religioso (home)"),
      safeCall(() => api.products.getFeatured("holistico", 8), [], "products.getFeatured holistico (home)"),
      safeCall(() => api.kits.getAll(), [], "kits.getAll (home)"),
      safeCall(() => api.flash.getAll(), [], "flash.getAll (home)"),
      api.catalog.getAllSizes(),
      api.catalog.getFinishes(),
      safeCall(() => api.flash.getSoonest(), null, "flash.getSoonest (home)"),
      safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (home)"),
      safeCall(() => api.catalog.getWhatsappItems(), [], "catalog.getWhatsappItems (home)"),
    ]);
  const liveFlash = flash.filter((d) => d.endsAt > Date.now());

  return (
    <main id="main">
      <SplitEntry worlds={worlds} categories={categories} store={store} />
      <IndiaTeaser />
      <Strip />
      {liveFlash.length > 0 ? (
        <FlashCarousel deals={liveFlash} />
      ) : (
        <section className="section">
          <div className="wrap">
            <EmptyState message="No hay ofertas flash activas en este momento." />
          </div>
        </section>
      )}
      <FeaturedRow
        world="religioso"
        kicker="Lo más pedido"
        title="Destacados · Religioso"
        products={featuredReligioso}
        worlds={worlds}
        categories={categories}
        allSizes={allSizes}
        finishes={finishes}
      />
      <FeaturedRow
        world="holistico"
        kicker="Para tu ritual"
        title="Destacados · Holístico"
        products={featuredHolistico}
        worlds={worlds}
        categories={categories}
        allSizes={allSizes}
        finishes={finishes}
      />
      {soonestFlash && <FlashTeaser deal={soonestFlash} />}
      <KitsTeaser kits={kits} />
      <hr className="h-px border-0 bg-line" />
      <WaTeaser worlds={worlds} items={waItems} store={store} />
    </main>
  );
}
