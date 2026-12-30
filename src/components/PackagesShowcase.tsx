"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Camera,
  Check,
  Sparkles,
  Plus,
  Clock,
  ArrowRight,
  Sliders,
  MapPin,
  ChevronDown,
  Wallet,
  MessageCircle,
} from "lucide-react";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";
import { useContent } from "@/components/Providers";

export interface StudioPackage {
  id: string;
  name: string;
  price: number;
  offerPrice?: number;
  duration: string;
  editedPhotos: number;
  rawPhotos: number;
  albums: string;
  drone?: boolean;
  reels?: number;
  cinematography?: boolean;
  deliveryTime: string;
  printOptions?: string;
  faqs?: { q: string; a: string }[];
  isActive?: boolean;
}

const SHOOT_STYLES = [
  { id: "maternity", label: "Maternity Shoot", sub: "Gowns & styling studio", base: 12000 },
  { id: "newborn", label: "Newborn Suite", sub: "26°C certified baby studio", base: 10000 },
  { id: "baby-indoor", label: "Baby Indoor / Cake", sub: "Props & themed sets", base: 8500 },
  { id: "baby-outdoor", label: "Baby Outdoor Story", sub: "Golden hour garden shoot", base: 9500 },
  { id: "prewedding", label: "Pre-Wedding Cinema", sub: "Editorial couple stills", base: 22000 },
  { id: "wedding", label: "Wedding Full Story", sub: "Candid + traditional", base: 45000 },
  { id: "family", label: "Family Portrait", sub: "Generational studio set", base: 7500 },
];

const ADDONS = [
  { id: "extra-hr", label: "2-Hr Extra Shoot Time", price: 3500 },
  { id: "gowns", label: "Luxury Gown Closet Access", price: 2500 },
  { id: "drone", label: "4K Cinematic Drone Reel", price: 5000 },
  { id: "album", label: "Layflat Wooden Album", price: 4500 },
  { id: "frame", label: "Velvet Framed Wall Portrait", price: 2800 },
];

const BUDGET_PRESETS = [
  { id: "", label: "Skip (Decide Later)" },
  { id: "Under ₹15,000", label: "Under ₹15,000" },
  { id: "₹15,000 – ₹25,000", label: "₹15k – ₹25k" },
  { id: "₹25,000 – ₹50,000", label: "₹25k – ₹50k" },
  { id: "₹50,000+", label: "₹50,000+" },
];

