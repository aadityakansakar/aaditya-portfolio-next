import { siteUrl } from "@/data/profile";
import { SITE_UNDER_MAINTENANCE } from "@/lib/maintenance";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  if (SITE_UNDER_MAINTENANCE) {
    return [];
  }

  return [{ url: siteUrl.href, changeFrequency: "weekly", priority: 1 }];
}
