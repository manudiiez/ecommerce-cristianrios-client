import Link from "next/link";
import type { World } from "@/lib/api";
import { getHeroWorlds } from "@/lib/api";
import { Ico } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

interface NavMapProps {
  worlds: World[];
}

interface Tile {
  id: string;
  size: "big" | "sm";
  href: string;
  kicker: string;
  title: string;
  note: string;
  cta: string;
}

const WORLD_NOTES: Record<string, string> = {
  religioso: "Tamaños y terminación a elección",
  holistico: "Budas, elefantes, fuentes y hornillos",
};

export function NavMap({ worlds }: NavMapProps) {
  const [religioso, holistico] = getHeroWorlds(worlds);
  const india = worlds.find((w) => w.id === "india");
  const tienda = worlds.find((w) => w.id === "tienda");

  const tiles: Tile[] = [
    {
      id: "religioso",
      size: "big",
      href: `/${religioso.id}`,
      kicker: religioso.kicker,
      title: religioso.name,
      note: WORLD_NOTES.religioso,
      cta: `Ver ${religioso.name.toLowerCase()}`,
    },
    {
      id: "holistico",
      size: "big",
      href: `/${holistico.id}`,
      kicker: holistico.kicker,
      title: holistico.name,
      note: WORLD_NOTES.holistico,
      cta: `Ver ${holistico.name.toLowerCase()}`,
    },
    {
      id: "india",
      size: "sm",
      href: "/india",
      kicker: india?.kicker ?? "Traído de la India",
      title: india?.name ?? "Mundo India",
      note: "Catálogo por WhatsApp",
      cta: "Ver Mundo India",
    },
    {
      id: "kits",
      size: "sm",
      href: "/kits",
      kicker: "Combos a precio menor",
      title: "Kits",
      note: "Para regalar y revender",
      cta: "Ver kits",
    },
    {
      id: "tienda",
      size: "sm",
      href: "/tienda",
      kicker: tienda?.kicker ?? "Para todos los días",
      title: tienda?.name ?? "Tienda",
      note: "Velas, lámparas y más",
      cta: `Ver ${(tienda?.name ?? "Tienda").toLowerCase()}`,
    },
  ];

  return (
    <section className="pt-8 pb-3 sm:pt-10">
      <div className="wrap">
        <div className="sec-head">
          <div>
            <span className="kicker">Yeso, regalería y productos importados</span>
            <h1 className="display mt-1.5 text-[clamp(30px,4.4vw,50px)]">Elegí por dónde entrar</h1>
          </div>
          <p className="max-w-[42ch] text-[15px] text-ink-soft">
            Cinco secciones. Figuras en yeso, regalería holística, importados de la India, kits y la tienda.
          </p>
        </div>
        <div className="nt-grid">
          {tiles.map((t) => (
            <Link key={t.id} href={t.href} className={cn("nt", t.size, `nt-${t.id}`)}>
              <span className="nt-veil" />
              <span className="nt-in">
                <span className="nt-k">{t.kicker}</span>
                <b className="nt-t">{t.title}</b>
                <span className="nt-n">{t.note}</span>
                <span className="nt-go">
                  {t.cta} <Ico.arrow />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
