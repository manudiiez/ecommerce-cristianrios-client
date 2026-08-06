"use client";

import { useEffect } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Ico } from "@/components/ui/icon";
import { DEFAULT_STORE } from "@/lib/api";
import { waLink } from "@/lib/utils";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="animate-fade-in" id="main">
      <div className="wrap px-5 py-20 text-center">
        <div className="mx-auto mb-5 flex h-[88px] w-[88px] rotate-[-4deg] items-center justify-center rounded-full border-[1.5px] border-line-strong font-script text-[46px] text-ink-soft">
          !
        </div>
        <h2 className="display" style={{ fontSize: 30, margin: "0 0 8px" }}>
          Estamos en mantenimiento
        </h2>
        <p className="text-ink-soft" style={{ maxWidth: "42ch", margin: "0 auto 6px" }}>
          Actualmente la página se encuentra en mantenimiento. Mientras tanto, podés solicitar
          el catálogo por este número.
        </p>
        <p style={{ fontWeight: 700, fontSize: 17, margin: "0 0 22px" }}>
          {DEFAULT_STORE.whatsappDisplay ?? DEFAULT_STORE.whatsapp}
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <LinkButton
            variant="wa"
            href={waLink(
              DEFAULT_STORE.whatsapp,
              "¡Hola! Vi que la web está en mantenimiento y quería pedir el catálogo. ¿Me ayudan?",
            )}
            target="_blank"
            rel="noreferrer"
          >
            <Ico.wa style={{ fontSize: 18 }} /> Escribir por WhatsApp
          </LinkButton>
          <Button variant="ghost" onClick={() => unstable_retry()}>
            Reintentar
          </Button>
          <LinkButton href="/" variant="ghost">
            Volver al inicio
          </LinkButton>
        </div>
      </div>
    </main>
  );
}
