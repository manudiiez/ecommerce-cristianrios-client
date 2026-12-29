"use client";

import { useEffect, useState } from "react";
import type { Order, OrderEnvio, OrderForm, Store } from "@/lib/api";
import { Crumb } from "@/components/features/catalog/crumb";
import { Button, LinkButton } from "@/components/ui/button";
import { Ico } from "@/components/ui/icon";
import { useCart } from "@/hooks/use-cart";
import { ars } from "@/lib/utils";
import { CartLineItem } from "./cart-line-item";
import { createOrderAction } from "./order-actions";
import { OrderConfirmed } from "./order-confirmed";

const FORM_KEY = "hanna_form";
const fieldClass = "mb-3.5 flex flex-col gap-1.5";
const fieldLabelClass = "text-[12.5px] font-semibold tracking-[0.03em]";
const fieldInputClass =
  "rounded border-[1.5px] border-line-strong bg-surface py-3 px-3.5 font-[inherit] text-[14.5px] max-[640px]:text-base text-ink outline-none focus:border-ink";

const PROVINCIA_OPTIONS: { value: string; label: string }[] = [
  { value: "buenos-aires", label: "Buenos Aires" },
  { value: "caba", label: "Ciudad Autónoma de Buenos Aires" },
  { value: "catamarca", label: "Catamarca" },
  { value: "chaco", label: "Chaco" },
  { value: "chubut", label: "Chubut" },
  { value: "cordoba", label: "Córdoba" },
  { value: "corrientes", label: "Corrientes" },
  { value: "entre-rios", label: "Entre Ríos" },
  { value: "formosa", label: "Formosa" },
  { value: "jujuy", label: "Jujuy" },
  { value: "la-pampa", label: "La Pampa" },
  { value: "la-rioja", label: "La Rioja" },
  { value: "mendoza", label: "Mendoza" },
  { value: "misiones", label: "Misiones" },
  { value: "neuquen", label: "Neuquén" },
  { value: "rio-negro", label: "Río Negro" },
  { value: "salta", label: "Salta" },
  { value: "san-juan", label: "San Juan" },
  { value: "san-luis", label: "San Luis" },
  { value: "santa-cruz", label: "Santa Cruz" },
  { value: "santa-fe", label: "Santa Fe" },
  { value: "santiago-del-estero", label: "Santiago del Estero" },
  { value: "tierra-del-fuego", label: "Tierra del Fuego, Antártida e Islas del Atlántico Sur" },
  { value: "tucuman", label: "Tucumán" },
];

function readSavedForm(): OrderForm {
  const defaults: OrderForm = { envio: { pais: "argentina" } };
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(FORM_KEY) || "{}") };
  } catch {
    return defaults;
  }
}

