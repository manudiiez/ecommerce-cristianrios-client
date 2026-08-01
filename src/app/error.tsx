"use client";

import { useEffect } from "react";
import { Button, LinkButton } from "@/components/ui/button";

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
          Uy, algo salió mal
        </h2>
        <p className="text-ink-soft" style={{ maxWidth: "40ch", margin: "0 auto 22px" }}>
          No pudimos cargar esta página. Puede ser algo pasajero — probá de nuevo en un momento.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Button variant="dark" onClick={() => unstable_retry()}>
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
