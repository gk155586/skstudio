import React from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Work from "@/components/Work";
import Services from "@/components/Services";
import StudioShowcase from "@/components/StudioShowcase";
import PackagesShowcase, { type StudioPackage } from "@/components/PackagesShowcase";
import About from "@/components/About";
import Process from "@/components/Process";
import Testimonials from "@/components/Testimonials";
import FaqSection from "@/components/FaqSection";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";
import { atomicDb } from "@/app/lib/db";

export const revalidate = 60;

export default function Home() {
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
    <div className="relative min-h-screen">
      <Navbar />
      <main>
        <Hero />
        <Work />
        <Services />
        <StudioShowcase />
        <PackagesShowcase initialPackages={activePackages} />
        <About />
        <Process />
        <Testimonials />
        <FaqSection />
        <ContactForm />
      </main>
      <Footer />
    </div>
  );
}
