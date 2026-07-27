import Link from "next/link";
import { Ico } from "@/components/ui/icon";

export function IndiaCta() {
  return (
    <Link href="/india" className="india-cta">
      <span className="dot"></span> Ver productos de la India <Ico.arrow />
    </Link>
  );
}
