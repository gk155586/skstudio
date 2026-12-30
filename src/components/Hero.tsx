"use client";

import React, { useEffect, useMemo, useState } from "react";
import StudioImage from "@/components/StudioImage";
import { useContent } from "@/components/Providers";

const FALLBACK_SLIDES = [
  { url: "/images/hero-desktop.jpg", alt: "SK Photo Studio Pune Signature Portrait" },
  { url: "/images/sk_studio_pune_1735912861_3537415932190140930_63216979904.jpg", alt: "SK Photo Studio Pune Maternity & Baby Showcase" },
  { url: "/images/SK_00521.jpg.jpeg", alt: "SK Photo Studio Pune Baby Portrait Collection" },
  { url: "/images/SK_00633 copy.jpg.jpeg", alt: "SK Photo Studio Pune Theme Photography" },
];

const SLIDE_INTERVAL_MS = 3000;
const TRANSITION_MS = 650;

function toPreloadWebp(url: string): string {
  if (url.startsWith("/images/") || url.startsWith("/img/")) {
    return `/api/img?src=${encodeURIComponent(url)}&w=1280&q=80`;
  }
  return url;
}

export default function Hero() {
  const { content } = useContent();
  const heroContent = content?.hero;

  const desktopSlides = useMemo(() => {
    const primary = heroContent?.backgroundImage || "/images/hero-desktop.jpg";
    const dynamicList = Array.isArray(content?.heroSlideshow?.slides)
      ? content.heroSlideshow.slides
          .map((item: any) => ({
            url: typeof item === "string" ? item : item?.url,
            alt: (typeof item === "object" && item?.label) || "SK Studio Pune Featured Photoshoot",
          }))
          .filter((item: any) => Boolean(item?.url))
      : [];

    const merged = [
      { url: primary, alt: "SK Studio Pune Featured Photoshoot" },
      ...dynamicList,
      ...FALLBACK_SLIDES,
    ];

    const seen = new Set<string>();
    const unique: { url: string; alt: string }[] = [];
    for (const slide of merged) {
      if (!slide.url || seen.has(slide.url)) continue;
      seen.add(slide.url);
      unique.push(slide);
      if (unique.length >= 6) break;
    }
    return unique;
  }, [heroContent?.backgroundImage, content?.heroSlideshow?.slides]);

  const mobileSlides = useMemo(() => {
    const mobileHero = heroContent?.mobileBackgroundImage || "/img/hero-mobile.jpg";
    const merged = [
      { url: mobileHero, alt: "SK Studio Pune Mobile Showcase" },
      ...desktopSlides.filter((s) => s.url !== mobileHero),
    ];
    return merged.slice(0, 6);
  }, [heroContent?.mobileBackgroundImage, desktopSlides]);

  const totalSlides = desktopSlides.length;
  const [trackIndex, setTrackIndex] = useState(0);
  const [animateSlide, setAnimateSlide] = useState(true);

  // Pre-warm optimized WebP hero frames immediately so transitions have zero flicker
  useEffect(() => {
    const urls = new Set<string>([
      ...desktopSlides.map((s) => s.url),
      ...mobileSlides.map((s) => s.url),
    ]);
    urls.forEach((raw) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = toPreloadWebp(raw);
    });
  }, [desktopSlides, mobileSlides]);

  // Strict 3-second right-to-left continuous horizontal carousel
  useEffect(() => {
    if (totalSlides <= 1) return;
    const timer = setInterval(() => {
      setAnimateSlide(true);
      setTrackIndex((prev) => prev + 1);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [totalSlides]);

  // Seamless infinite wrap: once clone frame lands, jump back to index 0 without transition
  useEffect(() => {
    if (totalSlides <= 1) return;
    if (trackIndex >= totalSlides) {
      const snapTimeout = setTimeout(() => {
        setAnimateSlide(false);
        setTrackIndex(0);
      }, TRANSITION_MS + 20);
      return () => clearTimeout(snapTimeout);
    }
  }, [trackIndex, totalSlides]);

  useEffect(() => {
    if (!animateSlide) {
      const raf = requestAnimationFrame(() => setAnimateSlide(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [animateSlide]);

  const desktopTrackSlides =
    totalSlides > 1 ? [...desktopSlides, desktopSlides[0]] : desktopSlides;
  const mobileTrackSlides =
    mobileSlides.length > 1 ? [...mobileSlides, mobileSlides[0]] : mobileSlides;

  const bookLabel = heroContent?.btn2Text || "Book a Session";

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden bg-[#070709] select-none"
    >
      {/* MOBILE VIEW — Clean 3s Right-to-Left Carousel + Book a Session Only */}
      <div className="block md:hidden relative w-full h-[76svh] min-h-[500px] max-h-[760px] overflow-hidden bg-black">
        <div
          className="flex h-full w-full will-change-transform"
          style={{
            transform: `translate3d(-${trackIndex * 100}%, 0, 0)`,
            transition: animateSlide
              ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
              : "none",
          }}
        >
          {mobileTrackSlides.map((slide, idx) => (
            <div key={`m-${idx}-${slide.url}`} className="relative h-full w-full shrink-0">
              <StudioImage
                data-edit-id={idx === 0 ? "hero.mobileBackgroundImage" : undefined}
                src={slide.url}
                fallbackSrc="/images/hero-desktop.jpg"
                alt={slide.alt}
                fill
                priority={idx <= 1}
                loading="eager"
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          ))}
        </div>

        {/* Subtle bottom scrim only for button legibility */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />

        <div className="absolute inset-x-0 bottom-8 z-20 flex justify-center px-5">
          <a
            href="#contact"
            data-edit-id="hero.btn2Text"
            className="inline-flex items-center justify-center rounded-full bg-[#d1b06c] px-8 py-3.5 text-xs font-extrabold uppercase tracking-[0.2em] text-black shadow-[0_14px_34px_rgba(0,0,0,0.45)] active:scale-95 transition-transform"
          >
            {bookLabel}
          </a>
        </div>
      </div>

      {/* DESKTOP / TABLET VIEW — Pure Photography Carousel (3s Right-to-Left) + Book a Session Only */}
      <div className="hidden md:block relative w-full h-[84vh] min-h-[580px] max-h-[880px] overflow-hidden bg-black">
        <div
          className="flex h-full w-full will-change-transform"
          style={{
            transform: `translate3d(-${trackIndex * 100}%, 0, 0)`,
            transition: animateSlide
              ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
              : "none",
          }}
        >
          {desktopTrackSlides.map((slide, idx) => (
            <div key={`d-${idx}-${slide.url}`} className="relative h-full w-full shrink-0">
              <StudioImage
                data-edit-id={idx === 0 ? "hero.backgroundImage" : undefined}
                src={slide.url}
                fallbackSrc="/images/hero-desktop.jpg"
                alt={slide.alt}
                fill
                priority={idx <= 1}
                loading="eager"
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          ))}
        </div>

        {/* Minimal bottom gradient solely to anchor the Book a Session CTA */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

        <div className="absolute inset-x-0 bottom-10 z-20 flex justify-center px-6">
          <a
            href="#contact"
            data-edit-id="hero.btn2Text"
            className="inline-flex items-center justify-center rounded-full bg-[#d1b06c] hover:bg-[#dec182] px-10 py-4 text-xs font-extrabold uppercase tracking-[0.22em] text-black shadow-[0_18px_40px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            {bookLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
