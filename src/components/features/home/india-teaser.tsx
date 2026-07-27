import Link from "next/link";
import { Ico } from "@/components/ui/icon";

export function IndiaTeaser() {
  return (
    <Link href="/india" className="india-bar">
      <span className="ib-txt">
        <b>✦ Mundo India</b> · productos importados que pasamos al día por WhatsApp
      </span>
      <span className="ib-go">
        Ver productos de la India <Ico.arrow />
      </span>
    </Link>
  );
}
