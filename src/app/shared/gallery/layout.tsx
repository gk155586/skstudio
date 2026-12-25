import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Delivery Vault",
  description: "Private client photo & video gallery vault by SK Photo Studio Pune.",
  robots: { index: false, follow: false },
};

export default function SharedGalleryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
