import Link from "next/link";
import type { Category } from "@/lib/api";
import { Ico } from "@/components/ui/icon";

export function WaCategoryPill({ category }: { category: Category }) {
  return (
    <Link
      href={`/categoria/${category.id}`}
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-line-strong bg-surface py-[9px] px-[15px] text-[13.5px] font-semibold transition duration-150 hover:border-ink"
    >
      <Ico.wa style={{ fontSize: 16, color: "#25D366" }} /> {category.name}{" "}
      <span className="font-medium text-ink-soft">· consultar</span>
    </Link>
  );
}
