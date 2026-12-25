import fs from "fs";
import path from "path";
import { MetadataRoute } from "next";
import { SITE_URL } from "@/app/lib/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/about",
    "/portfolio",
    "/process",
    "/testimonials",
    "/contact",
    "/photo-frames",
    "/services/wedding-segment",
    "/services/pre-wedding",
    "/services/haldi",
    "/services/wedding",
    "/services/maternity",
    "/services/maternity-indoor",
    "/services/maternity-outdoor",
    "/services/baby",
    "/services/baby-indoor",
    "/services/baby-outdoor",
    "/services/newborn",
    "/services/theme",
    "/services/eyara",
  ];

  const weddingBase = path.join(process.cwd(), "public", "img", "wedding-seg");
  const weddingSlugs = fs.existsSync(weddingBase)
    ? fs
        .readdirSync(weddingBase, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => `/portfolio/${d.name}`)
    : [];

  const allRoutes = Array.from(new Set([...staticRoutes, "/portfolio/eyara", ...weddingSlugs]));
  const now = new Date();

  return allRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "daily" : "weekly",
    priority: route === "" ? 1.0 : route.startsWith("/services") ? 0.9 : 0.8,
  }));
}
