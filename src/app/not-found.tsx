import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="animate-fade-in" id="main">
      <div className="wrap px-5 py-20 text-center">
        <div className="mx-auto mb-5 flex h-[88px] w-[88px] rotate-[-4deg] items-center justify-center rounded-full border-[1.5px] border-line-strong font-script text-[46px] text-ink-soft">
          ∅
        </div>
        <h2 className="display" style={{ fontSize: 30, margin: "0 0 8px" }}>
          Esta página no existe
        </h2>
        <p className="text-ink-soft" style={{ maxWidth: "40ch", margin: "0 auto 22px" }}>
          Puede que se haya movido o que el enlace esté roto. Volvé al inicio y seguí buscando.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <LinkButton href="/" variant="dark">
            Volver al inicio
          </LinkButton>
        </div>
      </div>
    </main>
  );
}
