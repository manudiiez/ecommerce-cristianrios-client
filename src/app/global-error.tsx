"use client";

import { useEffect } from "react";
import { DEFAULT_STORE } from "@/lib/api";
import { mailLink, waLink } from "@/lib/utils";
import "./globals.css";

export default function GlobalError({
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
    <html lang="es">
      <body>
        <main
          style={{
            minHeight: "100dvh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
            textAlign: "center",
            background: "var(--color-paper)",
            color: "var(--color-ink)",
          }}
        >
          <div style={{ maxWidth: 440 }}>
            <div
              style={{
                margin: "0 auto 20px",
                display: "flex",
                height: 88,
                width: 88,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 999,
                border: "1.5px solid var(--color-line-strong)",
                fontSize: 46,
                color: "var(--color-ink-soft)",
                transform: "rotate(-4deg)",
              }}
            >
              !
            </div>
            <h1 style={{ fontSize: 28, fontWeight: 600, margin: "0 0 10px" }}>
              Estamos en mantenimiento
            </h1>
            <p style={{ color: "var(--color-ink-soft)", margin: "0 0 8px" }}>
              Actualmente la página se encuentra en mantenimiento. Mientras tanto, podés
              solicitar el catálogo por este número.
            </p>
            <p style={{ fontWeight: 700, fontSize: 17, margin: "0 0 24px" }}>
              {DEFAULT_STORE.whatsappDisplay ?? DEFAULT_STORE.whatsapp}
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                onClick={() => unstable_retry()}
                style={{
                  cursor: "pointer",
                  border: "none",
                  borderRadius: 999,
                  padding: "13px 22px",
                  fontWeight: 600,
                  fontSize: 14.5,
                  background: "var(--color-ink)",
                  color: "var(--color-paper)",
                }}
              >
                Reintentar
              </button>
              <a
                href={waLink(DEFAULT_STORE.whatsapp, "¡Hola! Vi que la web está en mantenimiento y quería pedir el catálogo. ¿Me ayudan?")}
                target="_blank"
                rel="noreferrer"
                style={{
                  cursor: "pointer",
                  borderRadius: 999,
                  padding: "13px 22px",
                  fontWeight: 600,
                  fontSize: 14.5,
                  background: "var(--color-whatsapp)",
                  color: "var(--color-whatsapp-deep)",
                  textDecoration: "none",
                }}
              >
                Escribir por WhatsApp
              </a>
              <a
                href={mailLink(DEFAULT_STORE.email, "Consulta", "Hola,")}
                style={{
                  cursor: "pointer",
                  borderRadius: 999,
                  padding: "13px 22px",
                  fontWeight: 600,
                  fontSize: 14.5,
                  border: "1.5px solid var(--color-line-strong)",
                  color: "var(--color-ink)",
                  textDecoration: "none",
                }}
              >
                {DEFAULT_STORE.email}
              </a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
