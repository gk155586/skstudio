import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Footer from "@/components/Footer";
import { Camera, Package, Sparkles, Compass, Star, PhoneCall, ArrowUpRight } from "lucide-react";

const QUICK_EXPLORE = [
  {
    title: "Portfolio Vault",
    subtitle: "Weddings, maternity & baby galleries",
    href: "/portfolio",
    icon: "camera",
  },
  {
    title: "Packages & Custom Plan",
    subtitle: "Pricing tiers & instant quote builder",
    href: "/packages",
    icon: "package",
  },
  {
    title: "Our 5-Step Process",
    subtitle: "Wardrobe, lighting & editing craft",
    href: "/process",
    icon: "compass",
  },
  {
    title: "About SK Studio",
    subtitle: "Our Pune team & 26°C newborn suite",
    href: "/about",
    icon: "sparkles",
  },
  {
    title: "Client Reviews",
    subtitle: "Approved Google Maps client stories",
    href: "/testimonials",
    icon: "star",
  },
  {
    title: "Contact & Studio Pin",
    subtitle: "Ganesh Nagar, Bopkhel map & booking",
    href: "/contact",
    icon: "phone",
  },
] as const;

function renderQuickIcon(key: (typeof QUICK_EXPLORE)[number]["icon"]) {
  switch (key) {
    case "camera":
      return <Camera size={18} />;
    case "package":
      return <Package size={18} />;
    case "compass":
      return <Compass size={18} />;
    case "sparkles":
      return <Sparkles size={18} />;
    case "star":
      return <Star size={18} />;
    case "phone":
      return <PhoneCall size={18} />;
  }
}

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col bg-[var(--background)]">
      <Navbar />
      <main className="flex-grow">
        <Hero />
        <Services />

        {/* Sleek Studio Explorer Bar linking dedicated pages cleanly without duplicating page content */}
        <section className="py-10 md:py-14 px-4 md:px-12 bg-[var(--background)] border-t border-[var(--card-border)]">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[var(--accent)] font-bold">
                  Explore Studio
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-[var(--foreground)] mt-0.5">
                  Everything You Need in One Place
                </h2>
              </div>
              <Link
                href="/packages"
                prefetch={true}
                className="text-xs font-mono font-bold uppercase tracking-wider text-[var(--accent)] hover:underline"
              >
                View Packages &amp; Custom Builder &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {QUICK_EXPLORE.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className="group p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)]/60 shadow-sm hover:shadow-md transition-all flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[var(--accent)]/12 border border-[var(--accent)]/25 text-[var(--accent)] flex items-center justify-center shrink-0 group-hover:bg-[var(--accent)] group-hover:text-black transition-colors">
                      {renderQuickIcon(item.icon)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-[var(--foreground)] truncate">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-neutral-500 truncate mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="text-neutral-400 group-hover:text-[var(--accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
