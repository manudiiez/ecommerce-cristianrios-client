import type { Store, WhatsAppItem, World } from "@/lib/api";
import { WhatsappItemsGrid } from "@/components/features/catalog/whatsapp-items-grid";
import { LinkButton } from "@/components/ui/button";
import { Ico } from "@/components/ui/icon";

interface WaTeaserProps {
  worlds: World[];
  items: WhatsAppItem[];
  store: Store;
}

export function WaTeaser({ worlds, items, store }: WaTeaserProps) {
  const india = worlds.find((w) => w.id === "india");
  if (items.length === 0) return null;

  return (
    <section className="section">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <span className="kicker">Solo por WhatsApp</span>
            <h2>{india?.name ?? "Sahumerios, velas e inciensos"}</h2>
          </div>
        </div>
        {india?.blurb && (
          <p className="text-ink-soft" style={{ maxWidth: "60ch", marginTop: -12, marginBottom: 8 }}>
            {india.blurb}
          </p>
        )}
        <p className="text-ink-soft" style={{ maxWidth: "60ch", marginBottom: 24 }}>
          Estos productos rotan mucho de stock, así que los atendemos personalmente. Consultá disponibilidad y
          fragancias del día por WhatsApp.
        </p>
        <WhatsappItemsGrid items={items.slice(0, 4)} store={store} world="india" />
        <div style={{ textAlign: "center" }}>
          <LinkButton variant="wa" size="lg" href="/india">
            <Ico.wa style={{ fontSize: 20 }} /> Ver catálogo completo
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
