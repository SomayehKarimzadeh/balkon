import Link from "next/link";
import Image from "next/image";
import { site } from "@/lib/site";
import { brandAssets } from "@/lib/brand";
export function Brand() {
  return (
    <Link
      href="/"
      className="brand inline-flex items-center gap-3 shrink-0 max-[521px]:gap-[9px]"
      aria-label={`${site.name}\u060C \u0635\u0641\u062D\u0647 \u0627\u0635\u0644\u06CC`}
    >
      <span className="brand-mark dark:rounded-lg dark:bg-[#f4f7fb] dark:p-1 w-[40px] h-[60px] grid place-items-center shrink-0 [&_img]:w-[auto] [&_img]:h-full [&_img]:[object-fit:contain] max-[521px]:w-[35px] max-[521px]:h-[54px]">
        <Image {...brandAssets.symbol} alt="" sizes="40px" loading="eager" />
      </span>
      <span className="brand-name text-[30px] [font-weight:850] leading-[1.25] tracking-[-0.8px] [&_>_span]:block [&_>_span]:text-[9px] [&_>_span]:[font-weight:450] [&_>_span]:text-muted [&_>_span]:tracking-[0] [&_>_span]:mt-[3px] max-[521px]:text-[27px] max-[521px]:[&_>_span]:text-[8px]">
        {site.name}
        <span>مدیریت هوشمند ساختمان</span>
      </span>
    </Link>
  );
}
