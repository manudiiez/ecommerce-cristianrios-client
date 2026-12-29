import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { WorldId } from "@/lib/api";
import { Crumb } from "@/components/features/catalog/crumb";
import { IndiaCta } from "@/components/features/catalog/india-cta";
import { ShopCatalog } from "@/components/features/catalog/shop-catalog";
import { api, safeCall } from "@/lib/api";
import { worldAccent } from "@/lib/pricing";
import { WORLD_SEO_COPY, WORLD_SEO_TITLE } from "@/lib/seo";

const WORLD_IDS: WorldId[] = ["religioso", "holistico"];

export async function generateMetadata({ params }: { params: Promise<{ world: string }> }): Promise<Metadata> {
  const { world: worldParam } = await params;
  if (!WORLD_IDS.includes(worldParam as WorldId)) return {};

  const worlds = await safeCall(() => api.catalog.getWorlds(), [], "catalog.getWorlds (metadata world)");
  const world = worlds.find((w) => w.id === worldParam);
  if (!world) return {};

  const title = WORLD_SEO_TITLE[world.id as WorldId] ?? world.name;
  return {
    title,
    description: world.blurb,
    alternates: { canonical: `/${worldParam}` },
    openGraph: { title, description: world.blurb },
    twitter: { title, description: world.blurb },
  };
}

interface WorldPageProps {
  params: Promise<{ world: string }>;
  searchParams: Promise<{ size?: string | string[] }>;
}

export default async function WorldPage({ params, searchParams }: WorldPageProps) {
  const { world: worldParam } = await params;
  const { size } = await searchParams;
  if (!WORLD_IDS.includes(worldParam as WorldId)) notFound();
  const world = worldParam as WorldId;

  const [worlds, categories, products, allSizes, finishes] = await Promise.all([
    api.catalog.getWorlds(),
    api.catalog.getCategories(),
    safeCall(() => api.products.getAll({ world }), [], "products.getAll (world)"),
    api.catalog.getAllSizes(),
    api.catalog.getFinishes(),
  ]);

  const w = worlds.find((x) => x.id === world)!;
  const catalogCats = categories.filter((c) => c.world === world);
  const sizes = await api.catalog.getSizesForWorld(world);
  const accent = worldAccent(world);

  return (
    <main className="animate-fade-in" id="main">
      <Crumb trail={[{ label: "Inicio", href: "/" }, { label: w.name }]} />

      <div className={"world-band " + world}>
        <div className="mx-auto max-w-[1240px] px-7 max-[640px]:px-[18px] cat-banner">
          <span className="kicker" style={{ color: accent === "clay" ? "var(--clay-deep)" : "var(--rose-deep)" }}>
            {w.kicker}
          </span>
          <h1 className="display">{w.name}</h1>
          <p>{w.blurb}</p>
          {WORLD_SEO_COPY[world] && <p style={{ marginTop: 8 }}>{WORLD_SEO_COPY[world]}</p>}
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-7 max-[640px]:px-[18px] section" style={{ paddingTop: 28 }}>
        <div style={{ marginBottom: 14 }}>
          <IndiaCta />
        </div>
        <ShopCatalog
          // Al entrar con otro ?size= (links del footer) el catálogo arranca de nuevo en ese tamaño.
          key={String(size ?? "")}
          initialSizeId={typeof size === "string" ? size : undefined}
          products={products}
          world={world}
          worldSizes={sizes}
          allSizes={allSizes}
          finishes={finishes}
          categories={categories}
          worldCats={catalogCats}
        />
      </div>
    </main>
  );
}
