"use client";

import React, { useState, useMemo } from "react";
import { Check, Sparkles, Calculator, Clock, Camera, ArrowRight, Film, Plane } from "lucide-react";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";

export interface StudioPackage {
  id: string;
  name: string;
  price: number;
  offerPrice?: number;
  duration: string;
  editedPhotos: number;
  rawPhotos: number;
  albums: number;
  drone?: boolean;
  reels?: boolean;
  cinematography?: boolean;
  deliveryTime: string;
  printOptions?: string;
  isActive?: boolean;
}

const DEFAULT_PACKAGES: StudioPackage[] = [
  {
    id: "pkg-baby",
    name: "Baby / Newborn Shoot Setup",
    price: 14999,
    offerPrice: 12999,
    duration: "2 Hours",
    editedPhotos: 15,
    rawPhotos: 50,
    albums: 1,
    drone: false,
    reels: false,
    cinematography: false,
    deliveryTime: "15 Days",
    printOptions: "10x12 Photo Book",
  },
  {
    id: "pkg-maternity",
    name: "Maternity Portfolio Package",
    price: 19999,
    offerPrice: 17999,
    duration: "3 Hours",
    editedPhotos: 25,
    rawPhotos: 100,
    albums: 1,
    drone: false,
    reels: true,
    cinematography: false,
    deliveryTime: "15 Days",
    printOptions: "Premium Layflat Album",
  },
  {
    id: "pkg-prewedding",
    name: "Pre-Wedding Shoot Backdrop",
    price: 49999,
    offerPrice: 44999,
    duration: "6 Hours",
    editedPhotos: 50,
    rawPhotos: 300,
    albums: 2,
    drone: true,
    reels: true,
    cinematography: true,
    deliveryTime: "30 Days",
    printOptions: "Two 12x18 Coffee Table Books",
  },
  {
    id: "pkg-wedding",
    name: "Full Wedding Props & Shoot",
    price: 99999,
    offerPrice: 89999,
    duration: "12 Hours (Multiple Sessions)",
    editedPhotos: 100,
    rawPhotos: 1000,
    albums: 3,
    drone: true,
    reels: true,
    cinematography: true,
    deliveryTime: "45 Days",
    printOptions: "Executive Wooden Bound Albums",
  },
];

const SHOOT_OPTIONS = [
  { id: "Newborn & Toddler Setup", label: "Baby / Newborn Shoot", base: 12999 },
  { id: "Maternity Portfolio", label: "Maternity Portrait", base: 17999 },
  { id: "Pre-Wedding Shoot", label: "Pre-Wedding Cinema", base: 44999 },
  { id: "Wedding Segment", label: "Full Wedding Coverage", base: 89999 },
  { id: "Corporate & Event Shoots", label: "Theme / Family Portrait", base: 14999 },
];

const ADDONS = [
  { id: "drone", label: "4K Aerial Drone Coverage", price: 4500 },
  { id: "reel", label: "30s Instagram Cinematic Reel", price: 2500 },
  { id: "stylist", label: "Makeup & Extra Gown Stylist", price: 3000 },
  { id: "frame", label: "16x24 Handcrafted Wooden Frame", price: 3500 },
  { id: "express", label: "48-Hr Express Preview Delivery", price: 2000 },
];

function mapPackageToService(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("pre-wedding") || lower.includes("pre wedding")) return "Pre-Wedding Shoot";
  if (lower.includes("wedding")) return "Wedding Segment";
  if (lower.includes("maternity")) return "Maternity Portfolio";
  if (lower.includes("baby") || lower.includes("newborn")) return "Newborn & Toddler Setup";
  return "Corporate & Event Shoots";
}

