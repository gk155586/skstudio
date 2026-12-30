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

  const q = quality || 90;
  // Ensure cards and responsive containers receive high enough pixel density to stay crisp on Retina/1x displays
  const safeWidth = width <= 120 ? Math.max(width, 200) : Math.max(width, 640);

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
    return `${src}${sep}w=${safeWidth}`;
  }

  if (src.startsWith("/images/") || src.startsWith("/img/")) {
    return `/api/img?src=${encodeURIComponent(src)}&w=${safeWidth}&q=${q}`;
  }

  return src;
}
