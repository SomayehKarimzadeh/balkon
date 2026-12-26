import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Only public, real URLs belong in the sitemap; configure SITE_URL at deployment.
  return site.url ? [{ url: site.url.href }] : [];
}
