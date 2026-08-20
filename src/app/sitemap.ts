import type { MetadataRoute } from "next";
import { api, safeCall } from "@/lib/api";
import { SITE_URL } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [worlds, categories, products, kits, deals] = await Promise.all([
    safeCall(() => api.catalog.getWorlds(), [], "catalog.getWorlds (sitemap)"),
    safeCall(() => api.catalog.getCategories(), [], "catalog.getCategories (sitemap)"),
    safeCall(() => api.products.getAll(), [], "products.getAll (sitemap)"),
    safeCall(() => api.kits.getAll(), [], "kits.getAll (sitemap)"),
    safeCall(() => api.flash.getAll(), [], "flash.getAll (sitemap)"),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/india`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contacto`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/kits`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/ofertas-flash`, changeFrequency: "daily", priority: 0.8 },
  ];

  const worldRoutes: MetadataRoute.Sitemap = worlds
    .filter((w) => w.id !== "india")
    .map((w) => ({ url: `${SITE_URL}/${w.id}`, changeFrequency: "weekly", priority: 0.8 }));

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/categoria/${c.id}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/producto/${p.id}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const kitRoutes: MetadataRoute.Sitemap = kits.map((k) => ({
    url: `${SITE_URL}/kits/${k.id}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const dealRoutes: MetadataRoute.Sitemap = deals.map((d) => ({
    url: `${SITE_URL}/ofertas-flash/${d.id}`,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  return [...staticRoutes, ...worldRoutes, ...categoryRoutes, ...productRoutes, ...kitRoutes, ...dealRoutes];
}