export default function PackagesShowcase({
  initialPackages,
}: {
  initialPackages?: StudioPackage[];
}) {
  const { realtimeTick } = useContent();
  const [packages, setPackages] = useState<StudioPackage[]>(initialPackages || []);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  // Clean Custom Photoshoot Planner State
  const [shootStyleId, setShootStyleId] = useState<string>("maternity");
  const [locationType, setLocationType] = useState<"indoor" | "outdoor">("indoor");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [selectedBudgetPreset, setSelectedBudgetPreset] = useState<string>("");
  const [customBudget, setCustomBudget] = useState<string>("");

  // Sync live package changes from Admin panel in real time
  useEffect(() => {
    let active = true;
    const syncPackages = async () => {
      try {
        const res = await fetch(`/api/public/packages?t=${Date.now()}`, { cache: "no-store" });
        const data = await res.json();
        if (active && data?.success && Array.isArray(data.packages)) {
          setPackages(data.packages);
        }
      } catch {}
    };

    if (!initialPackages || initialPackages.length === 0 || realtimeTick > 0) {
      syncPackages();
    }
    return () => {
      active = false;
    };
  }, [realtimeTick]); // eslint-disable-line react-hooks/exhaustive-deps

  const activePackages = useMemo(
    () => (packages || []).filter((p) => p.isActive !== false),
    [packages]
  );

  const selectedStyle =
    SHOOT_STYLES.find((s) => s.id === shootStyleId) || SHOOT_STYLES[0];

  const locationExtra = locationType === "outdoor" ? 4500 : 0;

  const addonsTotal = useMemo(
    () =>
      selectedAddons.reduce((sum, id) => {
        const addon = ADDONS.find((a) => a.id === id);
        return sum + (addon?.price || 0);
      }, 0),
    [selectedAddons]
  );

  const estimatedTotal = selectedStyle.base + locationExtra + addonsTotal;

  const displayBudget = customBudget.trim()
    ? customBudget.trim().startsWith("₹")
      ? customBudget.trim()
      : `₹${customBudget.trim()}`
    : selectedBudgetPreset;

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleBookPackage = (
    pkgName: string,
    price: number,
    details: string,
    budgetText?: string
  ) => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("sk:prefill-booking", {
          detail: {
            service: pkgName,
            price,
            details,
            budget: budgetText || "",
          },
        })
      );
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const addonNames = selectedAddons
    .map((id) => ADDONS.find((a) => a.id === id)?.label)
    .filter(Boolean);

  const locationSummary =
    locationType === "indoor"
      ? "Indoor AC Studio (Ganesh Nagar, Bopkhel, Pimpri-Chinchwad)"
      : "Outdoor Destination (Pune / Resort / Scenic Spot)";

  const customPlanDetails = `Custom Plan: ${selectedStyle.label} | Location: ${locationSummary} | Add-ons: ${
    addonNames.length > 0 ? addonNames.join(", ") : "Standard Studio Deliverables"
  }${displayBudget ? ` | Client Budget: ${displayBudget}` : ""}`;

  const whatsappUrl = `https://wa.me/919307112119?text=${encodeURIComponent(
    `Hi SK Studio Pune! I built a custom photoshoot plan:\n• Shoot: ${
      selectedStyle.label
    }\n• Location: ${locationSummary}\n• Add-ons: ${
      addonNames.length ? addonNames.join(", ") : "None"
    }\n• Estimated Quote: ₹${estimatedTotal.toLocaleString("en-IN")}${
      displayBudget ? `\n• My Target Budget: ${displayBudget}` : ""
    }`
  )}`;

  return (
    <section
      id="packages"
      className="py-16 md:py-24 px-4 md:px-12 bg-[var(--background)] relative overflow-hidden border-t border-[var(--card-border)]"
    >
      <div className="max-w-7xl mx-auto">
        {/* SECTION HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <Reveal style="fade">
              <span className="text-[10px] font-mono tracking-[0.25em] text-[var(--accent)] uppercase font-bold flex items-center gap-2">
                <Sparkles size={13} /> Transparent Studio Pricing
              </span>
            </Reveal>
            <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-[var(--foreground)]">
              <TextReveal text="Curated Photoshoot Packages." />
            </h2>
          </div>
          <Reveal style="fade" delayMs={100}>
            <p className="text-sm text-neutral-600 max-w-md font-light leading-relaxed">
              Every session includes complimentary consultation, curated wardrobe styling, color-calibrated previews, and zero hidden charges.
            </p>
          </Reveal>
        </div>

        {/* DYNAMIC ADMIN-MANAGED PACKAGES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {activePackages.map((pkg, idx) => {
            const hasDiscount =
              typeof pkg.offerPrice === "number" &&
              pkg.offerPrice > 0 &&
              pkg.offerPrice < pkg.price;
            const effectivePrice = hasDiscount ? pkg.offerPrice! : pkg.price;
            const isPopular = idx === 1 || /maternity|signature|deluxe/i.test(pkg.name);

            return (
              <Reveal key={pkg.id} style="slide-up" delayMs={idx * 70}>
                <div
                  className={`relative h-full flex flex-col justify-between p-6 rounded-3xl border transition-all duration-300 hover:-translate-y-1.5 shadow-sm hover:shadow-2xl ${
                    isPopular
                      ? "bg-[#12110f] text-white border-[#d1b06c]/60 shadow-[0_20px_50px_rgba(209,176,108,0.12)]"
                      : "bg-[var(--card-bg)] text-[var(--foreground)] border-[var(--card-border)]"
                  }`}
                >
                  {isPopular && (
                    <span className="absolute -top-3 right-6 px-3 py-1 rounded-full bg-[#d1b06c] text-black font-extrabold text-[10px] tracking-widest uppercase shadow-md">
                      Most Popular
                    </span>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[10px] font-mono uppercase tracking-[0.2em] font-semibold ${
                          isPopular ? "text-[#d1b06c]" : "text-neutral-500"
                        }`}
                      >
                        Studio Tier 0{idx + 1}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-mono px-2.5 py-0.5 rounded-full ${
                          isPopular
                            ? "bg-white/10 text-neutral-200"
                            : "bg-black/5 text-neutral-600"
                        }`}
                      >
                        <Clock size={11} /> {pkg.duration}
                      </span>
                    </div>

                    <h3 className="text-xl font-extrabold font-display leading-snug mb-3">
                      {pkg.name}
                    </h3>

                    <div className="flex items-baseline gap-2.5 mb-5">
                      <span className="text-3xl font-black font-mono text-[#d1b06c]">
                        ₹{effectivePrice.toLocaleString("en-IN")}
                      </span>
                      {hasDiscount && (
                        <span className="text-sm font-mono line-through opacity-55">
                          ₹{pkg.price.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>

                    <ul className="flex flex-col gap-2.5 text-xs mb-6">
                      <li className="flex items-start gap-2">
                        <Check size={14} className="text-[#d1b06c] shrink-0 mt-0.5" />
                        <span>
                          <strong>{pkg.editedPhotos}</strong> Master Retouched Portraits
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={14} className="text-[#d1b06c] shrink-0 mt-0.5" />
                        <span>
                          <strong>{pkg.rawPhotos}+</strong> Color-Corrected All Captures
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <Check size={14} className="text-[#d1b06c] shrink-0 mt-0.5" />
                        <span>{pkg.albums}</span>
                      </li>
                      {(pkg.reels ?? 0) > 0 && (
                        <li className="flex items-start gap-2">
                          <Check size={14} className="text-[#d1b06c] shrink-0 mt-0.5" />
                          <span>
                            {pkg.reels} Instagram Cinematic Reel{(pkg.reels ?? 0) > 1 ? "s" : ""}
                          </span>
                        </li>
                      )}
                      {pkg.drone && (
                        <li className="flex items-start gap-2">
                          <Check size={14} className="text-[#d1b06c] shrink-0 mt-0.5" />
                          <span>4K Aerial Drone Coverage</span>
                        </li>
                      )}
                      <li className="flex items-start gap-2">
                        <Check size={14} className="text-[#d1b06c] shrink-0 mt-0.5" />
                        <span>Delivery: {pkg.deliveryTime}</span>
                      </li>
                    </ul>

                    {Array.isArray(pkg.faqs) && pkg.faqs.length > 0 && (
                      <div
                        className={`pt-3 mb-5 border-t ${
                          isPopular ? "border-white/10" : "border-[var(--card-border)]"
                        }`}
                      >
                        {pkg.faqs.slice(0, 2).map((faq, fIdx) => {
                          const fKey = `${pkg.id}-${fIdx}`;
                          const isOpen = openFaq === fKey;
                          return (
                            <button
                              key={fKey}
                              type="button"
                              onClick={() => setOpenFaq(isOpen ? null : fKey)}
                              className="w-full text-left py-1.5"
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                                <span>{faq.q}</span>
                                <ChevronDown
                                  size={13}
                                  className={`shrink-0 transition-transform ${
                                    isOpen ? "rotate-180" : ""
                                  }`}
                                />
                              </div>
                              {isOpen && (
                                <p
                                  className={`text-[11px] mt-1 leading-relaxed ${
                                    isPopular ? "text-neutral-300" : "text-neutral-500"
                                  }`}
                                >
                                  {faq.a}
                                </p>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleBookPackage(
                        pkg.name,
                        effectivePrice,
                        `Selected Package: ${pkg.name} (₹${effectivePrice.toLocaleString(
                          "en-IN"
                        )} • ${pkg.duration})`
                      )
                    }
                    className={`w-full py-3.5 rounded-2xl text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
                      isPopular
                        ? "bg-[#d1b06c] text-black hover:bg-[#dec182]"
                        : "bg-[var(--foreground)] text-[var(--background)] hover:opacity-90"
                    }`}
                  >
                    <Camera size={14} /> Select Package
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>

        {/* REBUILT SIMPLE & CLEAN CUSTOM PHOTOSHOOT PLANNER WITH OPTIONAL BUDGET */}
        <Reveal style="slide-up" delayMs={120}>
          <div
            id="quote-estimator"
            className="mt-14 rounded-[2rem] border border-[var(--card-border)] bg-[var(--card-bg)] shadow-xl overflow-hidden"
          >
            {/* Top Strip */}
            <div className="px-6 sm:px-9 py-6 border-b border-[var(--card-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-[#d1b06c]/10 via-transparent to-transparent">
              <div>
                <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-[var(--accent)] font-bold">
                  <Sliders size={13} /> Custom Session Builder
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold font-display text-[var(--foreground)] mt-1">
                  Build Your Custom Photoshoot Plan
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 mt-1">
                  Pick your shoot style, location preference, optional add-ons, and share your budget if you have one.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 self-start sm:self-center px-3.5 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 text-xs font-semibold">
                Instant Studio Quote
              </div>
            </div>

            <div className="p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* LEFT CONTROLS (7 cols) */}
              <div className="lg:col-span-7 flex flex-col gap-7">
                {/* Step 1: Shoot Style */}
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-500 font-bold mb-3">
                    1. Choose Shoot Style
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {SHOOT_STYLES.map((style) => {
                      const active = shootStyleId === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => setShootStyleId(style.id)}
                          className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                            active
                              ? "border-[#d1b06c] bg-[#d1b06c]/12 shadow-sm ring-1 ring-[#d1b06c]/40"
                              : "border-[var(--card-border)] bg-[var(--background)] hover:border-neutral-400"
                          }`}
                        >
                          <div className="text-xs sm:text-sm font-bold text-[var(--foreground)]">
                            {style.label}
                          </div>
                          <div className="text-[10px] text-neutral-500 mt-0.5 line-clamp-1">
                            {style.sub}
                          </div>
                          <div className="text-xs font-mono font-bold text-[#b08d4b] mt-1.5">
                            ₹{style.base.toLocaleString("en-IN")}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Location Preference */}
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-500 font-bold mb-3">
                    2. Location Preference
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setLocationType("indoor")}
                      className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                        locationType === "indoor"
                          ? "border-[#d1b06c] bg-[#d1b06c]/12 ring-1 ring-[#d1b06c]/40"
                          : "border-[var(--card-border)] bg-[var(--background)] hover:border-neutral-400"
                      }`}
                    >
                      <MapPin size={17} className="text-[#b08d4b] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-[var(--foreground)]">
                          Indoor AC Studio
                        </div>
                        <div className="text-[11px] text-neutral-500 mt-0.5">
                          Ganesh Nagar, Bopkhel, Pimpri-Chinchwad • Included
                        </div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLocationType("outdoor")}
                      className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 cursor-pointer ${
                        locationType === "outdoor"
                          ? "border-[#d1b06c] bg-[#d1b06c]/12 ring-1 ring-[#d1b06c]/40"
                          : "border-[var(--card-border)] bg-[var(--background)] hover:border-neutral-400"
                      }`}
                    >
                      <MapPin size={17} className="text-[#b08d4b] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-[var(--foreground)]">
                          Outdoor Destination (+₹4,500)
                        </div>
                        <div className="text-[11px] text-neutral-500 mt-0.5">
                          Pune Parks, Lakes, Heritage Forts &amp; Lonavala
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Step 3: Optional Add-Ons */}
                <div>
                  <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-500 font-bold mb-3">
                    3. Optional Add-Ons
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {ADDONS.map((addon) => {
                      const active = selectedAddons.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddon(addon.id)}
                          className={`px-3.5 py-2 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                            active
                              ? "bg-[#12110f] text-white border-[#d1b06c]"
                              : "bg-[var(--background)] text-[var(--foreground)] border-[var(--card-border)] hover:border-neutral-400"
                          }`}
                        >
                          {active ? <Check size={13} className="text-[#d1b06c]" /> : <Plus size={13} />}
                          <span>{addon.label}</span>
                          <span className="font-mono text-[11px] text-[#b08d4b]">
                            +₹{addon.price.toLocaleString("en-IN")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 4: Budget Option (Optional / Not Compulsory) */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[var(--background)] border border-[var(--card-border)]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-[var(--foreground)] font-bold flex items-center gap-1.5">
                      <Wallet size={14} className="text-[#b08d4b]" />
                      4. What Is Your Comfort Budget?
                    </label>
                    <span className="px-2.5 py-0.5 rounded-full bg-neutral-500/10 text-neutral-600 text-[10px] font-mono uppercase">
                      Optional • Not Compulsory
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-3">
                    {BUDGET_PRESETS.map((preset) => {
                      const isSelected = !customBudget.trim() && selectedBudgetPreset === preset.id;
                      return (
                        <button
                          key={preset.id || "skip"}
                          type="button"
                          onClick={() => {
                            setCustomBudget("");
                            setSelectedBudgetPreset(preset.id);
                          }}
                          className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all cursor-pointer ${
                            isSelected
                              ? "border-[#d1b06c] bg-[#d1b06c]/15 text-[var(--foreground)] font-bold"
                              : "border-[var(--card-border)] text-neutral-600 hover:border-neutral-400"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-neutral-500">
                      ₹
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={customBudget}
                      onChange={(e) => setCustomBudget(e.target.value)}
                      placeholder="Or type any exact budget amount (optional, leave blank to skip)"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-xs sm:text-sm text-[var(--foreground)] focus:border-[#d1b06c] focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* RIGHT LIVE ESTIMATE SUMMARY CARD (5 cols) */}
              <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-3xl bg-[#12110f] text-white p-6 sm:p-8 border border-[#d1b06c]/35 shadow-2xl flex flex-col gap-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#d1b06c] block">
                      Instant Estimate
                    </span>
                    <div className="text-4xl sm:text-5xl font-black font-mono text-white mt-1">
                      ₹{estimatedTotal.toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-[#d1b06c]/15 border border-[#d1b06c]/30 flex items-center justify-center text-[#d1b06c]">
                    <Camera size={22} />
                  </div>
                </div>

                {/* Clean Summary Breakdown */}
                <div className="flex flex-col gap-2.5 text-xs border-b border-white/10 pb-5">
                  <div className="flex items-center justify-between text-neutral-300">
                    <span>Shoot Style</span>
                    <span className="font-semibold text-white">{selectedStyle.label}</span>
                  </div>
                  <div className="flex items-center justify-between text-neutral-300">
                    <span>Location</span>
                    <span className="font-semibold text-white">
                      {locationType === "indoor" ? "Indoor AC Studio" : "Outdoor (+₹4,500)"}
                    </span>
                  </div>
                  <div className="flex items-start justify-between gap-4 text-neutral-300">
                    <span className="shrink-0">Add-Ons</span>
                    <span className="font-semibold text-white text-right">
                      {addonNames.length > 0 ? addonNames.join(", ") : "Standard Package"}
                    </span>
                  </div>
                  {displayBudget && (
                    <div className="flex items-center justify-between text-[#d1b06c] pt-1">
                      <span>Your Comfort Budget</span>
                      <span className="font-mono font-bold">{displayBudget}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      handleBookPackage(
                        `Custom ${selectedStyle.label}`,
                        estimatedTotal,
                        customPlanDetails,
                        displayBudget
                      )
                    }
                    className="w-full py-4 rounded-2xl bg-[#d1b06c] hover:bg-[#dec182] text-black font-extrabold text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-lg"
                  >
                    Book This Custom Plan <ArrowRight size={15} />
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-3.5 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle size={15} className="text-emerald-400" />
                    Send Plan on WhatsApp
                  </a>
                </div>

                <p className="text-[11px] text-neutral-400 leading-relaxed text-center">
                  No upfront payment required. We tailor deliverables around your vision and comfort budget.
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
