import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Custom Photo Frames Shop in Pune",
  description:
    "Browse handcrafted wooden, acrylic, metal, glass, and canvas photo frames in Pune. Filter by size, material, and finish at SK Photo Studio.",
  alternates: { canonical: "/photo-frames" },
};

export default function PhotoFramesLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
