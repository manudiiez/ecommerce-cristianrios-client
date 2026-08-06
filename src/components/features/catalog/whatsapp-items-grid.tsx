import type { Store, WhatsAppItem, WorldSlug } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { EmptyState } from "@/components/ui/empty-state";
import { Placeholder } from "@/components/ui/placeholder";
import { ars, waLink } from "@/lib/utils";

export function WhatsappItemsGrid({
  items,
  store,
  world,
}: {
  items: WhatsAppItem[];
  store: Store;
  world: WorldSlug;
}) {
  if (items.length === 0) {
    return <EmptyState message="No hay productos disponibles por WhatsApp en este momento." />;
  }

  return (
    <div className="wa-gallery" style={{ marginBottom: 40 }}>
      {items.map((item, i) => (
        <a
          key={item.id}
          className="wa-tile"
          href={waLink(store.whatsapp, item.waMessage)}
          target="_blank"
          rel="noreferrer"
        >
          <Placeholder world={world} label={item.name} offset={i} media={item.image} />
          <span className="nm">{item.name}</span>
          <span className="text-ink-soft" style={{ fontSize: 12.5, lineHeight: 1.45, display: "block" }}>
            {item.blurb}
          </span>
          <span className="text-ink-soft" style={{ fontSize: 12.5, display: "inline-flex", gap: 6, alignItems: "center" }}>
            <Ico.wa style={{ fontSize: 13, color: "#25D366" }} /> {item.price != null ? ars(item.price) : "Consultar"}
          </span>
        </a>
      ))}
    </div>
  );
}
