const STEPS = [
  { title: "Elegí tus productos", text: "Sumalos a tu pedido. No pagás nada en la web." },
  { title: "Dejanos tus datos", text: "Confirmás el pedido y nos llega al instante." },
  { title: "Te escribimos", text: "Coordinamos el pago y el envío a todo el país." },
];

export function HowToBuy() {
  return (
    <section className="wrap pt-12 sm:pt-16">
      <div className="border-t border-line-strong pt-8 sm:pt-12">
        <h2 className="font-display mb-5 text-[clamp(34px,3.4vw,42px)] leading-[1.08] font-semibold sm:mb-6">
          Cómo comprar
        </h2>
        <ol className="m-0 grid list-none gap-5 p-0 min-[821px]:grid-cols-3 min-[821px]:gap-10">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="font-display w-7 shrink-0 text-[52px] leading-[0.9] font-bold text-clay-deep lining-nums">
                {i + 1}
              </span>
              <span className="text-lg leading-snug">
                <b className="block text-[21px] font-semibold">{s.title}</b>
                {s.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
