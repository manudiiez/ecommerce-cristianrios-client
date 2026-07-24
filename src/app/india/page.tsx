import { Crumb } from "@/components/features/catalog/crumb";
import { Ico } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/button";
import { Placeholder } from "@/components/ui/placeholder";
import { pillBase } from "@/components/ui/pill";
import { api } from "@/lib/api";
import { cn, waLink } from "@/lib/utils";

export default async function IndiaPage() {
  const [worlds, items, store] = await Promise.all([
    api.catalog.getWorlds(),
    api.catalog.getWhatsappItems("india"),
    api.store.get(),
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
              Son productos importados que llegan en tandas chicas y van rotando. Para mostrarte solo lo que hay con
              stock real, el catálogo completo te lo pasamos al día por chat.
            </p>
          </div>
        </div>
        <div className="sec-head" style={{ marginTop: 10 }}>
          <div>
            <span className="kicker">Una probadita</span>
            <h2 style={{ fontSize: 30 }}>Algo de lo que suele llegar</h2>
          </div>
        </div>
        <div className="wa-gallery" style={{ marginBottom: 40 }}>
          {items.map((item, i) => (
            <a
              key={item.id}
              className="wa-tile"
              href={waLink(store.whatsapp, item.waMessage)}
              target="_blank"
              rel="noreferrer"
            >
              <Placeholder world="india" cat={item.cat} label={item.name} offset={i} media={item.image} />
              <span className="nm">{item.name}</span>
              <span className="text-ink-soft" style={{ fontSize: 12.5, lineHeight: 1.45, display: "block" }}>
                {item.blurb}
              </span>
              <span className="text-ink-soft" style={{ fontSize: 12.5, display: "inline-flex", gap: 6, alignItems: "center" }}>
                <Ico.wa style={{ fontSize: 13, color: "#25D366" }} /> Consultar
              </span>
            </a>
          ))}
        </div>
      </div>
    </main>
  );
}
