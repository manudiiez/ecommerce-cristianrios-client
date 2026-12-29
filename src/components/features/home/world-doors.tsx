import Image from "next/image";
import Link from "next/link";
import type { WorldId } from "@/lib/api";
import { StoreIllustration } from "@/components/features/home/store-illustration";
import { Ico } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

interface Door {
  world: WorldId;
  title: string;
  examples: string;
  cta: string;
  bg: string;
  image?: { src: string; alt: string; className: string };
}

/** Textos fijos a propósito: nombres descriptivos para que el home se entienda
 * de un vistazo, sin depender de cómo se llame cada mundo en el panel. */
const WORLD_DOORS: Door[] = [
  {
    world: "religioso",
    title: "Figuras religiosas",
    examples: "Vírgenes, santos, cruces y ángeles",
    cta: "Ver figuras religiosas",
    bg: "bg-clay",
    image: {
      src: "/hero-religioso.jpeg",
      alt: "Figuras de yeso de pesebre, santos y cruces",
      className: "object-[50%_30%] max-sm:object-[62%_50%]",
    },
  },
  {
    world: "holistico",
    title: "Figuras holísticas",
    examples: "Budas, elefantes, fuentes y hornillos",
    cta: "Ver figuras holísticas",
    bg: "bg-rose",
    image: {
      src: "/hero-holistico.jpeg",
      alt: "Budas y elefantes de yeso en estantes",
      // En celular la foto es angosta: se acerca al buda grande para que se distinga.
      className: "object-[50%_76%] max-sm:origin-[92%_68%] max-sm:scale-[1.9]",
    },
  },
  {
    world: "tienda",
    title: "Tienda",
    examples: "Velas, lámparas y más productos",
    cta: "Ver la tienda",
    bg: "bg-spice",
  },
];

const MORE_LINKS = [
  { href: "/kits", label: "Kits para regalar y revender" },
  { href: "/india", label: "Mundo India" },
];

function DoorCard({ door }: { door: Door }) {
  return (
    <Link
      href={`/${door.world}`}
      className={cn(
        "flex overflow-hidden rounded-lg text-ink shadow-brand transition duration-150 hover:-translate-y-1 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink sm:flex-col",
        door.bg,
      )}
    >
      <span className="relative block w-[38%] shrink-0 overflow-hidden bg-spice-soft sm:h-[clamp(180px,23vw,290px)] sm:w-full">
        {door.image ? (
          <Image
            src={door.image.src}
            alt={door.image.alt}
            fill
            loading="eager"
            sizes="(max-width: 640px) 75vw, 420px"
            className={cn("object-cover", door.image.className)}
          />
        ) : (
          <StoreIllustration className="absolute inset-0 h-full w-full" />
        )}
      </span>
      <span className="flex min-h-[184px] min-w-0 flex-1 flex-col gap-1.5 p-4 sm:p-6">
        <span className="font-display text-[31px] leading-none font-bold lg:text-[38px]">{door.title}</span>
        <span className="text-[17px] leading-tight font-medium sm:mb-3 lg:text-[19px]">{door.examples}</span>
        <span className="mt-auto flex min-h-[46px] items-center justify-between gap-2 rounded-lg bg-ink px-4 text-lg font-semibold text-surface sm:min-h-14 sm:px-5">
          <span className="lg:hidden">Entrar</span>
          <span className="max-lg:hidden">{door.cta}</span>
          <Ico.arrow className="shrink-0 text-2xl" />
        </span>
      </span>
    </Link>
  );
}

export function WorldDoors() {
  return (
    <section className="wrap pt-6 sm:pt-10">
      <h1 className="font-display mb-4 text-center text-[clamp(36px,4.4vw,60px)] leading-[1.05] font-semibold text-balance sm:mb-7">
        ¿Qué estás buscando?
      </h1>
      <div className="grid gap-3.5 sm:grid-cols-3 sm:gap-6">
        {WORLD_DOORS.map((door) => (
          <DoorCard key={door.world} door={door} />
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-4">
        <span className="text-lg font-medium">También tenemos:</span>
        {MORE_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="flex min-h-[52px] items-center rounded-lg border-[1.5px] border-line-strong bg-surface px-5 text-lg font-semibold transition duration-150 hover:bg-paper-2 sm:min-h-12 sm:rounded-full"
          >
            {l.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
