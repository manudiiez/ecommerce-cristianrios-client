import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Crumb } from "@/components/features/catalog/crumb";
import { FlashDetailView } from "@/components/features/flash/flash-detail-view";
import { api, safeCall } from "@/lib/api";
import { coverImage, mediaUrl } from "@/lib/images";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const deal = await safeCall(() => api.flash.getById(id), null, "flash.getById (metadata)");
  if (!deal) return {};

  const image = mediaUrl(coverImage(deal.images), "original");
  const description = deal.blurb || `${deal.name} — oferta flash por tiempo limitado. Consultá por WhatsApp.`;
  return {
    title: deal.name,
    description,
    alternates: { canonical: `/ofertas-flash/${id}` },
    openGraph: { title: deal.name, description, images: image ? [image] : undefined },
    twitter: { title: deal.name, description, images: image ? [image] : undefined },
  };
}

export default async function FlashDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const deal = await api.flash.getById(id);
  if (!deal) notFound();

  return (
    <main className="animate-fade-in" id="main">
      <Crumb
        trail={[
          { label: "Inicio", href: "/" },
          { label: "Ofertas Flash", href: "/ofertas-flash" },
          { label: deal.name },
        ]}
      />
      <FlashDetailView deal={deal} />
    </main>
  );
}
