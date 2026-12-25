import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Our 5-Step Photoshoot Process",
  description:
    "Discover how SK Photo Studio Pune crafts timeless portraits from concept planning and wardrobe styling to color grading and layflat album delivery.",
  alternates: { canonical: "/process" },
};

export default function ProcessLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