export function CartPageClient({ store }: { store: Store }) {
  const cart = useCart();
  const [form, setForm] = useState<OrderForm>({});
  const [confirmed, setConfirmed] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // diferido (no sincrónico) para no chocar con el render de hidratación del servidor
    const kickoff = setTimeout(() => setForm(readSavedForm()), 0);
    return () => clearTimeout(kickoff);
  }, []);

  const set = (k: keyof OrderForm, v: string) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      localStorage.setItem(FORM_KEY, JSON.stringify(next));
      return next;
    });
  };

  const setEnvio = (k: keyof OrderEnvio, v: string) => {
    setForm((prev) => {
      const next = { ...prev, envio: { ...prev.envio, pais: prev.envio?.pais || "argentina", [k]: v } };
      localStorage.setItem(FORM_KEY, JSON.stringify(next));
      return next;
    });
  };

  if (confirmed) return <OrderConfirmed order={confirmed} store={store} />;

  if (cart.items.length === 0) {
    return (
      <main className="animate-fade-in" id="main">
        <Crumb trail={[{ label: "Inicio", href: "/" }, { label: "Mi pedido" }]} />
        <div className="wrap">
          <div className="px-5 py-20 text-center">
            <div className="mx-auto mb-5 flex h-[88px] w-[88px] rotate-[-4deg] items-center justify-center rounded-full border-[1.5px] border-line-strong font-script text-[46px] text-ink-soft">
              ✶
            </div>
            <h2 className="display" style={{ fontSize: 30, margin: "0 0 8px" }}>
              Tu pedido está vacío
            </h2>
            <p className="text-ink-soft" style={{ maxWidth: "40ch", margin: "0 auto 22px" }}>
              Sumá figuras, kits o productos de la Tienda y después coordinamos todo por WhatsApp o email.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <LinkButton href="/religioso" variant="clay">
                Ver Religioso
              </LinkButton>
              <LinkButton href="/holistico" variant="rose">
                Ver Holístico
              </LinkButton>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const missingForMin = Math.max(0, store.minOrderTotal - cart.total);
  const meetsMinOrder = store.minOrderTotal <= 0 || missingForMin === 0;

  const valid =
    meetsMinOrder &&
    (form.nombre || "").trim().length > 1 &&
    (form.tel || "").trim().length > 4 &&
    (form.email || "").trim().length > 4 &&
    (form.envio?.provincia || "").trim().length > 0 &&
    (form.envio?.departamento || "").trim().length > 1 &&
    (form.envio?.direccion || "").trim().length > 1 &&
    (form.envio?.codigoPostal || "").trim().length > 0;

  const submitOrder = async () => {
    setSubmitting(true);
    setError("");
    try {
      const result = await createOrderAction({ items: cart.items, form });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      cart.clear();
      const { notas: _notas, ...toPersist } = form;
      localStorage.setItem(FORM_KEY, JSON.stringify(toPersist));
      setConfirmed(result.order);
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch {
      setError("No pudimos registrar el pedido. Probá de nuevo en unos minutos.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="animate-fade-in" id="main">
      <Crumb trail={[{ label: "Inicio", href: "/" }, { label: "Mi pedido" }]} />
      <div className="wrap cat-banner" style={{ paddingBottom: 6 }}>
        <span className="kicker">Sin pago online</span>
        <h1 className="display">Tu pedido</h1>
        <p>
          Revisá las piezas y confirmá el pedido con tus datos. Lo recibe el equipo de Hanna y te contacta por
          WhatsApp o email para coordinar pago y envío.
        </p>
      </div>

      <div className="wrap grid grid-cols-[1.6fr_1fr] items-start gap-9 py-2.5 max-[900px]:grid-cols-1" style={{ paddingTop: 24 }}>
        <div>
          {cart.items.map((i) => (
            <CartLineItem key={i.key} item={i} />
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 18 }}>
            <LinkButton href="/" variant="ghost" size="sm">
              ← Seguir mirando
            </LinkButton>
            <Button variant="ghost" size="sm" onClick={() => cart.clear()}>
              Vaciar pedido
            </Button>
          </div>
        </div>

        <aside className="sticky top-[calc(var(--header-h)+16px)] rounded-lg border border-line bg-surface p-[26px] shadow-[var(--shadow-brand)]">
          <h3 className="font-display mb-4 text-2xl font-medium">Resumen</h3>
          <div className="flex justify-between py-[7px] text-sm text-ink-soft">
            <span>Piezas</span>
            <span>{cart.count}</span>
          </div>
          <div className="flex justify-between py-[7px] text-sm text-ink-soft">
            <span>Subtotal estimado</span>
            <span>{ars(cart.total)}</span>
          </div>
          <div className="flex justify-between py-[7px] text-sm text-ink-soft">
            <span>Envío</span>
            <span>A coordinar</span>
          </div>
          <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3.5 text-base text-ink">
            <span>Total estimado</span>
            <b className="font-display text-[30px] font-semibold">{ars(cart.total)}</b>
          </div>

          {!meetsMinOrder && (
            <div className="my-4 flex gap-2.5 rounded bg-paper-2 py-3.5 px-4 text-[13px] text-flash">
              <Ico.shield style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }} /> Te faltan {ars(missingForMin)} para
              llegar al pedido mínimo de {ars(store.minOrderTotal)}.
            </div>
          )}

          <div className="my-4 flex gap-2.5 rounded bg-paper-2 py-3.5 px-4 text-[13px] text-ink-soft">
            <Ico.shield style={{ fontSize: 16, flexShrink: 0, marginTop: 1 }} /> No se paga en la web. Registrás
            el pedido y el equipo de Hanna te contacta para confirmar stock, precio final y forma de pago.
          </div>

          <div className={fieldClass}>
            <label className={fieldLabelClass}>Tu nombre *</label>
            <input
              className={fieldInputClass}
              value={form.nombre || ""}
              onChange={(e) => set("nombre", e.target.value)}
              placeholder="Nombre y apellido"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 max-[540px]:grid-cols-1">
            <div className={fieldClass}>
              <label className={fieldLabelClass}>WhatsApp *</label>
              <input
                className={fieldInputClass}
                value={form.tel || ""}
                onChange={(e) => set("tel", e.target.value)}
                placeholder="261 123 4567"
              />
            </div>
            <div className={fieldClass}>
              <label className={fieldLabelClass}>Email *</label>
              <input
                className={fieldInputClass}
                value={form.email || ""}
                onChange={(e) => set("email", e.target.value)}
                placeholder="vos@correo.com"
              />
            </div>
          </div>
          <div className={fieldClass}>
            <label className={fieldLabelClass}>Dirección de envío · Argentina</label>
          </div>
          <div className={fieldClass}>
            <label className={fieldLabelClass}>Provincia *</label>
            <div className="relative">
              <select
                className={`${fieldInputClass} w-full appearance-none pr-9 cursor-pointer`}
                value={form.envio?.provincia || ""}
                onChange={(e) => setEnvio("provincia", e.target.value)}
              >
                <option value="" disabled>
                  Elegí tu provincia
                </option>
                {PROVINCIA_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <Ico.arrow
                className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 rotate-90 text-ink-soft"
                style={{ fontSize: 14 }}
              />
            </div>
          </div>
          <div className={fieldClass}>
            <label className={fieldLabelClass}>Departamento / Localidad *</label>
            <input
              className={fieldInputClass}
              value={form.envio?.departamento || ""}
              onChange={(e) => setEnvio("departamento", e.target.value)}
              placeholder="Ej: La Matanza"
            />
          </div>
          <div className={fieldClass}>
            <label className={fieldLabelClass}>Dirección *</label>
            <input
              className={fieldInputClass}
              value={form.envio?.direccion || ""}
              onChange={(e) => setEnvio("direccion", e.target.value)}
              placeholder="Número de la casa y nombre de la calle"
            />
          </div>
          <div className="grid grid-cols-2 gap-3 max-[540px]:grid-cols-1">
            <div className={fieldClass}>
              <label className={fieldLabelClass}>Piso/depto/barrio (opcional)</label>
              <input
                className={fieldInputClass}
                value={form.envio?.direccionExtra || ""}
                onChange={(e) => setEnvio("direccionExtra", e.target.value)}
                placeholder="Piso 2, depto B"
              />
            </div>
            <div className={fieldClass}>
              <label className={fieldLabelClass}>Código postal *</label>
              <input
                className={fieldInputClass}
                value={form.envio?.codigoPostal || ""}
                onChange={(e) => setEnvio("codigoPostal", e.target.value)}
                placeholder="1754"
              />
            </div>
          </div>
          <div className={fieldClass}>
            <label className={fieldLabelClass}>Notas (opcional)</label>
            <textarea
              className={fieldInputClass}
              rows={2}
              value={form.notas || ""}
              onChange={(e) => set("notas", e.target.value)}
              placeholder="Zona de envío, terminaciones, etc."
            />
          </div>

          <Button
            variant="dark"
            size="lg"
            block
            disabled={!valid || submitting}
            style={{ opacity: valid ? 1 : 0.5, cursor: valid ? "pointer" : "not-allowed" }}
            onClick={() => valid && !submitting && submitOrder()}
          >
            <Ico.check style={{ fontSize: 19 }} /> {submitting ? "Enviando…" : "Confirmar pedido"}
          </Button>
          {error ? (
            <p className="text-flash" style={{ fontSize: 12.5, textAlign: "center", marginTop: 10 }}>
              {error}
            </p>
          ) : (
            <p className="text-ink-soft" style={{ fontSize: 12, textAlign: "center", marginTop: 10 }}>
              {valid
                ? "El equipo de Hanna recibe tu pedido y te contacta para coordinar."
                : !meetsMinOrder
                  ? `Sumá ${ars(missingForMin)} más para alcanzar el pedido mínimo.`
                  : "Completá tus datos y la dirección de envío para confirmar."}
            </p>
          )}
        </aside>
      </div>
    </main>
  );
}
