import Link from "next/link";
import { Crumb } from "@/components/features/catalog/crumb";
import { WhatsappItemsGrid } from "@/components/features/catalog/whatsapp-items-grid";
import { Ico } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/button";
import { pillBase } from "@/components/ui/pill";
import { api } from "@/lib/api";
import { cn, waLink } from "@/lib/utils";

export default async function IndiaPage() {
  const [worlds, categories, items, store] = await Promise.all([
    api.catalog.getWorlds(),
    api.catalog.getCategories(),
    api.catalog.getWhatsappItems({ world: "india" }),
    api.store.get(),
  ]);
  const world = worlds.find((w) => w.id === "india")!;
  const waCats = categories.filter((c) => c.world === "india" && c.mode === "whatsapp");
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

        {waCats.length > 0 && (
          <div style={{ marginTop: 10, marginBottom: 30 }}>
            <div className="sec-head" style={{ marginBottom: 18 }}>
              <div>
                <span className="kicker">Categorías</span>
                <h2 style={{ fontSize: 26, margin: "4px 0 0" }}>Explorá por tipo de producto</h2>
              </div>
            </div>
            <div className="flex flex-wrap gap-[10px]">
              {waCats.map((c) => (
                <Link
                  key={c.id}
                  href={`/categoria/${c.id}`}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-line-strong bg-surface py-[9px] px-[15px] text-[13.5px] font-semibold transition duration-150 hover:border-ink"
                >
                  <Ico.wa style={{ fontSize: 16, color: "#25D366" }} /> {c.name}{" "}
                  <span className="font-medium text-ink-soft">· {c.count}+ opciones</span>
                </Link>
              ))}
            </div>
          </div>
        )}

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
