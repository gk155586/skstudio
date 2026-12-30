"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";
import StudioImage from "@/components/StudioImage";
import { useContent } from "@/components/Providers";

interface Review {
  id: number | string;
  name: string;
  role: string;
  avatar: string;
  rating: number;
  text: string;
}

export default function Testimonials() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const { content } = useContent();
  const reviewsData = content?.testimonials || [];

  const reviews: Review[] =
    reviewsData.length > 0
      ? reviewsData
      : [
          {
            id: 1,
            name: "Swati Agrawal",
            role: "Google Reviews",
            avatar: "/img/clients/1.jpg",
            rating: 5,
            text: "Amazing experience !! Kids photoshoot is never easy, but the team did it with so much grace. I just loved the way SK Studio team handled my kid and captured the beautiful pictures which I will cherish for life.",
          },
          {
            id: 2,
            name: "Anisha Gopinathan",
            role: "Google Reviews",
            avatar: "/img/gallery/Themes/SK_00064.JPG",
            rating: 5,
            text: "We had an amazing experience for our maternity photoshoot! The team came with all required equipment and props and captured beautiful pictures. The photographer made us feel so comfortable throughout.",
          },
          {
            id: 3,
            name: "Prasad More",
            role: "Google Reviews",
            avatar: "/img/clients/1.jpg",
            rating: 5,
            text: "We had an amazing experience with SK Studio for our maternity photoshoot! The photographer was incredibly talented and made us feel so comfortable throughout the session. Highly recommend!",
          },
        ];

  useEffect(() => {
    if (reviews.length <= 1 || paused) return;
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % reviews.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [reviews.length, paused]);

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % reviews.length);
  };

  const current = reviews[activeIdx % reviews.length] || {
    id: 0,
    name: "",
    role: "",
    avatar: "/img/clients/1.jpg",
    rating: 5,
    text: "",
  };

  const marqueeClients = [
    "Force Motors",
    "Nirman Greens",
    "GK Builders",
    "Mahindra & Mahindra",
    "Bajaj Auto",
    "Ghar Soaps",
    "GVR Group",
    "One Group",
    "Sonigra Group",
    "Aswani Associates",
  ];

  return (
    <section
      id="testimonials"
      className="pt-12 md:pt-16 pb-0 px-4 md:px-12 bg-[var(--background)] border-t border-[var(--card-border)] relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto flex flex-col gap-6 md:gap-10">
        <div className="flex flex-col items-center text-center">
          <span className="text-[10px] md:text-xs font-bold tracking-[0.3em] text-[var(--accent)] uppercase font-mono mb-2">
            Client Stories · 5.0 ★ Rated
          </span>
          <TextReveal
            text="What People Say"
            style="mask"
            className="text-3xl md:text-5xl font-extrabold tracking-tight font-display text-[var(--foreground)]"
          />
        </div>

        {/* High-Contrast Dark Obsidian Carousel Spotlight Card */}
        <Reveal style="slide-up" className="max-w-4xl mx-auto w-full relative group">
          <div
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            className="relative rounded-3xl p-6 sm:p-8 md:p-12 shadow-2xl bg-[#0b0b0f] text-white border border-white/15 overflow-hidden hover:border-[#d1b06c]/50 transition-all duration-500"
          >
            {/* Ambient Gold Quote Watermark */}
            <div className="absolute top-0 right-6 -translate-y-4 text-[#d1b06c] opacity-[0.07] pointer-events-none rotate-12">
              <svg width="170" height="170" viewBox="0 0 24 24" fill="currentColor">
                <path d="M14.017 21L16.417 14.5C16.417 14.5 13.9 14.2 13.9 10.5C13.9 6.8 17.5 3 21.017 3V7.5C21.017 7.5 18.5 7.8 18.5 10.5C18.5 13.2 21.017 13.5 21.017 13.5L18.517 21H14.017ZM2.017 21L4.417 14.5C4.417 14.5 1.9 14.2 1.9 10.5C1.9 6.8 5.5 3 9.017 3V7.5C9.017 7.5 6.5 7.8 6.5 10.5C6.5 13.2 9.017 13.5 9.017 13.5L6.517 21H2.017Z" />
              </svg>
            </div>

            <div className="flex flex-col gap-5 relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  {[...Array(current.rating || 5)].map((_, i) => (
                    <Star key={i} size={16} fill="#d1b06c" stroke="#d1b06c" />
                  ))}
                </div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-white/50">
                  Verified Client Review
                </span>
              </div>

              <p className="text-sm sm:text-base md:text-xl text-white/95 font-display italic leading-relaxed font-light min-h-[84px]">
                &quot;{current.text}&quot;
              </p>

              <div className="flex items-center justify-between w-full pt-4 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <div className="relative w-11 h-11 md:w-12 md:h-12 rounded-full overflow-hidden border border-[#d1b06c]/60 bg-black shrink-0">
                    <StudioImage
                      src={current.avatar || "/img/clients/1.jpg"}
                      fallbackSrc="/img/clients/1.jpg"
                      alt={current.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col">
                    <h4 className="text-sm font-bold text-white font-display leading-tight">
                      {current.name}
                    </h4>
                    <span className="text-[11px] text-[#d1b06c] font-mono">{current.role}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 select-none shrink-0">
                  <div className="hidden sm:flex items-center gap-1.5 mr-2">
                    {reviews.map((r, i) => (
                      <button
                        key={r.id || i}
                        type="button"
                        onClick={() => setActiveIdx(i)}
                        aria-label={`View review ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          i === activeIdx ? "w-6 bg-[#d1b06c]" : "w-1.5 bg-white/30"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous Review"
                    className="p-2.5 md:p-3 rounded-full border border-white/15 bg-white/5 text-white hover:border-[#d1b06c] hover:text-[#d1b06c] active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next Review"
                    className="p-2.5 md:p-3 rounded-full border border-white/15 bg-white/5 text-white hover:border-[#d1b06c] hover:text-[#d1b06c] active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Brand Marquee */}
        <div className="w-full overflow-hidden py-6 border-y border-[var(--card-border)] relative">
          <div className="absolute top-0 bottom-0 left-0 w-16 md:w-24 bg-gradient-to-r from-[var(--background)] to-transparent z-10 pointer-events-none" />
          <div className="absolute top-0 bottom-0 right-0 w-16 md:w-24 bg-gradient-to-l from-[var(--background)] to-transparent z-10 pointer-events-none" />

          <div className="animate-marquee gap-14 items-center">
            {[...marqueeClients, ...marqueeClients].map((client, idx) => (
              <span
                key={`m-${idx}`}
                className="text-lg md:text-2xl font-bold tracking-[0.2em] uppercase font-accent text-neutral-300 hover:text-[var(--accent)] transition-colors select-none whitespace-nowrap"
              >
                {client}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
