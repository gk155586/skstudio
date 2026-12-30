"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { SlidersHorizontal, Sparkles, ShieldCheck, Crown, Frame, ArrowRight, MoveHorizontal } from "lucide-react";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";
import StudioImage from "@/components/StudioImage";

const PILLARS = [
  {
    icon: Crown,
    title: "35+ Luxury Gown Closet",
    tag: "Maternity Exclusive",
    desc: "Complimentary access to imported flowing tulle, silk & couture gowns styled inside our climate-controlled suites.",
    href: "/services/maternity-indoor",
    stat: "Included Free",
  },
  {
    icon: ShieldCheck,
    title: "Certified-Safe Newborn Suite",
    tag: "26°C Sanitized Zone",
    desc: "Medical-grade prop sanitization before every baby shoot with warm nursery lighting and gentle safety handling.",
    href: "/services/newborn",
    stat: "100% Hygienic",
  },
  {
    icon: Sparkles,
    title: "Bespoke Theme Sets",
    tag: "Custom Backdrops",
    desc: "Handcrafted boho, floral, royal palace, and cake-smash themed stages tailored specifically for your vision.",
    href: "/services/theme",
    stat: "50+ Themes",
  },
  {
    icon: Frame,
    title: "Museum Photo Frames",
    tag: "Archival Finish",
    desc: "Custom wooden, acrylic, metal & canvas framing crafted in-house with anti-glare archival glass.",
    href: "/photo-frames",
    stat: "210+ Designs",
  },
];

export default function StudioShowcase() {
  const [sliderPos, setSliderPos] = useState(52);
  const [activeSample, setActiveSample] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const samples = [
    {
      label: "Maternity Editorial Grade",
      src: "/img/gallery/maternity-indoor/maternity-indoor-cover.jpeg",
      rawLabel: "SOOC Camera RAW",
      gradedLabel: "SK Master Color Grade",
    },
    {
      label: "Wedding Cinema Finish",
      src: "/img/gallery/pre-wedding/pre-wedding-cover.jpg",
      rawLabel: "Unedited Exposure",
      gradedLabel: "Golden Hour Retouch",
    },
    {
      label: "Baby Studio Skin-Tone",
      src: "/img/gallery/baby-indoor/IMG_2457.JPG.jpeg",
      rawLabel: "Original Studio Test",
      gradedLabel: "Soft Pastel Finish",
    },
  ];

  const updatePosition = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.min(96, Math.max(4, Math.round(pct))));
  };

  return (
    <section className="py-14 md:py-20 px-4 md:px-12 bg-[#09090b] text-white relative overflow-hidden border-t border-white/10">
      <div className="absolute top-0 right-1/4 w-96 h-96 rounded-full bg-[#d1b06c]/10 blur-[140px] pointer-events-none" />

      <div className="max-w-6xl mx-auto flex flex-col gap-12 md:gap-16 relative z-10">
        {/* Top Interactive Before/After Master Retouch Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="inline-flex items-center gap-2 text-[10px] md:text-xs font-mono tracking-[0.28em] uppercase text-[#d1b06c] font-bold">
              <SlidersHorizontal size={13} /> Post-Production Craft
            </span>
            <TextReveal
              text="From Raw Lens Capture to Fine-Art Cinema."
              style="words"
              className="text-3xl sm:text-4xl font-extrabold font-display leading-tight text-white"
            />
            <p className="text-sm text-white/70 font-light leading-relaxed">
              Every photograph at SK Photo Studio Pune goes through calibrated skin-tone preservation, highlight recovery, and bespoke editorial color grading. Drag the slider to compare.
            </p>

            {/* Sample Switcher Pills */}
            <div className="flex flex-wrap gap-2 pt-2">
              {samples.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setActiveSample(idx)}
                  className={`px-3.5 py-2 rounded-full text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer ${
                    activeSample === idx
                      ? "bg-[#d1b06c] text-black shadow-lg"
                      : "bg-white/5 text-white/75 border border-white/15 hover:border-[#d1b06c]/60"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Quick Compare Controls */}
            <div className="flex items-center gap-2 pt-1 text-[10px] font-mono uppercase tracking-wider text-white/60">
              <span>Quick View:</span>
              <button
                type="button"
                onClick={() => setSliderPos(15)}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white cursor-pointer"
              >
                Master Grade
              </button>
              <button
                type="button"
                onClick={() => setSliderPos(50)}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white cursor-pointer"
              >
                50 / 50
              </button>
              <button
                type="button"
                onClick={() => setSliderPos(85)}
                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white cursor-pointer"
              >
                Camera RAW
              </button>
            </div>
          </div>

          <Reveal style="slide-up" className="lg:col-span-7">
            <div
              ref={containerRef}
              onPointerDown={(e) => {
                draggingRef.current = true;
                (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                updatePosition(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!draggingRef.current) return;
                updatePosition(e.clientX);
              }}
              onPointerUp={() => {
                draggingRef.current = false;
              }}
              onPointerCancel={() => {
                draggingRef.current = false;
              }}
              className="relative w-full aspect-[16/11] sm:aspect-[16/10] rounded-3xl overflow-hidden border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.75)] select-none cursor-ew-resize touch-none bg-black"
            >
              {/* RIGHT / GRADED MASTER LAYER */}
              <StudioImage
                src={samples[activeSample].src}
                alt={`${samples[activeSample].label} Master Grade`}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center contrast-[1.06] saturate-[1.12] brightness-[1.03]"
              />

              {/* LEFT / UNGRADED RAW LAYER */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              >
                <StudioImage
                  src={samples[activeSample].src}
                  alt={`${samples[activeSample].label} Camera RAW`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover object-center grayscale-[35%] contrast-[0.86] brightness-[0.9] saturate-[0.78]"
                />
              </div>

              {/* Labels */}
              <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-white/85 pointer-events-none z-20">
                {samples[activeSample].rawLabel}
              </span>
              <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full bg-[#d1b06c]/90 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-black font-extrabold pointer-events-none z-20">
                {samples[activeSample].gradedLabel}
              </span>

              {/* Draggable Golden Divider Line & Handle */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-[#d1b06c] shadow-[0_0_16px_rgba(209,176,108,0.9)] pointer-events-none z-30"
                style={{ left: `${sliderPos}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#d1b06c] text-black flex items-center justify-center shadow-[0_0_24px_rgba(209,176,108,0.75)] border-2 border-white">
                  <MoveHorizontal size={16} />
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* 4 Studio Experience Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {PILLARS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} style="slide-up" delayMs={idx * 70}>
                <Link
                  href={item.href}
                  className="group h-full p-6 rounded-3xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-[#d1b06c]/60 transition-all duration-300 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-11 h-11 rounded-2xl bg-[#d1b06c]/15 border border-[#d1b06c]/30 text-[#d1b06c] flex items-center justify-center group-hover:scale-110 group-hover:bg-[#d1b06c] group-hover:text-black transition-all">
                        <Icon size={20} />
                      </div>
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[#d1b06c]">
                        {item.stat}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-white/45 block mb-1">
                      {item.tag}
                    </span>
                    <h3 className="text-lg font-extrabold font-display text-white group-hover:text-[#d1b06c] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-white/65 leading-relaxed mt-2 font-light">
                      {item.desc}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#d1b06c] font-bold">
                    <span>Explore</span>
                    <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