export default function PackagesShowcase({ initialPackages }: { initialPackages?: StudioPackage[] }) {
  const packages = initialPackages && initialPackages.length > 0 ? initialPackages : DEFAULT_PACKAGES;

  const [selectedShoot, setSelectedShoot] = useState(SHOOT_OPTIONS[1].id);
  const [locationMode, setLocationMode] = useState<"studio" | "outdoor" | "destination">("studio");
  const [selectedAddons, setSelectedAddons] = useState<string[]>(["reel"]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const quoteSummary = useMemo(() => {
    const shootObj = SHOOT_OPTIONS.find((s) => s.id === selectedShoot) || SHOOT_OPTIONS[0];
    const locationCost = locationMode === "outdoor" ? 3000 : locationMode === "destination" ? 9500 : 0;
    const addonsCost = ADDONS.reduce(
      (sum, addon) => (selectedAddons.includes(addon.id) ? sum + addon.price : sum),
      0
    );
    const total = shootObj.base + locationCost + addonsCost;
    const addonLabels = ADDONS.filter((a) => selectedAddons.includes(a.id)).map((a) => a.label);

    return {
      shootLabel: shootObj.label,
      total,
      locationText:
        locationMode === "studio"
          ? "Indoor AC Studio (Bhosari, Pune)"
          : locationMode === "outdoor"
          ? "Pune Scenic Outdoor"
          : "Outstation / Lonavala / Mulshi",
      addonLabels,
    };
  }, [selectedShoot, locationMode, selectedAddons]);

  const triggerPrefillBooking = (service: string, message: string, price?: number) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("sk:prefill-booking", {
          detail: { service, message, price: price || 0 },
        })
      );
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <section
      id="packages"
      className="py-14 md:py-20 px-4 md:px-12 bg-[var(--background)] border-t border-[var(--card-border)] relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto flex flex-col gap-12">
        {/* Section Heading */}
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 text-[10px] md:text-xs font-mono tracking-[0.28em] text-[var(--accent)] uppercase font-bold mb-2">
            <Sparkles size={13} /> Transparent Studio Collections
          </span>
          <TextReveal
            text="Curated Photoshoot Packages"
            style="mask"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-display tracking-tight text-[var(--foreground)]"
          />
          <p className="text-neutral-600 max-w-xl mt-2.5 text-xs sm:text-sm font-light leading-relaxed">
            Every package includes full-frame 8K equipment, master color grading, and private digital delivery. Build a custom quote below or select a signature tier.
          </p>
        </div>

        {/* 4 Package Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {packages.map((pkg, idx) => {
            const effectivePrice = pkg.offerPrice || pkg.price;
            const hasDiscount = Boolean(pkg.offerPrice && pkg.offerPrice < pkg.price);
            const saveAmount = hasDiscount ? pkg.price - (pkg.offerPrice || pkg.price) : 0;
            const isPopular = pkg.id === "pkg-maternity" || idx === 1;

            return (
              <Reveal key={pkg.id} style="slide-up" delayMs={idx * 70} className="flex">
                <div
                  className={`relative w-full rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 shadow-lg border ${
                    isPopular
                      ? "bg-[#0e0e11] text-white border-[#d1b06c]/60 shadow-[0_20px_50px_rgba(176,141,75,0.16)]"
                      : "bg-[var(--card-bg)] text-[var(--foreground)] border-[var(--card-border)] hover:border-[var(--accent)]/60"
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3 right-5 px-3 py-1 rounded-full bg-[#d1b06c] text-black text-[9px] font-mono font-extrabold uppercase tracking-widest shadow-md">
                      Client Favorite
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[10px] font-mono uppercase tracking-widest font-bold px-2.5 py-1 rounded-lg ${
                          isPopular
                            ? "bg-white/10 text-[#d1b06c]"
                            : "bg-[var(--accent)]/10 text-[var(--accent)]"
                        }`}
                      >
                        <Clock size={10} className="inline mr-1" />
                        {pkg.duration}
                      </span>
                      {hasDiscount && (
                        <span className="text-[10px] font-mono font-bold text-emerald-500">
                          Save ₹{saveAmount.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-extrabold font-display leading-snug">
                      {pkg.name}
                    </h3>

                    <div className="mt-4 pb-4 border-b border-current/10 flex items-baseline gap-2.5">
                      <span className="text-3xl font-black font-display text-[var(--accent)]">
                        ₹{effectivePrice.toLocaleString("en-IN")}
                      </span>
                      {hasDiscount && (
                        <span className="text-xs font-mono line-through opacity-50">
                          ₹{pkg.price.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <ul className="mt-4 flex flex-col gap-2.5 text-xs">
                      <li className="flex items-center gap-2">
                        <Check size={14} className="text-[var(--accent)] shrink-0" />
                        <span>{pkg.editedPhotos} Retouched Master Photos</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check size={14} className="text-[var(--accent)] shrink-0" />
                        <span>{pkg.rawPhotos}+ All Original Photos</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check size={14} className="text-[var(--accent)] shrink-0" />
                        <span>{pkg.printOptions || `${pkg.albums} Layflat Album`}</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check size={14} className="text-[var(--accent)] shrink-0" />
                        <span>Delivery in {pkg.deliveryTime}</span>
                      </li>
                      {pkg.reels && (
                        <li className="flex items-center gap-2">
                          <Film size={14} className="text-[var(--accent)] shrink-0" />
                          <span>Instagram Reels & Cuts Included</span>
                        </li>
                      )}
                      {pkg.drone && (
                        <li className="flex items-center gap-2">
                          <Plane size={14} className="text-[var(--accent)] shrink-0" />
                          <span>Aerial 4K Drone Coverage</span>
                        </li>
                      )}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      triggerPrefillBooking(
                        mapPackageToService(pkg.name),
                        `Interested in ${pkg.name} (₹${effectivePrice.toLocaleString("en-IN")} - ${pkg.duration}).`,
                        effectivePrice
                      )
                    }
                    className={`mt-6 w-full py-3 rounded-2xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 ${
                      isPopular
                        ? "bg-[#d1b06c] hover:bg-[#e5c483] text-black shadow-lg"
                        : "bg-[var(--background)] border border-[var(--card-border)] hover:bg-[var(--accent)] hover:text-black hover:border-[var(--accent)] text-[var(--foreground)]"
                    }`}
                  >
                    <span>Book Package</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* Interactive Custom Photoshoot Quote Calculator */}
        <Reveal style="slide-up">
          <div className="rounded-3xl bg-[#0c0c0f] text-white border border-white/15 p-6 sm:p-8 md:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-[#d1b06c]/15 blur-[100px] pointer-events-none" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-7 flex flex-col gap-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.25em] text-[#d1b06c] font-bold">
                    <Calculator size={13} /> Instant Shoot Estimator
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-extrabold font-display mt-1">
                    Build Your Custom Photoshoot Plan
                  </h3>
                  <p className="text-xs text-white/65 mt-1">
                    Pick your shoot style, location preference, and optional add-ons to see an instant estimate.
                  </p>
                </div>

                {/* Shoot Category Selector */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                    1. Select Shoot Type
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {SHOOT_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedShoot(opt.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          selectedShoot === opt.id
                            ? "bg-[#d1b06c] text-black shadow-md"
                            : "bg-white/5 text-white/75 border border-white/10 hover:border-[#d1b06c]/50"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location Selector */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                    2. Shoot Environment
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "studio", label: "Indoor AC Studio", extra: "Included" },
                      { id: "outdoor", label: "Pune Outdoor", extra: "+₹3,000" },
                      { id: "destination", label: "Lonavala / Mulshi", extra: "+₹9,500" },
                    ].map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => setLocationMode(loc.id as any)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          locationMode === loc.id
                            ? "bg-[#d1b06c]/15 border-[#d1b06c] text-white"
                            : "bg-white/[0.04] border-white/10 text-white/70 hover:border-white/25"
                        }`}
                      >
                        <div className="text-[11px] font-bold">{loc.label}</div>
                        <div className="text-[10px] font-mono text-[#d1b06c] mt-0.5">{loc.extra}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add-ons Checkboxes */}
                <div className="flex flex-col gap-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                    3. Optional Luxury Add-ons
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center gap-2 transition-all cursor-pointer ${
                            active
                              ? "bg-emerald-500/15 border-emerald-400/50 text-emerald-300"
                              : "bg-white/[0.04] border-white/10 text-white/70 hover:border-white/25"
                          }`}
                        >
                          <span
                            className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                              active ? "bg-emerald-400 border-emerald-400 text-black" : "border-white/30"
                            }`}
                          >
                            {active && <Check size={10} strokeWidth={3} />}
                          </span>
                          <span>{addon.label}</span>
                          <span className="font-mono text-[10px] opacity-80">+₹{addon.price.toLocaleString("en-IN")}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right Live Estimate Card */}
              <div className="lg:col-span-5 bg-white/[0.05] border border-white/15 rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5 backdrop-blur-md">
                <div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-white/60">
                      Estimated Studio Total
                    </span>
                    <Camera size={16} className="text-[#d1b06c]" />
                  </div>

                  <div className="my-4">
                    <div className="text-4xl sm:text-5xl font-black font-display text-[#d1b06c]">
                      ₹{quoteSummary.total.toLocaleString("en-IN")}
                    </div>
                    <p className="text-[11px] text-white/60 mt-1">
                      Includes camera team, studio lighting & color grading
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 text-xs text-white/80 bg-black/30 rounded-2xl p-4 border border-white/10">
                    <div className="flex justify-between gap-2">
                      <span className="text-white/50">Shoot:</span>
                      <span className="font-bold text-right">{quoteSummary.shootLabel}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-white/50">Setting:</span>
                      <span className="font-semibold text-right">{quoteSummary.locationText}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-white/50">Add-ons:</span>
                      <span className="font-semibold text-right">
                        {quoteSummary.addonLabels.length > 0 ? `${quoteSummary.addonLabels.length} Selected` : "Base Package"}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    triggerPrefillBooking(
                      selectedShoot,
                      `Custom Estimate: ${quoteSummary.shootLabel} | ${quoteSummary.locationText} | Add-ons: ${
                        quoteSummary.addonLabels.length > 0 ? quoteSummary.addonLabels.join(", ") : "None"
                      } | Est: ₹${quoteSummary.total.toLocaleString("en-IN")}`,
                      quoteSummary.total
                    )
                  }
                  className="w-full py-3.5 px-5 rounded-2xl bg-[#d1b06c] hover:bg-[#e5c483] text-black font-extrabold text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer active:scale-95"
                >
                  <span>Reserve With This Estimate</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
