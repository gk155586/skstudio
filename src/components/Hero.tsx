"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Star, Camera, Calculator, ChevronDown } from "lucide-react";
import Reveal from "@/components/Reveal";
import StudioImage from "@/components/StudioImage";
import { useContent } from "@/components/Providers";

const FALLBACK_SLIDES = [
  { url: "/images/hero-desktop.jpg", label: "Signature Studio Portraits" },
  { url: "/images/sk_studio_pune_1735912861_3537415932190140930_63216979904.jpg", label: "Luxury Maternity & Baby Sets" },
  { url: "/images/SK_00521.jpg.jpeg", label: "Timeless Family & Kids Frames" },
  { url: "/images/SK_00633 copy.jpg.jpeg", label: "Bespoke Theme Photography" },
];

export default function Hero() {
  const { content } = useContent();
  const heroContent = content?.hero;

  const slides = useMemo(() => {
    const primary = heroContent?.backgroundImage || "/images/hero-desktop.jpg";
    const configured: Array<{ url: string; label?: string }> = Array.isArray(content?.heroSlideshow?.images)
      ? content.heroSlideshow.images.filter((s: any) => s?.url)
      : [];

    const combined = [{ url: primary, label: "SK Studio Pune" }, ...configured];
    const deduped: Array<{ url: string; label?: string }> = [];
    const seen = new Set<string>();

    for (const item of combined) {
      if (!seen.has(item.url)) {
        seen.add(item.url);
        deduped.push(item);
      }
    }

    for (const fb of FALLBACK_SLIDES) {
      if (deduped.length >= 4) break;
      if (!seen.has(fb.url)) {
        seen.add(fb.url);
        deduped.push(fb);
      }
    }

    return deduped;
  }, [heroContent?.backgroundImage, content?.heroSlideshow?.images]);

  const intervalMs = Number(content?.heroSlideshow?.intervalMs) || 4500;
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, Math.max(3000, intervalMs));
    return () => window.clearInterval(timer);
  }, [slides.length, intervalMs, isPaused]);

  const handleBookClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
      const nameInput = document.getElementById("name");
      if (nameInput) {
        window.setTimeout(() => nameInput.focus(), 450);
      }
    } else {
      window.location.href = "/#contact";
    }
  };

  const scrollToTarget = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative w-full bg-[#09090b] text-white overflow-hidden select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (Math.abs(dx) > 40) {
          setActiveSlide((prev) =>
            dx < 0 ? (prev + 1) % slides.length : (prev - 1 + slides.length) % slides.length
          );
        }
        touchStartX.current = null;
      }}
    >
      {/* Subtle Studio Ambient Glows (Pure CSS, Zero RAF overhead) */}
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_20%_25%,rgba(209,176,108,0.14),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(139,157,131,0.1),transparent_50%)]"
      />

      {/* ═══════════════════════════════════════════════════ */}
      {/* MOBILE VIEW — Clean Edge-to-Edge Portrait Hero (iOS/Android Safe) */}
      {/* ═══════════════════════════════════════════════════ */}
      <div className="md:hidden relative z-[1] pt-[58px]">
        <div className="relative w-full h-[74svh] min-h-[430px] max-h-[650px] overflow-hidden bg-black">
          <StudioImage
            data-edit-id="hero.mobileBackgroundImage"
            src={heroContent?.mobileBackgroundImage || "/img/hero-mobile.jpg"}
            fallbackSrc="/images/hero-desktop.jpg"
            alt="SK Studio Pune Mobile Hero"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center animate-ken-burns"
          />

          {/* Cinematic Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-black/25 to-black/35 pointer-events-none" />

          {/* Top Floating Verified Studio Pill */}
          <div className="absolute top-3.5 left-4 right-4 flex items-center justify-between z-20 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-[10px] font-mono tracking-wider uppercase text-white shadow-lg">
              <Star size={11} className="fill-[#d1b06c] text-[#d1b06c]" />
              5.0 Rated · Pune
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-[#d1b06c]/30 text-[9px] font-mono uppercase tracking-widest text-[#d1b06c]">
              <Camera size={10} /> 8K Studio
            </span>
          </div>

          {/* Bottom Floating Action Stack */}
          <div className="absolute bottom-5 left-4 right-4 flex flex-col items-center gap-3 z-20">
            <Reveal style="slide-up" delayMs={60} className="w-full flex flex-wrap items-center justify-center gap-2.5">
              <div className="animate-auto-float relative group">
                <div className="absolute -inset-2.5 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.65)_0%,rgba(209,176,108,0.35)_50%,transparent_75%)] blur-md opacity-85 pointer-events-none" />
                <a
                  data-edit-id="hero.btn2Text"
                  href="#contact"
                  onClick={handleBookClick}
                  className="shutter-btn clickable inline-flex items-center gap-2 text-xs font-extrabold tracking-wider px-5 py-3 rounded-full shadow-[0_0_26px_rgba(255,255,255,0.7),0_6px_20px_rgba(0,0,0,0.5)] bg-white text-black border border-white/90 transition-transform duration-200 active:scale-95"
                  style={{ backgroundColor: "#ffffff", color: "#000000" }}
                >
                  <span>{heroContent?.btn2Text || "Book a Session"}</span>
                  <ArrowRight size={14} className="stroke-[2.5]" />
                </a>
              </div>

              <button
                type="button"
                onClick={() => scrollToTarget("packages")}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-4 py-3 rounded-full bg-black/65 text-white border border-white/25 backdrop-blur-md active:scale-95 transition-all"
              >
                <Calculator size={13} className="text-[#d1b06c]" />
                <span>Packages</span>
              </button>
            </Reveal>

            {/* Quick Mobile Trust Strip */}
            <div className="flex items-center justify-center gap-3 text-[10px] font-mono text-white/75 tracking-wider">
              <span>1,400+ Reviews</span>
              <span className="text-[#d1b06c]">•</span>
              <span>35+ Designer Gowns</span>
              <span className="text-[#d1b06c]">•</span>
              <span>Bhosari, Pune</span>
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════ */}
      {/* DESKTOP/LAPTOP VIEW — Full-Bleed Futuristic Ultra-HD Hero */}
      {/* ═══════════════════════════════════════════════════ */}
      <div className="hidden md:flex h-[100svh] min-h-[660px] max-h-[1040px] relative z-[1]">
        {/* Cross-fading Cinematic Background Slideshow */}
        <div className="absolute inset-0 z-0 bg-black overflow-hidden">
          {slides.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <div
                key={`${slide.url}-${idx}`}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                  isActive ? "opacity-100 z-[1]" : "opacity-0 z-0 pointer-events-none"
                }`}
              >
                <StudioImage
                  data-edit-id={idx === 0 ? "hero.backgroundImage" : undefined}
                  src={slide.url}
                  fallbackSrc="/images/hero-desktop.jpg"
                  alt={slide.label || "SK Studio Pune Hero"}
                  fill
                  priority={idx === 0}
                  sizes="100vw"
                  className={`object-cover object-center ${
                    isActive ? "animate-ken-burns" : ""
                  }`}
                />
              </div>
            );
          })}

          {/* Multi-layered Editorial Lighting Gradient */}
          <div className="absolute inset-0 z-[2] bg-gradient-to-r from-black/55 via-black/15 to-black/70 pointer-events-none" />
          <div className="absolute inset-0 z-[2] bg-gradient-to-t from-[#09090b]/85 via-transparent to-black/40 pointer-events-none" />
        </div>

        {/* Top Left Futuristic Studio Aperture HUD */}
        <div className="absolute top-24 left-10 xl:left-16 z-10 flex flex-col gap-3 pointer-events-none">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-black/45 backdrop-blur-xl border border-white/15 shadow-2xl w-fit">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-mono tracking-[0.22em] uppercase text-white/90">
              Pune&apos;s Premier Fine-Art Studio
            </span>
            <span className="text-[10px] font-mono text-[#d1b06c] border-l border-white/20 pl-2.5">
              ★ 5.0 (1,400+ Reviews)
            </span>
          </div>

          <div className="inline-flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/10 text-[10px] font-mono tracking-widest text-white/65 w-fit">
            <span>ISO 100</span>
            <span className="text-[#d1b06c]">•</span>
            <span>f/1.4 PRIME</span>
            <span className="text-[#d1b06c]">•</span>
            <span>8K CINEMA RAW</span>
          </div>
        </div>

        {/* Bottom Left Slideshow Indicators & Scroll Cue */}
        <div className="absolute bottom-10 left-10 xl:left-16 z-10 flex items-center gap-5">
          <div className="flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.url}
                type="button"
                onClick={() => setActiveSlide(idx)}
                aria-label={`View hero slide ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-500 cursor-pointer ${
                  idx === activeSlide
                    ? "w-10 bg-[#d1b06c] shadow-[0_0_12px_rgba(209,176,108,0.8)]"
                    : "w-3 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollToTarget("portfolio")}
            className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.2em] text-white/75 hover:text-[#d1b06c] transition-colors cursor-pointer"
          >
            <span>Scroll Showcase</span>
            <ChevronDown size={14} className="animate-bounce" />
          </button>
        </div>

        {/* Right Side Luxury Glassmorphic Narrative Card */}
        <div className="relative z-10 w-full h-full flex items-end pb-10 lg:pb-14 justify-end pr-8 lg:pr-16 xl:pr-24">
          <Reveal style="slide-up" delayMs={120}>
            <div className="max-w-md lg:max-w-lg xl:max-w-xl backdrop-blur-xl bg-black/35 border border-white/20 rounded-3xl p-7 lg:p-9 shadow-[0_24px_70px_rgba(0,0,0,0.65)] relative overflow-hidden">
              {/* Subtle top gold highlight hairline */}
              <div className="absolute top-0 left-8 right-8 h-[1px] bg-gradient-to-r from-transparent via-[#d1b06c]/70 to-transparent" />

              <span
                data-edit-id="hero.subtitle"
                className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.25em] text-[#d1b06c] mb-3"
              >
                <Sparkles size={12} />
                {heroContent?.subtitle || "Premium Photography Studio & Portfolio"}
              </span>

              <h1
                data-edit-id="hero.title"
                className="text-3xl lg:text-4xl xl:text-5xl font-extrabold font-display leading-[1.12] tracking-tight mb-4 whitespace-pre-line text-white"
              >
                {heroContent?.title || "SK Photo Studio"}
              </h1>

              <p
                data-edit-id="hero.description"
                className="text-sm lg:text-base text-white/85 leading-relaxed mb-6 font-light"
              >
                {heroContent?.description ||
                  "Premium photography studio in Pune capturing your most precious moments with artistic excellence and creative vision."}
              </p>

              {/* Micro-metrics strip */}
              <div className="grid grid-cols-3 gap-2.5 mb-7 py-3 px-4 rounded-2xl bg-white/[0.06] border border-white/10">
                <div>
                  <div className="text-base lg:text-lg font-extrabold font-display text-[#d1b06c]">35+</div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/65">Designer Gowns</div>
                </div>
                <div className="border-x border-white/10 px-2.5">
                  <div className="text-base lg:text-lg font-extrabold font-display text-[#d1b06c]">1,400+</div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/65">5★ Reviews</div>
                </div>
                <div className="pl-1">
                  <div className="text-base lg:text-lg font-extrabold font-display text-[#d1b06c]">10+ Yrs</div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-white/65">Craftsmanship</div>
                </div>
              </div>

              {/* Dual CTA Row */}
              <div className="flex flex-wrap items-center gap-3.5">
                <div className="animate-auto-float relative group inline-block">
                  <div className="absolute -inset-2.5 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.65)_0%,rgba(209,176,108,0.35)_50%,transparent_75%)] blur-lg opacity-85 pointer-events-none transition-all duration-300 group-hover:opacity-100 group-hover:scale-110" />
                  <a
                    data-edit-id="hero.btn2Text"
                    href="#contact"
                    onClick={handleBookClick}
                    className="shutter-btn clickable text-sm font-bold tracking-wider px-7 py-3.5 rounded-full shadow-[0_0_28px_rgba(255,255,255,0.75),0_4px_20px_rgba(0,0,0,0.45)] bg-white text-black border border-white/90 transition-all duration-200 hover:scale-105 select-none inline-flex items-center gap-2"
                    style={{ backgroundColor: "#ffffff", color: "#000000" }}
                  >
                    <span>{heroContent?.btn2Text || "Book a Session"}</span>
                    <ArrowRight size={15} className="stroke-[2.5]" />
                  </a>
                </div>

                <Link
                  href="/portfolio"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full border border-white/25 bg-white/10 hover:bg-white/20 hover:border-[#d1b06c] text-white text-xs font-bold uppercase tracking-widest backdrop-blur-md transition-all"
                >
                  <span>Explore Vault</span>
                </Link>

                <button
                  type="button"
                  onClick={() => scrollToTarget("packages")}
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-full border border-[#d1b06c]/40 bg-[#d1b06c]/15 hover:bg-[#d1b06c] hover:text-black text-[#d1b06c] text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  <Calculator size={14} />
                  <span>Quote</span>
                </button>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
