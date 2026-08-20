import type { Metadata } from "next";
import { Crumb } from "@/components/features/catalog/crumb";
import { WhatsappItemsGrid } from "@/components/features/catalog/whatsapp-items-grid";
import { Ico } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/button";
import { pillBase } from "@/components/ui/pill";
import { api, DEFAULT_STORE, safeCall } from "@/lib/api";
import { cn, waLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Mundo India — Regalería Holística Importada",
  description: "Productos importados de India: regalería holística y figuras para decorar y meditar.",
  alternates: { canonical: "/india" },
};

export default async function IndiaPage() {
  const [worlds, items, store] = await Promise.all([
    api.catalog.getWorlds(),
    safeCall(() => api.catalog.getWhatsappItems(), [], "catalog.getWhatsappItems (india)"),
    safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (india)"),
  ]);
  const world = worlds.find((w) => w.id === "india")!;
  const consulta = `¡Hola ${store.name}! Quería ver el catálogo completo de Mundo India.\n¿Qué productos importados tenés disponibles?`;

  return (
    <main className="animate-fade-in" id="main">
      <Crumb trail={[{ label: "Inicio", href: "/" }, { label: world.name }]} />
      <div className="wrap">
        <div className="india-hero">
          <div className="tex"></div>
          <span className={cn(pillBase, "border border-white/40 bg-white/20 text-white")} style={{ position: "relative" }}>
            ✦ {world.kicker}
          </span>
          <h1 className="display">{world.name}</h1>
          <p>{world.blurb}</p>
          <LinkButton
            variant="wa"
            size="lg"
            href={waLink(store.whatsapp, consulta)}
            target="_blank"
            rel="noreferrer"
            style={{ position: "relative" }}
          >
            <Ico.wa style={{ fontSize: 20 }} /> Ver catálogo completo por WhatsApp
          </LinkButton>
        </div>
        <div className="wa-note">
          <Ico.chat style={{ fontSize: 20, color: "#128C4B", flexShrink: 0, marginTop: 2 }} />
          <div>
            <b>¿Por qué se pide por WhatsApp?</b>
            <p className="text-ink-soft" style={{ margin: "4px 0 0", fontSize: 13.5 }}>
              Tenemos muchísimos productos importados —de Sagrada Madre, Iluminarte, piezas propias de India y
              más— y no entran todos en la web. Te pasamos el catálogo completo actualizado por chat.
            </p>
          </div>
        </div>

        <div className="sec-head" style={{ marginTop: 10 }}>
          <div>
            <span className="kicker">Una probadita</span>
            <h2 style={{ fontSize: 30 }}>Una muestra chica — el catálogo completo tiene mucho más</h2>
          </div>
        </div>
        <WhatsappItemsGrid items={items} store={store} world="india" />

        <div style={{ marginTop: 34, marginBottom: 10, textAlign: "center" }}>
          <p className="text-ink-soft" style={{ margin: "0 0 14px", fontSize: 14 }}>
            ¿No viste lo que buscabas? Esto es solo una muestra chica de todo lo que tenemos.
          </p>
          <LinkButton variant="wa" size="lg" href={waLink(store.whatsapp, consulta)} target="_blank" rel="noreferrer">
            <Ico.wa style={{ fontSize: 20 }} /> Pedí el catálogo completo por WhatsApp
          </LinkButton>
        </div>
      </div>
    </main>
  );
}
