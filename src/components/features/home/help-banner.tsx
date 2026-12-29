import type { Store } from "@/lib/api";
import { LinkButton } from "@/components/ui/button";
import { Ico } from "@/components/ui/icon";
import { waLink } from "@/lib/utils";

export function HelpBanner({ store }: { store: Store }) {
  return (
    <section className="wrap pt-10 sm:pt-16">
      <div className="flex flex-col gap-4 rounded-lg bg-whatsapp-soft px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-8 sm:py-[30px]">
        <div>
          <h2 className="font-display mb-1 text-[clamp(30px,2.8vw,34px)] leading-[1.08] font-bold">
            ¿No encontrás lo que buscás?
          </h2>
          <p className="text-lg">Escribinos y te ayudamos.</p>
        </div>
        <LinkButton
          variant="wa"
          size="lg"
          className="min-h-[58px] text-lg sm:text-xl"
          href={waLink(store.whatsapp, `¡Hola ${store.name}! No encuentro un producto en la web 🙂`)}
          target="_blank"
          rel="noreferrer"
        >
          <Ico.wa className="text-2xl" /> Escribir por WhatsApp
        </LinkButton>
      </div>
    </section>
  );
}
