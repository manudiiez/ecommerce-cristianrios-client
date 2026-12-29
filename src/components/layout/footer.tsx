import Link from "next/link";
import type { Category, Size, Store, World, WorldSlug } from "@/lib/api";
import { getHeroWorlds } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/button";
import { breakAfterCommas, mailLink, waLink } from "@/lib/utils";

interface FooterProps {
  categories: Category[];
  store: Store;
  worlds: World[];
  /** Tamaños de los mundos principales que no tienen categorías. */
  sizesByWorld: Partial<Record<WorldSlug, Size[]>>;
}

const MAX_LINKS = 10;

/** Hasta 10 categorías del mundo; si no tiene ninguna, sus tamaños. */
function worldLinks(world: World, categories: Category[], sizes: Size[]) {
  const own = categories.filter((c) => c.world === world.id);
  const links = own.length
    ? own.map((c) => ({ href: `/categoria/${c.id}`, label: c.name }))
    : sizes.map((s) => ({ href: `/${world.id}?size=${encodeURIComponent(s.id)}`, label: s.label }));
  return links.slice(0, MAX_LINKS);
}

const h5Class = "mb-3.5 text-[13px] font-semibold tracking-[0.14em] text-paper uppercase";
const ulClass = "flex flex-col gap-[9px] text-sm list-none m-0 p-0";
const linkClass = "cursor-pointer hover:text-paper";

export function Footer({ categories, store, worlds, sizesByWorld }: FooterProps) {
  const [w1, w2] = getHeroWorlds(worlds);

  return (
    <footer className="mt-[70px] bg-ink text-[color-mix(in_oklab,var(--color-paper)_80%,transparent)]">
      <div className="wrap grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)] gap-9 pt-14 pb-10 max-[820px]:grid-cols-2 max-[820px]:gap-7 max-[480px]:grid-cols-1">
        <div>
          <b className="font-display block text-[26px] text-paper">{store.name}</b>
          {store.tagline && <span className="script text-[22px] text-rose">{store.tagline}</span>}
          <p style={{ maxWidth: "34ch", marginTop: 14, fontSize: 15, lineHeight: 1.6 }}>
            Distribuidora de figuras en yeso y regalería holística. Hacé tu pedido por la web y
            coordinamos pago y envío por WhatsApp o email.
          </p>
          <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
            <LinkButton
              variant="wa"
              size="sm"
              href={waLink(store.whatsapp, `¡Hola ${store.name}! Quería hacer una consulta 🙂`)}
              target="_blank"
              rel="noreferrer"
            >
              <Ico.wa /> WhatsApp
            </LinkButton>
            <LinkButton
              variant="ghost"
              size="sm"
              style={{ borderColor: "rgba(255,255,255,.25)", color: "var(--color-paper)" }}
              href={mailLink(store.email, "Consulta", `Hola ${store.name},`)}
            >
              <Ico.mail /> Email
            </LinkButton>
          </div>
        </div>
        {[w1, w2].map((w) => (
          <div key={w.id}>
            <h5 className={h5Class}>{w.name}</h5>
            <ul className={ulClass}>
              {worldLinks(w, categories, sizesByWorld[w.id] ?? []).map((l) => (
                <li key={l.href} className="wrap-anywhere">
                  <Link href={l.href} className={linkClass}>
                    {breakAfterCommas(l.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h5 className={h5Class}>Comprar</h5>
          <ul className={ulClass}>
            <li>
              <Link href="/kits" className={linkClass}>
                Kits y combos
              </Link>
            </li>
            <li>
              <Link href="/tienda" className={linkClass}>
                Tienda
              </Link>
            </li>
            <li>
              <Link href="/contacto" className={linkClass}>
                Cómo comprar
              </Link>
            </li>
            <li>
              <Link href="/india" className={linkClass}>
                Mundo India
              </Link>
            </li>
            <li style={{ marginTop: 8, opacity: 0.95 }}>{store.whatsappDisplay ?? store.whatsapp}</li>
            <li style={{ opacity: 0.95 }}>{store.email}</li>
            {store.instagram && <li style={{ opacity: 0.95 }}>{store.instagram}</li>}
          </ul>
        </div>
      </div>
      <div className="wrap flex flex-wrap justify-between gap-4 border-t border-[rgba(255,255,255,.12)] py-5 text-[12.5px]">
        <span>
          © {new Date().getFullYear()} {store.name}
          {store.tagline ? ` · ${store.tagline}` : ""}. 
        </span>
        <span>No se realizan pagos online — coordinamos por WhatsApp o email.</span>
      </div>
    </footer>
  );
}
