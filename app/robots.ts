import { siteUrl } from "@/data/profile";
import { SITE_UNDER_MAINTENANCE } from "@/lib/maintenance";
import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (SITE_UNDER_MAINTENANCE) {
    return {
      rules: { userAgent: "*", disallow: "/" },
    };
  }

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
