"use client";

import React, { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";

const FAQS = [
  {
    q: "How safe is your studio for newborn and infant photoshoots?",
    a: "Our dedicated newborn nursery suite is temperature-controlled at a cozy 26°C, sanitized with baby-safe UV & medical disinfectants before every session, and staffed by handlers trained in safe newborn posing and soft organic wraps.",
  },
  {
    q: "Do I need to bring maternity gowns or baby props separately?",
    a: "No! You get complimentary access to our curated closet of 35+ imported designer maternity gowns, floral crowns, toddler costumes, baskets, and bespoke thematic props right at our Ganesh Nagar, Bopkhel, Pimpri-Chinchwad, Pune studio.",
  },
  {
    q: "When do we receive our edited photos and albums?",
    a: "Maternity and baby sessions are delivered within 15 days (with 48-hour express previews available), while full wedding stories and wooden layflat albums are delivered within 30–45 days via private online vault and physical pickup/courier.",
  },
  {
    q: "Do you provide raw unedited photos along with retouched images?",
    a: "Yes! Depending on your selected tier, we provide 50 to 1,000+ color-corrected original captures alongside master retouched high-resolution portraits.",
  },
  {
    q: "Do you travel outside Pimpri-Chinchwad / Pune for weddings or pre-weddings?",
    a: "Yes, our crew regularly shoots across PCMC, Pune, Lonavala, Mulshi, Mahabaleshwar, and destination wedding venues across Maharashtra and India.",
  },
  {
    q: "Can we order custom handcrafted photo frames separately?",
    a: "Absolutely! Browse over 210+ handcrafted wooden, acrylic, canvas, and metal frames in our Photo Frames catalog, preview them on different wall styles, and submit an instant order request.",
  },
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="py-12 md:py-16 px-4 md:px-12 bg-[var(--background)] border-t border-[var(--card-border)]">
      <div className="max-w-4xl mx-auto flex flex-col gap-8">
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 text-[10px] md:text-xs font-mono tracking-[0.28em] text-[var(--accent)] uppercase font-bold mb-2">
            <HelpCircle size={13} /> Common Questions
          </span>
          <TextReveal
            text="Everything You Need to Know"
            style="mask"
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-display tracking-tight text-[var(--foreground)]"
          />
        </div>

        <Reveal style="slide-up">
          <div className="flex flex-col gap-3">
            {FAQS.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div
                  key={item.q}
                  className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                    isOpen
                      ? "bg-[var(--card-bg)] border-[var(--accent)]/60 shadow-md"
                      : "bg-[var(--card-bg)]/60 border-[var(--card-border)] hover:border-[var(--accent)]/40"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold font-display text-[var(--foreground)]">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-[var(--accent)] shrink-0 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-neutral-600 leading-relaxed font-sans animate-fade-in">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
