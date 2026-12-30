"use client";

import React, { useEffect, useMemo, useState } from "react";
import StudioImage from "@/components/StudioImage";
import { useContent } from "@/components/Providers";

const DESKTOP_FALLBACK_SLIDES = [
  { url: "/images/hero-desktop.jpg", alt: "SK Photo Studio Pune Signature Portrait" },
  { url: "/img/gallery/Eyara/SK_09102_copy.jpg", alt: "SK Photo Studio Pune Eyara Baby Showcase" },
  { url: "/img/slid/4.JPG", alt: "SK Photo Studio Pune Bridal & Couple Cinema" },
  { url: "/images/SK_00633 copy.jpg.jpeg", alt: "SK Photo Studio Pune Outdoor Theme Shoot" },
];

const MOBILE_FALLBACK_SLIDES = [
  { url: "/img/hero-mobile.jpg", alt: "SK Photo Studio Pune Mobile Showcase" },
  { url: "/images/row1_1_fixed.jpg", alt: "SK Photo Studio Pune Bridal & Ethnic Portrait" },
  { url: "/img/gallery/baby-indoor/SK_01535_copy.jpg", alt: "SK Photo Studio Pune Cute Kids Set" },
  { url: "/images/row4_last_fixed.jpg", alt: "SK Photo Studio Pune Royal Paithani Bride" },
];

const SLIDE_INTERVAL_MS = 3000;
const TRANSITION_MS = 650;

