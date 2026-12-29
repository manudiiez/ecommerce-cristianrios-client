import Link from "next/link";
import { Fragment } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_URL } from "@/lib/seo";
import { breakAfterCommas } from "@/lib/utils";

export interface CrumbItem {
  label: string;
  href?: string;
}

export function Crumb({ trail }: { trail: CrumbItem[] }) {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.label,
      ...(t.href ? { item: `${SITE_URL}${t.href}` } : {}),
    })),
  };

  return (
    <nav aria-label="Breadcrumb" className="wrap pt-[22px] pb-1.5">
      <JsonLd data={breadcrumbJsonLd} />
      <ol className="flex flex-wrap list-none items-center gap-2 p-0 text-[13px] text-ink-soft">
        {trail.map((t, i) => (
          <Fragment key={i}>
            {i > 0 && <li aria-hidden="true">/</li>}
            <li className="min-w-0 wrap-anywhere">
              {t.href ? (
                <Link href={t.href} className="cursor-pointer hover:text-ink">
                  {breakAfterCommas(t.label)}
                </Link>
              ) : (
                <span style={{ color: "var(--color-ink)" }}>{breakAfterCommas(t.label)}</span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
    </nav>
  );
}
