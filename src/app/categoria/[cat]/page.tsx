import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Crumb } from "@/components/features/catalog/crumb";
import { IndiaCta } from "@/components/features/catalog/india-cta";
import { StoreCatalog } from "@/components/features/tienda/store-catalog";
import { ShopCatalog } from "@/components/features/catalog/shop-catalog";
import { EmptyState } from "@/components/ui/empty-state";
import { Ico } from "@/components/ui/icon";
import { api, DEFAULT_STORE, safeCall } from "@/lib/api";
import type { WorldId } from "@/lib/api";
import { isStoreWorld, usesOwnPrice, worldAccent } from "@/lib/pricing";
import { WORLD_SEO_TITLE } from "@/lib/seo";
import { breakAfterCommas, cn } from "@/lib/utils";

const catChipClass =
  "inline-flex max-w-full cursor-pointer items-center gap-2 rounded-3xl border border-line-strong bg-surface py-[9px] px-[15px] text-[13.5px] font-semibold transition duration-150 hover:border-ink";

export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const { cat: catId } = await params;
  const [category, store] = await Promise.all([
    safeCall(() => api.catalog.getCategoryById(catId), null, "catalog.getCategoryById (metadata)"),
    safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (metadata categoria)"),
  ]);
  if (!category) return {};

  const worldTitle = WORLD_SEO_TITLE[category.world as WorldId];
  const title = worldTitle ? `${category.name} — ${worldTitle}` : category.name;
  const description = `Descubrí ${category.name} en ${store.name}. Disponible en varios tamaños.`;
  return {
    title,
    description,
    alternates: { canonical: `/categoria/${catId}` },
    openGraph: { title, description },
    twitter: { title, description },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ cat: string }> }) {
  const { cat: catId } = await params;
  const category = await api.catalog.getCategoryById(catId);
  if (!category) notFound();

  const worlds = await api.catalog.getWorlds();
  const w = worlds.find((x) => x.id === category.world)!;
  const catalogWorld = category.world as WorldId;

  const [categories, products, allSizes, finishes, worldSizes] = await Promise.all([
    api.catalog.getCategories(),
    safeCall(() => api.products.getAll({ cat: catId }), [], "products.getAll (categoria)"),
    api.catalog.getAllSizes(),
    api.catalog.getFinishes(),
    api.catalog.getSizesForWorld(catalogWorld),
  ]);
  const siblings = categories.filter((x) => x.world === category.world);
  const accent = worldAccent(catalogWorld);
  const isStore = isStoreWorld(catalogWorld);

  return (
    <main className="animate-fade-in" id="main">
      <Crumb
        trail={[
          { label: "Inicio", href: "/" },
          { label: w.name, href: `/${category.world}` },
          { label: category.name },
        ]}
      />

      <div className={"world-band " + category.world}>
        <div className="mx-auto max-w-[1240px] px-7 max-[640px]:px-[18px] cat-banner">
          <span className="kicker" style={{ color: isStore ? "var(--color-spice-deep)" : accent === "clay" ? "var(--clay-deep)" : "var(--rose-deep)" }}>
            {w.name}
          </span>
          <h1 className="display wrap-anywhere">{breakAfterCommas(category.name)}</h1>
          {!isStore && (
            <p>
              Disponible en varios tamaños.
              {!usesOwnPrice(catalogWorld) && " Precio igual para todas las figuras del mismo tamaño."}
            </p>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-7 max-[640px]:px-[18px]" style={{ padding: "22px 28px 0" }}>
        <div className="flex flex-wrap gap-[10px]">
          {siblings.map((s) => {
            const active = s.id === catId;
            return (
              <Link
                key={s.id}
                href={`/categoria/${s.id}`}
                className={cn(catChipClass, active && "border-ink bg-ink text-paper")}
              >
                <span className="min-w-0 wrap-anywhere">{breakAfterCommas(s.name)}</span>{" "}
                <span className={active ? "text-[color-mix(in_oklab,var(--color-paper)_70%,transparent)] font-medium" : "font-medium text-ink-soft"}>
                  {s.count}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-7 max-[640px]:px-[18px] section" style={{ paddingTop: 26 }}>
        {isStore ? (
          <StoreCatalog
            products={products}
            categories={categories}
            allSizes={allSizes}
            finishes={finishes}
          />
        ) : (
          <>
            <div style={{ marginBottom: 14 }}>
              <IndiaCta />
            </div>
            <div className="sec-head" style={{ marginBottom: 16, alignItems: "center" }}>
              <p className="text-ink-soft" style={{ fontSize: 13, margin: 0, display: "inline-flex", gap: 7, alignItems: "center" }}>
                <Ico.ruler style={{ fontSize: 15 }} /> Organizado por tamaño
              </p>
            </div>

            {products.length > 0 ? (
              <ShopCatalog
                products={products}
                world={catalogWorld}
                worldSizes={worldSizes}
                allSizes={allSizes}
                finishes={finishes}
                categories={categories}
              />
            ) : (
              <EmptyState message="Pronto cargamos productos en esta categoría." />
            )}
          </>
        )}
      </div>
    </main>
  );
}
