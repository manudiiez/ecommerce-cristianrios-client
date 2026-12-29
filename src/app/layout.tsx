import type { Metadata } from "next";
import { Cormorant_Garamond, Jost, Pinyon_Script } from "next/font/google";
import { SiteChrome } from "@/components/layout/site-chrome";
import { JsonLd } from "@/components/seo/json-ld";
import { CartProvider } from "@/hooks/use-cart";
import { api, DEFAULT_STORE, getHeroWorlds, safeCall, type WorldId } from "@/lib/api";
import { SITE_URL } from "@/lib/seo";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jost = Jost({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

const pinyon = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

/** Todo el árbol de rutas se renderiza en runtime — el build no depende de
 * que Payload esté accesible durante `next build` (ver Dockerfile). */
export const dynamic = "force-dynamic";

const SITE_DESCRIPTION =
  "Figuras religiosas en yeso y regalería holística. Pedidos por WhatsApp o email, sin pago online.";

export async function generateMetadata(): Promise<Metadata> {
  const store = await safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (metadata)");
  const title = `${store.name} | Figuras Religiosas de Yeso y Regalería Holística`;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s · ${store.name}` },
    description: SITE_DESCRIPTION,
    alternates: { canonical: "/" },
    keywords: [
      "figuras religiosas",
      "figuras de yeso",
      "santos de yeso",
      "regalería holística",
      "budas decorativos",
      store.name,
    ],
    openGraph: {
      type: "website",
      locale: "es_AR",
      url: "/",
      siteName: store.name,
      title,
      description: SITE_DESCRIPTION,
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: store.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: SITE_DESCRIPTION,
      images: ["/og-image.jpg"],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [worlds, categories, store] = await Promise.all([
    safeCall(() => api.catalog.getWorlds(), [], "catalog.getWorlds (layout)"),
    safeCall(() => api.catalog.getCategories(), [], "catalog.getCategories (layout)"),
    safeCall(() => api.store.get(), DEFAULT_STORE, "store.get (layout)"),
  ]);

  // El footer lista los tamaños de los mundos que no tienen categorías.
  const worldsWithoutCategories = getHeroWorlds(worlds).filter((w) => !categories.some((c) => c.world === w.id));
  const sizesByWorld = Object.fromEntries(
    await Promise.all(
      worldsWithoutCategories.map(async (w) => [
        w.id,
        await safeCall(() => api.catalog.getSizesForWorld(w.id as WorldId), [], `catalog.getSizesForWorld ${w.id} (layout)`),
      ]),
    ),
  );

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: store.name,
    url: SITE_URL,
    logo: `${SITE_URL}/icon.png`,
    ...(store.instagram ? { sameAs: [`https://instagram.com/${store.instagram}`] } : {}),
    address: { "@type": "PostalAddress", addressCountry: "AR" },
    contactPoint: { "@type": "ContactPoint", telephone: store.whatsapp, contactType: "sales", areaServed: "AR" },
  };
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: store.name,
    url: SITE_URL,
  };

  return (
    <html lang="es" className={`${cormorant.variable} ${jost.variable} ${pinyon.variable}`}>
      <body>
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <a className="absolute -left-[999px]" href="#main">
          Saltar al contenido
        </a>
        <CartProvider>
          <SiteChrome worlds={worlds} categories={categories} store={store} sizesByWorld={sizesByWorld}>
            {children}
          </SiteChrome>
        </CartProvider>
      </body>
    </html>
  );
}