function toPreloadWebp(url: string, width = 1600): string {
  if (url.startsWith("/images/") || url.startsWith("/img/")) {
    return `/api/img?src=${encodeURIComponent(url)}&w=${width}&q=92`;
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
      ...DESKTOP_FALLBACK_SLIDES,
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
      ...MOBILE_FALLBACK_SLIDES,
    ];
    const seen = new Set<string>();
    const unique: { url: string; alt: string }[] = [];
    for (const slide of merged) {
      if (!slide.url || seen.has(slide.url)) continue;
      seen.add(slide.url);
      unique.push(slide);
      if (unique.length >= 5) break;
    }
    return unique;
  }, [heroContent?.mobileBackgroundImage]);

  const totalDesktop = desktopSlides.length;
  const totalMobile = mobileSlides.length;

  const [desktopIndex, setDesktopIndex] = useState(0);
  const [desktopAnimate, setDesktopAnimate] = useState(true);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [mobileAnimate, setMobileAnimate] = useState(true);

  useEffect(() => {
    desktopSlides.forEach((s) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = toPreloadWebp(s.url, 1600);
    });
    mobileSlides.forEach((s) => {
      const img = new window.Image();
      img.decoding = "async";
      img.src = toPreloadWebp(s.url, 960);
    });
  }, [desktopSlides, mobileSlides]);

  // Strict 3-second right-to-left continuous horizontal carousel
  useEffect(() => {
    const timer = setInterval(() => {
      if (totalDesktop > 1) {
        setDesktopAnimate(true);
        setDesktopIndex((prev) => prev + 1);
      }
      if (totalMobile > 1) {
        setMobileAnimate(true);
        setMobileIndex((prev) => prev + 1);
      }
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [totalDesktop, totalMobile]);

  useEffect(() => {
    if (totalDesktop > 1 && desktopIndex >= totalDesktop) {
      const snap = setTimeout(() => {
        setDesktopAnimate(false);
        setDesktopIndex(0);
      }, TRANSITION_MS + 20);
      return () => clearTimeout(snap);
    }
  }, [desktopIndex, totalDesktop]);

  useEffect(() => {
    if (!desktopAnimate) {
      const raf = requestAnimationFrame(() => setDesktopAnimate(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [desktopAnimate]);

  useEffect(() => {
    if (totalMobile > 1 && mobileIndex >= totalMobile) {
      const snap = setTimeout(() => {
        setMobileAnimate(false);
        setMobileIndex(0);
      }, TRANSITION_MS + 20);
      return () => clearTimeout(snap);
    }
  }, [mobileIndex, totalMobile]);

  useEffect(() => {
    if (!mobileAnimate) {
      const raf = requestAnimationFrame(() => setMobileAnimate(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [mobileAnimate]);

  const desktopTrackSlides =
    totalDesktop > 1 ? [...desktopSlides, desktopSlides[0]] : desktopSlides;
  const mobileTrackSlides =
    totalMobile > 1 ? [...mobileSlides, mobileSlides[0]] : mobileSlides;

  const bookLabel = heroContent?.btn2Text || "Book a Session";

  return (
    <section
      id="hero"
      className="relative w-full overflow-hidden bg-[#09090b] pt-[64px] md:pt-[72px] select-none"
    >
      {/* MOBILE VIEW — Dedicated Portrait Carousel Below Navbar (Zero Head/Side Crop) + Book a Session Only */}
      <div className="block md:hidden relative w-full h-[74svh] min-h-[460px] max-h-[680px] overflow-hidden bg-[#09090b]">
        <div
          className="flex h-full w-full will-change-transform"
          style={{
            transform: `translate3d(-${mobileIndex * 100}%, 0, 0)`,
            transition: mobileAnimate
              ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
              : "none",
          }}
        >
          {mobileTrackSlides.map((slide, idx) => (
            <div key={`m-${idx}-${slide.url}`} className="relative h-full w-full shrink-0 overflow-hidden bg-[#09090b]">
              {/* Soft color ambiance backdrop so frame fills cleanly without upscaling blur or slicing subjects */}
              <StudioImage
                src={slide.url}
                alt=""
                aria-hidden="true"
                fill
                quality={50}
                loading="eager"
                sizes="100vw"
                className="object-cover object-center blur-2xl scale-110 opacity-45 pointer-events-none"
              />
              {/* Crisp Uncropped Portrait Photo */}
              <StudioImage
                data-edit-id={idx === 0 ? "hero.mobileBackgroundImage" : undefined}
                src={slide.url}
                fallbackSrc="/img/hero-mobile.jpg"
                alt={slide.alt}
                fill
                quality={92}
                priority={idx <= 1}
                loading="eager"
                sizes="100vw"
                className="object-contain object-center"
              />
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        <div className="absolute inset-x-0 bottom-7 z-20 flex justify-center px-5">
          <a
            href="#contact"
            data-edit-id="hero.btn2Text"
            className="inline-flex items-center justify-center rounded-full bg-[#d1b06c] px-8 py-3.5 text-xs font-extrabold uppercase tracking-[0.2em] text-black shadow-[0_14px_34px_rgba(0,0,0,0.45)] active:scale-95 transition-transform"
          >
            {bookLabel}
          </a>
        </div>
      </div>

      {/* DESKTOP / TABLET VIEW — Clear of Navbar + Full Uncropped Crisp Photography (3s Right-to-Left) */}
      <div className="hidden md:block relative w-full h-[calc(100svh-72px)] min-h-[520px] max-h-[820px] overflow-hidden bg-[#09090b]">
        <div
          className="flex h-full w-full will-change-transform"
          style={{
            transform: `translate3d(-${desktopIndex * 100}%, 0, 0)`,
            transition: desktopAnimate
              ? `transform ${TRANSITION_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`
              : "none",
          }}
        >
          {desktopTrackSlides.map((slide, idx) => (
            <div key={`d-${idx}-${slide.url}`} className="relative h-full w-full shrink-0 overflow-hidden bg-[#09090b]">
              {/* Subtle atmospheric fill edge-to-edge while preserving 100% of every subject head-to-toe */}
              <StudioImage
                src={slide.url}
                alt=""
                aria-hidden="true"
                fill
                quality={50}
                loading="eager"
                sizes="100vw"
                className="object-cover object-center blur-2xl scale-110 opacity-45 pointer-events-none"
              />
              {/* Razor-Sharp Uncropped Main Frame */}
              <StudioImage
                data-edit-id={idx === 0 ? "hero.backgroundImage" : undefined}
                src={slide.url}
                fallbackSrc="/images/hero-desktop.jpg"
                alt={slide.alt}
                fill
                quality={95}
                priority={idx <= 1}
                loading="eager"
                sizes="100vw"
                className="object-contain object-center drop-shadow-[0_24px_60px_rgba(0,0,0,0.65)]"
              />
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

        <div className="absolute inset-x-0 bottom-8 z-20 flex justify-center px-6">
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
