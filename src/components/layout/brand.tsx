import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/site";
import { brandAssets } from "@/lib/brand";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label={`${site.name}، صفحه اصلی`}>
      <span className="brand-mark">
        <Image {...brandAssets.symbol} alt="" sizes="40px" loading="eager" />
      </span>
      <span className="brand-name">
        {site.name}
        <span>مدیریت هوشمند ساختمان</span>
      </span>
    </Link>
  );
}
