import type { Metadata } from "next";
import { Crumb } from "@/components/features/catalog/crumb";
import { StoreCatalog } from "@/components/features/tienda/store-catalog";
import { api, safeCall } from "@/lib/api";

export const metadata: Metadata = {
  title: "Tienda",
  description: "Velas, lámparas, pesebres y más productos para todos los días. Hacé tu pedido por la web y coordinamos por WhatsApp.",
  alternates: { canonical: "/tienda" },
};

export default async function TiendaPage() {
  const [worlds, categories, products, allSizes, finishes] = await Promise.all([
    api.catalog.getWorlds(),
    api.catalog.getCategories(),
    safeCall(() => api.products.getAll({ world: "tienda" }), [], "products.getAll (tienda)"),
    api.catalog.getAllSizes(),
    api.catalog.getFinishes(),
  ]);
  const w = worlds.find((x) => x.id === "tienda");
  const name = w?.name ?? "Tienda";

  return (
    <main className="animate-fade-in" id="main">
      <Crumb trail={[{ label: "Inicio", href: "/" }, { label: name }]} />

      <div className="world-band tienda">
        <div className="mx-auto max-w-[1240px] px-7 max-[640px]:px-[18px] cat-banner">
          <span className="kicker" style={{ color: "var(--color-spice-deep)" }}>
            {w?.kicker ?? "Para todos los días"}
          </span>
          <h1 className="display">{name}</h1>
          {w?.blurb && <p>{w.blurb}</p>}
        </div>
      </div>

      <div className="mx-auto max-w-[1240px] px-7 max-[640px]:px-[18px] section" style={{ paddingTop: 28 }}>
        <StoreCatalog
          products={products}
          categories={categories}
          storeCats={categories.filter((c) => c.world === "tienda")}
          allSizes={allSizes}
          finishes={finishes}
        />
      </div>
    </main>
  );
}
