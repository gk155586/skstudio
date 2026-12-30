"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import StudioImage from "@/components/StudioImage";
import { useContent } from "@/components/Providers";

const STUDIO_GEAR_MARQUEE = [
  "Sony Alpha 1 & FX3 8K Cinema",
  "Profoto Studio Pro Lighting",
  "35+ Imported Maternity Gowns",
  "26°C Newborn Nursery Suite",
  "DJI Mavic 3 Pro 5.1K Drone",
  "Museum-Grade Layflat Albums",
];

export default function Services() {
  const { content } = useContent();
  const galleries = content?.categoryGalleries || {};

  const fallbackImgs = [
    { src: "/img/gallery/family-photoshoot/SK_00698_copy.jpg", label: "Family Portraits", href: "/portfolio/family" },
    { src: "/img/gallery/baby-outdoor/SK_00521.jpg", label: "Baby Outdoor", href: "/services/baby-outdoor" },
    { src: "/img/gallery/Eyara/SK_09234_copy.jpg", label: "Eyara Album", href: "/services/eyara" },
    { src: "/img/gallery/baby-indoor/SK_01541_copy.jpg", label: "Baby Indoor", href: "/services/baby-indoor" },
    { src: "/img/gallery/baby-outdoor/12/SK_00717.JPG", label: "Milestone Shoot", href: "/services/baby-outdoor" },
    { src: "/img/gallery/Eyara/SK_09224_copy.jpg", label: "Signature Concepts", href: "/services/eyara" },
    { src: "/img/gallery/baby-outdoor/SK_00644_copy.jpg", label: "Toddler Candid", href: "/services/baby-outdoor" },
    { src: "/img/gallery/baby-outdoor/SK_08533_copy.jpg", label: "Outdoor Themes", href: "/services/baby-outdoor" },
    { src: "/img/gallery/baby-outdoor/1/SKO03363.JPG", label: "Golden Hour Baby", href: "/services/baby-outdoor" },
    { src: "/img/gallery/baby-outdoor/3/SK_09073.JPG", label: "Kids Playful", href: "/services/baby-outdoor" },
    { src: "/img/gallery/baby-indoor/SK_01535_copy.jpg", label: "Kids Collection", href: "/services/baby-indoor" },
    { src: "/img/gallery/baby-outdoor/SK_00527.jpg", label: "Garden Shoot", href: "/services/baby-outdoor" },
    { src: "/img/gallery/baby-outdoor/SK_08550.jpg", label: "Sibling Joy", href: "/services/baby-outdoor" },
    { src: "/img/gallery/family-photoshoot/SK_00587_copy.jpg", label: "Family Moments", href: "/portfolio/family" },
    { src: "/img/gallery/baby-outdoor/10/SK_03707.JPG", label: "First Birthday", href: "/services/baby-outdoor" },
    { src: "/img/gallery/baby-indoor/SK_08278.JPG", label: "Theme Props", href: "/services/theme" },
    { src: "/img/gallery/baby-outdoor/SK_00539.jpg", label: "Park Portraits", href: "/services/baby-outdoor" },
    { src: "/img/gallery/baby-indoor/SK_01928_copy.jpg", label: "Cozy Studio", href: "/services/baby-indoor" },
    { src: "/img/gallery/wedding/wedding-cover.jpg", label: "Wedding Segment", href: "/services/wedding" },
  ];

  const dynamicUrls: string[] = [];
  Object.values(galleries).forEach((cat: any) => {
    if (Array.isArray(cat?.images)) {
      cat.images.forEach((img: any) => {
        if (img?.url && !img.url.includes("/img/blog/")) {
          dynamicUrls.push(img.url);
        }
      });
    }
  });

  const getTile = (idx: number, fixedSrc?: string, fixedLabel?: string, fixedHref?: string) => {
    const fallback = fallbackImgs[idx % fallbackImgs.length];
    const src = fixedSrc || dynamicUrls[idx] || fallback.src;
    const safeSrc = src.startsWith("/api/") || src.includes("%") ? src : encodeURI(src);
    return {
      src: safeSrc,
      label: fixedLabel || fallback.label,
      href: fixedHref || fallback.href,
    };
  };

  const renderTileLink = (
    tile: { src: string; label: string; href: string },
    alt: string,
    sizes: string,
    imgClass = "object-cover object-center",
    roundedClass = ""
  ) => (
    <Link
      href={tile.href}
      className={`group/tile relative block w-full h-full overflow-hidden bg-neutral-900 ${roundedClass}`}
    >
      <StudioImage
        src={tile.src}
        alt={alt}
        fill
        sizes={sizes}
        loading="lazy"
        className={`${imgClass} transition-transform duration-700 group-hover/tile:scale-106`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 group-hover/tile:opacity-100 transition-opacity duration-300" />
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between opacity-0 translate-y-2 group-hover/tile:opacity-100 group-hover/tile:translate-y-0 transition-all duration-300 z-10">
        <span className="px-3 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-mono uppercase tracking-wider text-white border border-white/15">
          {tile.label}
        </span>
        <span className="w-7 h-7 rounded-full bg-[#d1b06c] text-black flex items-center justify-center shadow-lg">
          <ArrowUpRight size={13} />
        </span>
      </div>
    </Link>
  );

  const mobileAlbumTiles = [
    { src: "/images/row1_1_fixed.jpg", title: "Baby Milestone", href: "/services/baby-indoor" },
    { src: "/images/row1_2_fixed_v2.jpg", title: "Maternity Glow", href: "/services/maternity-indoor" },
    { src: "/images/row1_3_fixed.jpg", title: "Toddler Indoor", href: "/services/baby-indoor" },
    { src: getTile(3).src, title: "Candid Baby", href: "/services/baby-outdoor" },
    { src: "/img/gallery/baby-outdoor/SK_00582_fixed.jpg", title: "Outdoor Sunshine", href: "/services/baby-outdoor" },
    { src: "/img/gallery/pre-wedding/pre-wedding-cover.jpg", title: "Pre-Wedding Couple", href: "/services/pre-wedding" },
    { src: "/images/center_fixed.jpg", title: "Studio Portrait", href: "/services/theme" },
    { src: "/images/right_fixed.jpg", title: "Theme Concept", href: "/services/theme" },
    { src: "/img/gallery/wedding/wedding-cover.jpg", title: "Wedding Moments", href: "/services/wedding" },
    { src: "/img/gallery/newborn/newborn-cover.jpeg", title: "Pure Newborn", href: "/services/newborn" },
  ];

  return (
    <section id="services" className="pt-8 pb-12 md:pt-12 md:pb-16 px-4 md:px-12 bg-[#FAF9F6] relative overflow-hidden">
      <div className="max-w-6xl mx-auto flex flex-col gap-4">
        {/* CLASSICAL EDITORIAL HEADER */}
        <div className="w-full flex flex-col items-center justify-center text-center">
          <span className="text-[10px] md:text-xs font-mono tracking-[0.35em] text-neutral-600 uppercase font-semibold mb-2 flex items-center gap-3 md:gap-4">
            <span className="w-8 md:w-12 h-[1px] bg-neutral-300" />
            Curated Collections
            <span className="w-8 md:w-12 h-[1px] bg-neutral-300" />
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-[68px] font-normal text-gray-900 font-serif leading-[1.1] tracking-tight">
            SK STUDIO&apos;S ALBUM
          </h2>
          <p className="mt-2.5 text-xs sm:text-sm md:text-base text-neutral-600 font-sans font-light max-w-xl leading-relaxed">
            Tap any signature frame below to explore real client albums across weddings, maternity gowns, baby themes, and studio portraits.
          </p>
        </div>

        {/* DESKTOP VIEW: Interactive High-End Luxury Collage Spread */}
        <div className="hidden md:flex flex-col w-full pb-2 mt-4">
          {/* ROW 1 */}
          <div className="flex flex-row w-full h-[460px] gap-6">
            <Reveal style="slide-up" className="w-[25%] h-full">
              {renderTileLink(
                getTile(0, "/images/row1_1_fixed.jpg", "Baby Milestone", "/services/baby-indoor"),
                "Baby Milestone Portrait",
                "25vw",
                "object-cover",
                "rounded-xl shadow-md"
              )}
            </Reveal>
            <Reveal style="slide-up" delayMs={80} className="w-[35%] h-full flex flex-col">
              <div className="flex-1 w-full flex gap-2 rounded-b-[3.5rem] overflow-hidden shadow-md">
                <div className="w-1/2 h-full">
                  {renderTileLink(
                    getTile(1, "/images/row1_2_fixed_v2.jpg", "Maternity Glow", "/services/maternity-indoor"),
                    "Maternity Indoor Shoot",
                    "18vw"
                  )}
                </div>
                <div className="w-1/2 h-full">
                  {renderTileLink(
                    getTile(2, "/images/row1_3_fixed.jpg", "Toddler Portrait", "/services/baby-indoor"),
                    "Toddler Indoor Shoot",
                    "18vw",
                    "object-cover object-top"
                  )}
                </div>
              </div>
            </Reveal>
            <Reveal style="slide-up" delayMs={160} className="w-[40%] h-full">
              {renderTileLink(
                getTile(3, undefined, "Baby Outdoor", "/services/baby-outdoor"),
                "Candid Studio Session",
                "40vw",
                "object-cover object-center",
                "rounded-tr-[4.5rem] rounded-br-[1.5rem] rounded-tl-xl shadow-md"
              )}
            </Reveal>
          </div>

          {/* ROW 2 */}
          <div className="flex flex-row w-full h-[460px] gap-6 mt-16">
            <Reveal style="slide-up" className="w-[40%] h-full relative flex items-center">
              <div className="w-[60%] h-[90%] rounded-xl overflow-hidden shadow-lg z-0">
                {renderTileLink(
                  getTile(4, "/img/gallery/baby-outdoor/SK_00582_fixed.jpg", "Outdoor Sunshine", "/services/baby-outdoor"),
                  "Outdoor Baby Session",
                  "25vw"
                )}
              </div>
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[45%] h-[72%] z-10 shadow-2xl rounded-xl overflow-hidden ring-4 ring-[#FAF9F6]">
                {renderTileLink(
                  getTile(6, undefined, "Theme Portraits", "/services/theme"),
                  "Studio Portrait Highlight",
                  "20vw",
                  "object-cover object-top"
                )}
              </div>
            </Reveal>
            <Reveal style="slide-up" delayMs={80} className="w-[30%] h-full">
              {renderTileLink(
                getTile(7, "/images/center_fixed.jpg", "Bespoke Studio", "/services/eyara"),
                "Signature Studio Art",
                "30vw",
                "object-cover object-center",
                "rounded-xl rounded-tr-[5rem] shadow-lg"
              )}
            </Reveal>
            <Reveal style="slide-up" delayMs={160} className="w-[30%] h-full relative">
              <div className="w-[82%] h-[70%] absolute right-0 top-0 rounded-xl overflow-hidden shadow-md">
                {renderTileLink(
                  getTile(8, undefined, "Baby Candid", "/services/baby-outdoor"),
                  "Kids Candid Frame",
                  "25vw",
                  "object-cover object-top"
                )}
              </div>
              <div className="w-[62%] h-[60%] absolute left-0 bottom-6 overflow-hidden rounded-l-full shadow-2xl ring-4 ring-[#FAF9F6]">
                {renderTileLink(
                  getTile(9, "/images/right_fixed.jpg", "Studio Themes", "/services/theme"),
                  "Creative Theme Backdrop",
                  "20vw"
                )}
              </div>
            </Reveal>
          </div>

          {/* ROW 3 */}
          <div className="flex flex-row w-full h-[380px] gap-6 mt-16">
            <Reveal style="slide-up" className="w-[50%] h-full">
              {renderTileLink(
                getTile(10, "/img/gallery/baby-indoor/SK_01535_copy.jpg", "Kids Collection", "/services/baby-indoor"),
                "Signature Kids Frame",
                "50vw",
                "object-cover object-top",
                "rounded-xl shadow-md"
              )}
            </Reveal>
            <Reveal style="slide-up" delayMs={80} className="w-[25%] h-full">
              {renderTileLink(
                getTile(11, undefined, "Outdoor Park", "/services/baby-outdoor"),
                "Outdoor Story Frame",
                "25vw",
                "object-cover object-top",
                "rounded-xl shadow-md"
              )}
            </Reveal>
            <Reveal style="slide-up" delayMs={160} className="w-[25%] h-full flex flex-col">
              <div className="flex-1 w-full flex gap-2">
                <div className="w-1/2 h-full rounded-xl overflow-hidden shadow-sm">
                  {renderTileLink(
                    getTile(12, undefined, "Sibling Portraits", "/services/baby-outdoor"),
                    "Sibling Moments",
                    "12vw"
                  )}
                </div>
                <div className="w-1/2 h-full flex flex-col gap-2">
                  <div className="w-full h-[50%] rounded-xl overflow-hidden shadow-sm">
                    {renderTileLink(
                      getTile(13, undefined, "Family Album", "/portfolio/family"),
                      "Family Session",
                      "12vw",
                      "object-cover object-top"
                    )}
                  </div>
                  <div className="w-full h-[50%] rounded-xl overflow-hidden shadow-sm">
                    {renderTileLink(
                      getTile(14, "/images/row3_last_fixed.jpg", "Wedding Stories", "/services/wedding"),
                      "Wedding Highlights",
                      "12vw",
                      "object-cover object-bottom"
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          {/* ROW 4 */}
          <div className="flex flex-row w-full h-[460px] gap-6 mt-16">
            <Reveal style="slide-up" className="w-[30%] h-full relative">
              <div className="w-[85%] h-[80%] absolute left-0 top-0 rounded-xl overflow-hidden shadow-md">
                {renderTileLink(
                  getTile(15, undefined, "Theme Concept", "/services/theme"),
                  "Theme Concept Shoot",
                  "25vw",
                  "object-cover object-top"
                )}
              </div>
              <div className="w-[56%] h-[46%] absolute right-0 bottom-4 shadow-2xl overflow-hidden rounded-xl ring-4 ring-[#FAF9F6]">
                {renderTileLink(
                  getTile(16, "/images/row4_overlap_fixed.jpg", "Newborn & Prop", "/services/newborn"),
                  "Prop Styling Detail",
                  "18vw"
                )}
              </div>
            </Reveal>
            <Reveal style="slide-up" delayMs={80} className="w-[30%] h-full">
              {renderTileLink(
                getTile(17, undefined, "Studio Indoor", "/services/baby-indoor"),
                "Studio Portraits",
                "30vw",
                "object-cover object-top",
                "rounded-xl shadow-md"
              )}
            </Reveal>
            <Reveal style="slide-up" delayMs={160} className="w-[40%] h-full">
              {renderTileLink(
                getTile(18, "/images/row4_last_fixed.jpg", "Wedding & Pre-Wedding", "/services/pre-wedding"),
                "Signature Couple Portrait",
                "40vw",
                "object-cover object-top",
                "rounded-xl shadow-md"
              )}
            </Reveal>
          </div>
        </div>

        {/* MOBILE VIEW: Interactive 2-Column Album Cards */}
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 w-full md:hidden mt-3">
          {mobileAlbumTiles.map((item, idx) => (
            <Link
              key={`mob-album-${idx}`}
              href={item.href}
              className="group relative aspect-[4/5] rounded-2xl overflow-hidden bg-neutral-900 border border-black/10 shadow-sm active:scale-[0.98] transition-transform"
            >
              <StudioImage
                src={item.src}
                alt={item.title}
                fill
                sizes="50vw"
                loading={idx < 2 ? "eager" : "lazy"}
                className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-2.5 flex items-end justify-between gap-1">
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-bold text-white tracking-wide truncate">
                    {item.title}
                  </span>
                  <span className="text-[8px] text-[#d1b06c] font-mono uppercase tracking-wider">
                    Tap to view
                  </span>
                </div>
                <ArrowUpRight size={13} className="text-[#d1b06c] shrink-0" />
              </div>
            </Link>
          ))}
        </div>

        {/* Studio Gear & Standard Marquee Ticker */}
        <div className="mt-8 w-full overflow-hidden rounded-2xl border border-neutral-200 bg-white py-3.5 shadow-sm relative">
          <div className="animate-marquee gap-10 items-center">
            {[...STUDIO_GEAR_MARQUEE, ...STUDIO_GEAR_MARQUEE].map((item, i) => (
              <div key={i} className="flex items-center gap-3 whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
                <span className="text-[11px] md:text-xs font-mono uppercase tracking-[0.2em] text-neutral-700 font-semibold">
                  {item}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
