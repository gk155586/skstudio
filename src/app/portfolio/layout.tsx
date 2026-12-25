import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portfolio & Shoot Categories",
  description:
    "Explore SK Photo Studio Pune's photography portfolio across weddings, pre-weddings, maternity portraits, newborn & baby shoots, themes, and custom photo frames.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
