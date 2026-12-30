"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
const TRANSITION_MS = 600;

function toPreloadWebp(url: string, width = 1280): string {
  if (url.startsWith("/images/") || url.startsWith("/img/")) {
    return `/api/img?src=${encodeURIComponent(url)}&w=${width}&q=86`;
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

  // Only warm active device orientation slide N+1 cleanly to keep network bandwidth free
  useEffect(() => {
    if (typeof window === "undefined") return;
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    if (isDesktop && totalDesktop > 1) {
      const nextSlide = desktopSlides[(desktopIndex + 1) % totalDesktop];
      const img = new window.Image();
      img.decoding = "async";
      img.src = toPreloadWebp(nextSlide.url, 1280);
    } else if (!isDesktop && totalMobile > 1) {
      const nextSlide = mobileSlides[(mobileIndex + 1) % totalMobile];
      const img = new window.Image();
      img.decoding = "async";
      img.src = toPreloadWebp(nextSlide.url, 720);
    }
  }, [desktopIndex, mobileIndex, desktopSlides, mobileSlides, totalDesktop, totalMobile]);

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
      className="relative w-full overflow-hidden bg-black mt-[54px] md:mt-[62px] select-none"
    >
      {/* MOBILE VIEW — Flush Below Navbar, Full Edge-to-Edge Portrait Fit (Zero Top/Bottom Gaps) */}
      <div className="block md:hidden relative w-full aspect-[3/4] max-h-[calc(100svh-54px)] overflow-hidden bg-black">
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
            <div key={`m-${idx}-${slide.url}`} className="relative h-full w-full shrink-0">
              <StudioImage
                data-edit-id={idx === 0 ? "hero.mobileBackgroundImage" : undefined}
                src={slide.url}
                fallbackSrc="/img/hero-mobile.jpg"
                alt={slide.alt}
                fill
                quality={86}
                priority={idx === 0}
                loading={idx <= 1 ? "eager" : "lazy"}
                sizes="100vw"
                className="object-cover object-[50%_16%]"
              />
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />

        <div className="absolute inset-x-0 bottom-6 z-20 flex justify-center px-5">
          <Link
            href="/contact"
            prefetch={true}
            data-edit-id="hero.btn2Text"
            className="inline-flex items-center justify-center rounded-full bg-[#d1b06c] px-8 py-3.5 text-xs font-extrabold uppercase tracking-[0.2em] text-black shadow-[0_14px_34px_rgba(0,0,0,0.45)] active:scale-95 transition-transform"
          >
            {bookLabel}
          </Link>
        </div>
      </div>

      {/* DESKTOP / TABLET VIEW — Flush Edge-to-Edge Below Navbar (Zero Gaps Above or Below) */}
      <div className="hidden md:block relative w-full h-[calc(100svh-62px)] min-h-[480px] max-h-[820px] overflow-hidden bg-black">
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
            <div key={`d-${idx}-${slide.url}`} className="relative h-full w-full shrink-0">
              <StudioImage
                data-edit-id={idx === 0 ? "hero.backgroundImage" : undefined}
                src={slide.url}
                fallbackSrc="/images/hero-desktop.jpg"
                alt={slide.alt}
                fill
                quality={86}
                priority={idx === 0}
                loading={idx <= 1 ? "eager" : "lazy"}
                sizes="100vw"
                className="object-cover object-[50%_20%]"
              />
            </div>
          ))}
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

        <div className="absolute inset-x-0 bottom-8 z-20 flex justify-center px-6">
          <Link
            href="/contact"
            prefetch={true}
            data-edit-id="hero.btn2Text"
            className="inline-flex items-center justify-center rounded-full bg-[#d1b06c] hover:bg-[#dec182] px-10 py-4 text-xs font-extrabold uppercase tracking-[0.22em] text-black shadow-[0_18px_40px_rgba(0,0,0,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all"
          >
            {bookLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
