import type { Category, World } from "@/lib/api";
import { WaCategoriesCarousel } from "./wa-categories-carousel";
import { WaCategoryPill } from "./wa-category-pill";

interface WaTeaserProps {
  worlds: World[];
  categories: Category[];
}

export function WaTeaser({ worlds, categories }: WaTeaserProps) {
  const india = worlds.find((w) => w.id === "india");
  const wa = categories.filter((c) => c.mode === "whatsapp");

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
          Estas categorías rotan mucho de stock, así que las atendemos personalmente. Consultá disponibilidad y
          fragancias del día por WhatsApp.
        </p>
        {wa.length > 4 ? (
          <WaCategoriesCarousel categories={wa} />
        ) : (
          <div className="flex flex-wrap gap-[10px]">
            {wa.map((c) => (
              <WaCategoryPill key={c.id} category={c} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
