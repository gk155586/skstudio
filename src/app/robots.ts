import { MetadataRoute } from "next";
import { SITE_URL } from "@/app/lib/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/login", "/bookings", "/admin", "/admin/*", "/api/*", "/shared/*"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
