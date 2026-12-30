"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight, Sparkles } from "lucide-react";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";
import StudioImage from "@/components/StudioImage";
import { useContent } from "@/components/Providers";

interface WorkItem {
  id: string;
  title: string;
  subtitle: string;
  category: "wedding" | "maternity" | "baby" | "theme" | "frames";
  image: string;
  href: string;
  badge: string;
}

const defaultCategories = [
  {
    slug: "pre-wedding",
    name: "Pre-Wedding Shoot",
    subtitle: "Romantic locations & cinema cuts",
    category: "wedding" as const,
    image: "/img/gallery/pre-wedding/pre-wedding-cover.jpg",
    badge: "Most Booked",
  },
  {
    slug: "haldi",
    name: "Haldi Shoot",
    subtitle: "Vibrant marigold & candid color",
    category: "wedding" as const,
    image: "/img/gallery/haldi/haldi-cover.jpg",
    badge: "Candid Color",
  },
  {
    slug: "wedding",
    name: "Wedding Shoot",
    subtitle: "Timeless rituals & 4K films",
    category: "wedding" as const,
    image: "/img/gallery/wedding/wedding-cover.jpg",
    badge: "8K Cinema",
  },
  {
    slug: "maternity-indoor",
    name: "Maternity Indoor",
    subtitle: "35+ designer gowns in AC studio",
    category: "maternity" as const,
    image: "/img/gallery/maternity-indoor/maternity-indoor-cover.jpeg",
    badge: "35+ Gowns",
  },
  {
    slug: "maternity-outdoor",
    name: "Maternity Outdoor",
    subtitle: "Golden hour sunset portraits",
    category: "maternity" as const,
    image: "/img/gallery/maternity-outdoor/1/SKO00321.JPG",
    badge: "Golden Hour",
  },
  {
    slug: "baby-indoor",
    name: "Baby Indoor",
    subtitle: "Sanitized props & playful themes",
    category: "baby" as const,
    image: "/img/gallery/baby-indoor/IMG_2457.JPG.jpeg",
    badge: "Safe & Warm",
  },
  {
    slug: "baby-outdoor",
    name: "Baby Outdoor",
    subtitle: "Sunlit laughter & park setups",
    category: "baby" as const,
    image: "/img/gallery/baby-outdoor/1/SKO03266.JPG",
    badge: "Natural Light",
  },
  {
    slug: "newborn",
    name: "Newborn Shoot",
    subtitle: "Certified infant safety wrapping",
    category: "baby" as const,
    image: "/img/gallery/newborn/newborn-cover.jpeg",
    badge: "Certified Safe",
  },
  {
    slug: "theme",
    name: "Theme Shoots",
    subtitle: "Bespoke creative studio sets",
    category: "theme" as const,
    image: "/img/gallery/Themes/SK_00064.JPG",
    badge: "Custom Sets",
  },
];

