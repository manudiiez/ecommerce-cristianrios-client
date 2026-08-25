import type { Metadata } from "next";
import { Crumb } from "@/components/features/catalog/crumb";
import { KitCard } from "@/components/features/catalog/kit-card";
import { EmptyState } from "@/components/ui/empty-state";
import { api, safeCall } from "@/lib/api";

export const metadata: Metadata = {
  title: "Kits y Combos de Figuras Religiosas y Holísticas",
  description: "Kits y combos de figuras de yeso a precio especial. Ideales para revender o regalar completo.",
  alternates: { canonical: "/kits" },
};

export default async function KitsPage() {
  const kits = await safeCall(() => api.kits.getAll(), [], "kits.getAll (kits)");

  return (
    <main className="animate-fade-in" id="main">
      <Crumb trail={[{ label: "Inicio", href: "/" }, { label: "Kits y combos" }]} />
      <div className="wrap cat-banner">
        <span className="kicker">Combos a precio menor</span>
        <h1 className="display">Kits y combos</h1>
        <p>Conjuntos armados de figuras a un precio especial. Ideales para revender o para regalar completo.</p>
      </div>
      <div className="wrap section" style={{ paddingTop: 30 }}>
        {kits.length === 0 ? (
          <EmptyState message="Todavía no hay kits disponibles por el momento." />
        ) : (
          <div className="grid grid-3">
            {kits.map((k) => (
              <KitCard key={k.id} kit={k} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
