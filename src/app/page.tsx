import { FeaturedRow } from "@/components/features/home/featured-row";
import { FlashCarousel } from "@/components/features/home/flash-carousel";
import { FlashTeaser } from "@/components/features/home/flash-teaser";
import { KitsTeaser } from "@/components/features/home/kits-teaser";
import { NavMap } from "@/components/features/home/nav-map";
import { Strip } from "@/components/features/home/strip";
import { WaTeaser } from "@/components/features/home/wa-teaser";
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
      <NavMap worlds={worlds} />
      <Strip />
      {liveFlash.length > 0 && <FlashCarousel deals={liveFlash} />}
      <FeaturedRow
        world="religioso"
        kicker="Lo más pedido"
        title="Figuras Religiosas Destacadas"
        products={featuredReligioso}
        worlds={worlds}
        categories={categories}
        allSizes={allSizes}
        finishes={finishes}
      />
      <FeaturedRow
        world="holistico"
        kicker="Para tu ritual"
        title="Regalería Holística Destacada"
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

      <section className="section" style={{ paddingBlock: 30 }}>
        <div className="wrap">
          <span className="kicker">Sobre {store.name}</span>
          <h2 className="display" style={{ fontSize: 24, margin: "6px 0 10px" }}>
            Figuras religiosas de yeso y regalería holística
          </h2>
          <p className="text-ink-soft" style={{ maxWidth: "68ch", fontSize: 14.5 }}>
            En {store.name} trabajamos figuras religiosas en yeso —vírgenes, santos, cruces y
            ángeles— y regalería holística con budas, elefantes y hornillos, además de productos
            importados de India. Comprá figuras de yeso por WhatsApp, sin pago online, con envíos a
            todo el país.
          </p>
        </div>
      </section>
    </main>
  );
}
