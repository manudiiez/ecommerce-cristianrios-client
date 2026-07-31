import { FeaturedRow } from "@/components/features/home/featured-row";
import { FlashCarousel } from "@/components/features/home/flash-carousel";
import { FlashTeaser } from "@/components/features/home/flash-teaser";
import { IndiaTeaser } from "@/components/features/home/india-teaser";
import { KitsTeaser } from "@/components/features/home/kits-teaser";
import { SplitEntry } from "@/components/features/home/split-entry";
import { Strip } from "@/components/features/home/strip";
import { WaTeaser } from "@/components/features/home/wa-teaser";
import { api } from "@/lib/api";

export default async function HomePage() {
  const [worlds, categories, featuredReligioso, featuredHolistico, kits, flash, allSizes, finishes, soonestFlash, store, waItems] =
    await Promise.all([
      api.catalog.getWorlds(),
      api.catalog.getCategories(),
      api.products.getFeatured("religioso", 8),
      api.products.getFeatured("holistico", 8),
      api.kits.getAll(),
      api.flash.getAll(),
      api.catalog.getAllSizes(),
      api.catalog.getFinishes(),
      api.flash.getSoonest(),
      api.store.get(),
      api.catalog.getWhatsappItems(),
    ]);
  const liveFlash = flash.filter((d) => d.endsAt > Date.now());

  return (
    <main id="main">
      <SplitEntry worlds={worlds} categories={categories} store={store} />
      <IndiaTeaser />
      <Strip />
      {liveFlash.length > 0 && <FlashCarousel deals={liveFlash} />}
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
