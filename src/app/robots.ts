import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Let crawlers read the noindex metadata on demo/login after publication.
    rules: { userAgent: "*", ...(site.url ? { allow: "/" } : { disallow: "/" }) },
    ...(site.url ? { sitemap: new URL("/sitemap.xml", site.url).href } : {}),
  };
}
