import React from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PackagesShowcase, { type StudioPackage } from "@/components/PackagesShowcase";
import FaqSection from "@/components/FaqSection";
import { atomicDb } from "@/app/lib/db";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Photoshoot Packages & Custom Quote Builder",
  description:
    "Explore transparent maternity, newborn, baby, wedding & pre-wedding photography packages in Pimpri-Chinchwad, Pune or build your custom photoshoot quote.",
  alternates: { canonical: "/packages" },
};

export default function PackagesPage() {
  let activePackages: StudioPackage[] = [];
  try {
    const raw = atomicDb.readJson("packages.json", []);
    if (Array.isArray(raw)) {
      activePackages = raw.filter((p: StudioPackage) => p && p.isActive !== false);
    }
  } catch {
    activePackages = [];
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)]">
      <Navbar />
      <main className="flex-grow pt-[54px] md:pt-[62px]">
        <PackagesShowcase initialPackages={activePackages} />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
