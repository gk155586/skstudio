"use client";

export default function skImageLoader({
  src,
  width,
  quality,
}: {
  src: string;
  width: number;
  quality?: number;
}): string {
  if (!src) return "/images/hero-desktop.jpg";

  const q = quality || 80;

  if (
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("http://") ||
    src.startsWith("https://")
  ) {
    return src;
  }

  const cleanLower = src.split("?")[0].toLowerCase();
  if (cleanLower.endsWith(".svg") || cleanLower.endsWith(".gif") || cleanLower.endsWith(".ico")) {
    return src;
  }

  if (src.startsWith("/api/admin/gallery/file")) {
    const sep = src.includes("?") ? "&" : "?";
    return `${src}${sep}w=${width}`;
  }

  if (src.startsWith("/images/") || src.startsWith("/img/")) {
    return `/api/img?src=${encodeURIComponent(src)}&w=${width}&q=${q}`;
  }

  return src;
}
