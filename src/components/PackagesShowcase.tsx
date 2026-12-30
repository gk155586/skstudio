"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Check,
  Sparkles,
  Plus,
  Clock,
  ArrowRight,
  Sliders,
  ChevronDown,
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
  { id: "maternity", label: "Maternity Shoot (Gowns & Studio)", base: 12000 },
  { id: "newborn", label: "Newborn Suite (26°C Nursery)", base: 10000 },
  { id: "baby-indoor", label: "Baby Indoor / Cake Smash", base: 8500 },
  { id: "baby-outdoor", label: "Baby Outdoor Story", base: 9500 },
  { id: "prewedding", label: "Pre-Wedding Cinema", base: 22000 },
  { id: "wedding", label: "Full Wedding Story", base: 45000 },
  { id: "family", label: "Family Portrait Session", base: 7500 },
];

const ADDONS = [
  { id: "extra-hr", label: "Extra 2 Hrs", price: 3500 },
  { id: "gowns", label: "Gown Closet", price: 2500 },
  { id: "drone", label: "4K Drone Reel", price: 5000 },
  { id: "album", label: "Layflat Album", price: 4500 },
  { id: "frame", label: "Wall Frame", price: 2800 },
];

export default function PackagesShowcase({
  initialPackages,
}: {
  initialPackages?: StudioPackage[];
}) {
  const router = useRouter();
  const { realtimeTick } = useContent();
  const [packages, setPackages] = useState<StudioPackage[]>(initialPackages || []);
  const [openFaq, setOpenFaq] = useState<string | null>(null);

  // Compact Custom Photoshoot Plan State
  const [shootStyleId, setShootStyleId] = useState<string>("maternity");
  const [locationType, setLocationType] = useState<"indoor" | "outdoor">("indoor");
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [budget, setBudget] = useState<string>("");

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
      const payload = {
        service: pkgName,
        price,
        details,
        budget: budgetText || "",
      };
      try {
        window.sessionStorage.setItem("sk_prefill_booking", JSON.stringify(payload));
      } catch {}
      window.dispatchEvent(new CustomEvent("sk:prefill-booking", { detail: payload }));

      const contactEl = document.getElementById("contact");
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: "smooth" });
      } else {
        router.push("/contact");
      }
    }
  };

  const addonNames = selectedAddons
    .map((id) => ADDONS.find((a) => a.id === id)?.label)
    .filter(Boolean);

  const locationLabel =
    locationType === "indoor"
      ? "Indoor AC Studio (Bopkhel, Pimpri-Chinchwad)"
      : "Outdoor Location (Pune / Lonavala)";

  const normalizedBudget = budget.trim()
    ? budget.trim().startsWith("₹")
      ? budget.trim()
      : `₹${budget.trim()}`
    : "";

  const customPlanDetails = `Custom Plan: ${selectedStyle.label} | ${locationLabel}${
    addonNames.length ? ` | Add-ons: ${addonNames.join(", ")}` : ""
  }${normalizedBudget ? ` | Budget: ${normalizedBudget}` : ""}`;

  const whatsappUrl = `https://wa.me/919307112119?text=${encodeURIComponent(
    `Hi SK Studio Pune! Quick Custom Quote:\n• Shoot: ${selectedStyle.label}\n• Location: ${locationLabel}\n• Add-ons: ${
      addonNames.length ? addonNames.join(", ") : "Standard"
    }\n• Estimated Quote: ₹${estimatedTotal.toLocaleString("en-IN")}${
      normalizedBudget ? `\n• Optional Budget: ${normalizedBudget}` : ""
    }`
  )}`;

  return (
    <section
      id="packages"
      className="py-14 md:py-20 px-4 md:px-12 bg-[var(--background)] relative overflow-hidden border-t border-[var(--card-border)]"
    >
      <div className="max-w-7xl mx-auto">
        {/* SECTION HEADER */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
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
              Every session includes complimentary consultation, wardrobe styling, color-calibrated previews, and zero hidden charges.
            </p>
          </Reveal>
        </div>

        {/* DYNAMIC ADMIN-MANAGED PACKAGES GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {activePackages.map((pkg, idx) => {
            const hasDiscount =
              typeof pkg.offerPrice === "number" &&
              pkg.offerPrice > 0 &&
              pkg.offerPrice < pkg.price;
            const effectivePrice = hasDiscount ? pkg.offerPrice! : pkg.price;
            const isPopular = idx === 1 || /maternity|signature|deluxe/i.test(pkg.name);

            return (
              <Reveal key={pkg.id} style="slide-up" delayMs={idx * 60}>
                <div
                  className={`relative h-full flex flex-col justify-between p-6 rounded-3xl border transition-all duration-300 hover:-translate-y-1 shadow-sm hover:shadow-xl ${
                    isPopular
                      ? "bg-[#12110f] text-white border-[#d1b06c]/60 shadow-[0_16px_40px_rgba(209,176,108,0.12)]"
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
                        Tier 0{idx + 1}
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
                          <strong>{pkg.rawPhotos}+</strong> Color-Corrected Captures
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
                            {pkg.reels} Cinematic Reel{(pkg.reels ?? 0) > 1 ? "s" : ""}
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

        {/* SIMPLE & COMPACT CUSTOM PHOTOSHOOT PLAN BUILDER */}
        <Reveal style="slide-up" delayMs={80}>
          <div
            id="quote-estimator"
            className="mt-10 rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)] shadow-lg overflow-hidden"
          >
            <div className="p-5 sm:p-7 flex flex-col gap-5">
              {/* Compact Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--card-border)] pb-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em] text-[var(--accent)] font-bold">
                    <Sliders size={12} /> Quick Quote Estimator
                  </span>
                  <h3 className="text-xl sm:text-2xl font-extrabold font-display text-[var(--foreground)] mt-0.5">
                    Build Your Custom Photoshoot Plan
                  </h3>
                </div>
                <p className="text-xs text-neutral-500">
                  Pick shoot, location, optional add-ons &amp; optional budget.
                </p>
              </div>

              {/* Clean 3-Column Compact Row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                {/* 1. Shoot Style */}
                <div>
                  <label
                    htmlFor="planner-style"
                    className="block text-[11px] font-mono uppercase tracking-wider text-neutral-500 font-bold mb-1.5"
                  >
                    Shoot Style
                  </label>
                  <select
                    id="planner-style"
                    value={shootStyleId}
                    onChange={(e) => setShootStyleId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-xs sm:text-sm font-semibold text-[var(--foreground)] focus:border-[#d1b06c] focus:outline-none"
                  >
                    {SHOOT_STYLES.map((style) => (
                      <option key={style.id} value={style.id}>
                        {style.label} — ₹{style.base.toLocaleString("en-IN")}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Location Preference */}
                <div>
                  <span className="block text-[11px] font-mono uppercase tracking-wider text-neutral-500 font-bold mb-1.5">
                    Location Preference
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setLocationType("indoor")}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        locationType === "indoor"
                          ? "border-[#d1b06c] bg-[#d1b06c]/15 text-[var(--foreground)]"
                          : "border-[var(--card-border)] bg-[var(--background)] text-neutral-600"
                      }`}
                    >
                      Indoor Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => setLocationType("outdoor")}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        locationType === "outdoor"
                          ? "border-[#d1b06c] bg-[#d1b06c]/15 text-[var(--foreground)]"
                          : "border-[var(--card-border)] bg-[var(--background)] text-neutral-600"
                      }`}
                    >
                      Outdoor (+₹4.5k)
                    </button>
                  </div>
                </div>

                {/* 3. Optional Budget */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="planner-budget"
                      className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 font-bold"
                    >
                      Your Budget
                    </label>
                    <span className="text-[10px] font-mono text-neutral-500">
                      Optional • Not Compulsory
                    </span>
                  </div>
                  <input
                    id="planner-budget"
                    type="text"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    placeholder="e.g. ₹15,000 – ₹25,000 (or skip)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-xs sm:text-sm text-[var(--foreground)] focus:border-[#d1b06c] focus:outline-none"
                  />
                </div>
              </div>

              {/* Compact Optional Add-Ons Bar */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 font-bold mr-1">
                  Add-Ons:
                </span>
                {ADDONS.map((addon) => {
                  const active = selectedAddons.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`px-3 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                        active
                          ? "bg-[#12110f] text-white border-[#d1b06c]"
                          : "bg-[var(--background)] text-[var(--foreground)] border-[var(--card-border)] hover:border-neutral-400"
                      }`}
                    >
                      {active ? <Check size={12} className="text-[#d1b06c]" /> : <Plus size={12} />}
                      <span>{addon.label}</span>
                      <span className="font-mono text-[11px] text-[#b08d4b]">
                        +₹{addon.price.toLocaleString("en-IN")}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Live Total & Actions Strip */}
              <div className="rounded-2xl bg-[#12110f] text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#d1b06c]/30">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#d1b06c]">
                    Instant Estimate
                  </span>
                  <span className="text-2xl sm:text-3xl font-black font-mono text-white">
                    ₹{estimatedTotal.toLocaleString("en-IN")}
                  </span>
                  {normalizedBudget && (
                    <span className="text-xs font-mono text-[#d1b06c]">
                      • Target Budget: {normalizedBudget}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      handleBookPackage(
                        selectedStyle.label,
                        estimatedTotal,
                        customPlanDetails,
                        normalizedBudget
                      )
                    }
                    className="px-5 py-2.5 rounded-xl bg-[#d1b06c] hover:bg-[#dec182] text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                  >
                    Book This Plan <ArrowRight size={14} />
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                  >
                    <MessageCircle size={14} className="text-emerald-400" /> WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