export default function Work() {
  const [filter, setFilter] = useState<string>("all");
  const { content } = useContent();

  const { portfolioItems, categories } = useMemo(() => {
    const galleries = content?.categoryGalleries || {};

    const items: WorkItem[] = defaultCategories.map((cat) => {
      const customImage = galleries[cat.slug]?.images?.[0]?.url;
      return {
        id: `work-${cat.slug}`,
        title: cat.name,
        subtitle: cat.subtitle,
        category: cat.category,
        image: customImage || cat.image,
        href: `/services/${cat.slug}`,
        badge: cat.badge,
      };
    });

    items.push({
      id: "work-photo-frames",
      title: "Custom Photo Frames",
      subtitle: "Handcrafted wooden, acrylic & canvas",
      category: "frames",
      image: "/images/frames-preview.jpg",
      href: "/photo-frames",
      badge: "210+ Designs",
    });

    return {
      portfolioItems: items,
      categories: ["wedding", "maternity", "baby", "theme", "frames"],
    };
  }, [content]);

  const filteredItems =
    filter === "all" ? portfolioItems : portfolioItems.filter((i) => i.category === filter);

  return (
    <section
      id="portfolio"
      className="pt-12 pb-12 md:pt-20 md:pb-16 px-4 md:px-12 bg-[var(--background)] border-t border-[var(--card-border)] relative overflow-hidden"
    >
      <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-[var(--accent)] opacity-[0.04] blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto flex flex-col gap-5 md:gap-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-6">
          <div className="flex flex-col gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] md:text-xs font-mono tracking-[0.28em] uppercase text-[var(--accent)] font-bold">
              <Sparkles size={12} /> Curated Categories
            </span>
            <TextReveal
              text="Selected Work"
              style="chars"
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[var(--foreground)] font-display"
            />
          </div>

          {/* Desktop filtering pills */}
          <div className="hidden md:flex flex-wrap items-center justify-center gap-1.5 border border-[var(--card-border)] rounded-full p-1.5 bg-[var(--card-bg)] shadow-sm">
            {["all", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`relative px-5 py-2 rounded-full text-xs font-bold tracking-wider uppercase transition-all duration-300 select-none cursor-pointer ${
                  filter === cat
                    ? "bg-[var(--accent)] text-black shadow-[0_4px_16px_rgba(176,141,75,0.35)]"
                    : "text-neutral-600 hover:text-[var(--foreground)]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile swipeable filter tabs */}
        <div className="flex md:hidden overflow-x-auto gap-2 py-1 no-scrollbar -mx-4 px-4 select-none">
          {[
            { id: "all", label: "ALL" },
            { id: "wedding", label: "WEDDING" },
            { id: "maternity", label: "MATERNITY" },
            { id: "baby", label: "BABY & KIDS" },
            { id: "theme", label: "THEME" },
            { id: "frames", label: "FRAMES" },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-4 py-2 rounded-full text-[11px] font-extrabold tracking-wider uppercase whitespace-nowrap transition-all duration-200 shrink-0 ${
                filter === cat.id
                  ? "bg-[var(--accent)] text-black shadow-md"
                  : "bg-[var(--card-bg)] text-neutral-600 border border-[var(--card-border)] active:scale-95"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* MOBILE VIEW PORTFOLIO CARDS */}
        <div className="flex md:hidden flex-col gap-3 w-full">
          {filteredItems.map((item, idx) => (
            <Reveal key={`mob-${item.id}`} style="diagonal" delayMs={idx * 25}>
              <Link
                href={item.href}
                className="flex flex-row items-center gap-3.5 p-3 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm hover:border-[var(--accent)]/60 active:scale-[0.98] transition-all duration-200 w-full group overflow-hidden"
              >
                <div className="relative w-[42%] aspect-[4/3] rounded-xl overflow-hidden shrink-0 border border-black/5 bg-neutral-900">
                  <StudioImage
                    src={item.image}
                    alt={item.title}
                    fill
                    loading={idx < 3 ? "eager" : "lazy"}
                    className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    sizes="42vw"
                  />
                  <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-sm text-[8px] font-mono uppercase text-[#d1b06c] font-bold">
                    {item.badge}
                  </span>
                </div>

                <div className="flex-1 flex flex-col justify-between py-0.5 pr-1 min-w-0">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[9px] font-mono tracking-widest text-[var(--accent)] uppercase font-bold">
                      {item.category}
                    </span>
                    <h4 className="text-sm font-extrabold text-[var(--foreground)] font-display leading-snug line-clamp-1">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-neutral-500 line-clamp-1">{item.subtitle}</p>
                  </div>
                  <div className="text-[10px] font-bold text-[var(--accent)] flex items-center gap-1 font-mono uppercase mt-2">
                    View Portfolio <ArrowUpRight size={12} />
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        {/* DESKTOP/LAPTOP EDITORIAL GRID */}
        <div className="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-y-12 gap-x-10 lg:gap-x-16 w-full mt-8 lg:mt-12">
          {filteredItems.map((item, idx) => (
            <Reveal
              key={item.id}
              style="slide-up"
              className="group relative flex flex-col w-full"
              delayMs={(idx % 3) * 90}
            >
              <Link href={item.href} className="block w-full relative outline-none">
                {/* Editorial Index Watermark */}
                <div className="absolute -top-12 -left-4 lg:-left-8 text-[120px] font-black text-[var(--accent)] opacity-[0.04] font-display pointer-events-none select-none z-0 transition-transform duration-700 group-hover:-translate-y-3 group-hover:opacity-[0.1]">
                  {String(idx + 1).padStart(2, "0")}
                </div>

                {/* Image Card */}
                <div className="relative w-full aspect-[4/5] overflow-hidden rounded-2xl z-10 shadow-xl group-hover:shadow-[0_28px_60px_rgba(0,0,0,0.22)] transition-all duration-700 border border-[var(--card-border)] group-hover:border-[var(--accent)]/50 bg-neutral-900">
                  <StudioImage
                    src={item.image}
                    alt={item.title}
                    fill
                    loading={idx < 3 ? "eager" : "lazy"}
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108"
                    sizes="(max-width: 1024px) 50vw, 33vw"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-80 group-hover:opacity-65 transition-opacity duration-500" />

                  {/* Floating Badge + Hover Action */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
                    <span className="px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 text-[10px] font-mono uppercase tracking-wider text-[#d1b06c] font-bold">
                      {item.badge}
                    </span>
                    <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 group-hover:bg-[var(--accent)] group-hover:text-black transition-all duration-300">
                      <ArrowUpRight size={16} />
                    </span>
                  </div>

                  {/* Subtle bottom preview caption */}
                  <div className="absolute bottom-4 left-4 right-4 z-20">
                    <p className="text-xs text-white/80 font-light">{item.subtitle}</p>
                  </div>
                </div>

                {/* Editorial Typography */}
                <div className="relative z-20 mt-4 pl-2 group-hover:pl-4 transition-all duration-500">
                  <span className="text-[11px] font-mono tracking-[0.26em] text-[var(--accent)] uppercase font-bold mb-1 block">
                    {item.category}
                  </span>
                  <h4 className="text-2xl lg:text-3xl font-extrabold text-[var(--foreground)] group-hover:text-[var(--accent)] font-display leading-tight tracking-tight transition-colors duration-300">
                    {item.title}
                  </h4>

                  <div className="mt-2.5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-500 group-hover:text-[var(--foreground)] transition-colors">
                    <span className="w-7 h-[2px] bg-[var(--accent)] group-hover:w-14 transition-all duration-500" />
                    Explore Gallery
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
