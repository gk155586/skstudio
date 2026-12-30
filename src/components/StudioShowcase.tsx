"use client";

import React, { useRef, useState } from "react";
import { SlidersHorizontal, MoveHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import StudioImage from "@/components/StudioImage";

interface SamplePair {
  id: string;
  label: string;
  src: string;
  alt: string;
}

const COMPARE_SAMPLES: SamplePair[] = [
  {
    id: "eyara",
    label: "Baby Theme Cinema",
    src: "/img/gallery/Eyara/SK_09102_copy.jpg",
    alt: "Baby theme studio portrait raw vs master color grade comparison",
  },
  {
    id: "wedding",
    label: "Bride & Groom Editorial",
    src: "/img/slid/4.JPG",
    alt: "Wedding couple raw vs fine-art color grade comparison",
  },
  {
    id: "themes",
    label: "Outdoor Setup",
    src: "/img/gallery/Themes/SK_00064.JPG",
    alt: "Outdoor baby tent set raw vs retouch comparison",
  },
];

export default function StudioShowcase() {
  const [sliderPos, setSliderPos] = useState(52);
  const [activeSample, setActiveSample] = useState(COMPARE_SAMPLES[0]);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateSliderFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(2, Math.min(98, Math.round(pct * 10) / 10)));
  };

  return (
    <section
      id="retouch-compare"
      className="py-14 md:py-20 px-4 md:px-12 bg-[#09090b] text-white relative overflow-hidden border-t border-white/10"
    >
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 md:mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.28em] text-[#d1b06c] font-semibold">
              <SlidersHorizontal size={13} /> Post-Production Craft
            </span>
            <h2 className="mt-2.5 text-3xl sm:text-5xl font-extrabold font-display tracking-tight leading-[1.08]">
              From Raw Lens Capture to{" "}
              <span className="text-[#d1b06c]">Fine-Art Cinema.</span>
            </h2>
          </div>

          {/* Preset switcher */}
          <div className="flex flex-wrap items-center gap-2">
            {COMPARE_SAMPLES.map((sample) => {
              const selected = activeSample.id === sample.id;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => setActiveSample(sample)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    selected
                      ? "bg-[#d1b06c] text-black shadow-[0_8px_22px_rgba(209,176,108,0.28)]"
                      : "bg-white/5 text-neutral-300 border border-white/10 hover:border-white/30"
                  }`}
                >
                  {sample.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Left/Right Before & After Slider */}
        <div className="flex flex-col gap-4">
          <div
            ref={containerRef}
            onPointerDown={(e) => {
              setIsDragging(true);
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {}
              updateSliderFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (isDragging || e.buttons === 1) {
                updateSliderFromClientX(e.clientX);
              }
            }}
            onPointerUp={(e) => {
              setIsDragging(false);
              try {
                e.currentTarget.releasePointerCapture(e.pointerId);
              } catch {}
            }}
            onPointerCancel={() => setIsDragging(false)}
            className="relative w-full max-w-5xl mx-auto aspect-[3/2] max-h-[640px] rounded-3xl overflow-hidden border border-white/15 bg-black shadow-2xl select-none touch-none cursor-ew-resize"
          >
            {/* Native range input overlay guarantees cursor, tap, touch drag, and keyboard arrows always work */}
            <input
              type="range"
              min={2}
              max={98}
              step={0.5}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              aria-label="Slide left or right to compare Unedited Exposure and Edited Exposure"
              className="absolute inset-0 z-40 h-full w-full opacity-0 cursor-ew-resize m-0"
            />

            {/* BASE LAYER: Master Edited Exposure */}
            <div className="pointer-events-none absolute inset-0">
              <StudioImage
                src={activeSample.src}
                alt={`${activeSample.alt} — Edited Exposure`}
                fill
                quality={94}
                loading="eager"
                draggable={false}
                sizes="(max-width: 768px) 100vw, 1024px"
                className="object-cover object-center contrast-[1.06] saturate-[1.12] brightness-[1.03]"
              />
              <span className="absolute top-4 right-4 z-20 px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-[#d1b06c]/40 text-[10px] sm:text-xs font-mono uppercase tracking-[0.18em] text-[#d1b06c] font-bold">
                Edited Exposure
              </span>
            </div>

            {/* TOP CLIPPED LAYER: Unedited Raw Exposure */}
            <div
              className="pointer-events-none absolute inset-0 will-change-[clip-path]"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <StudioImage
                src={activeSample.src}
                alt={`${activeSample.alt} — Unedited Exposure`}
                fill
                quality={94}
                loading="eager"
                draggable={false}
                sizes="(max-width: 768px) 100vw, 1024px"
                className="object-cover object-center brightness-[0.86] contrast-[0.76] saturate-[0.58]"
              />
              <span className="absolute top-4 left-4 z-20 px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/20 text-[10px] sm:text-xs font-mono uppercase tracking-[0.18em] text-neutral-200 font-semibold">
                Unedited Exposure
              </span>
            </div>

            {/* Vertical Divider + High-Contrast Left/Right Handle */}
            <div
              className="pointer-events-none absolute inset-y-0 z-30 w-0.5 bg-[#d1b06c] shadow-[0_0_20px_rgba(209,176,108,0.8)]"
              style={{ left: `${sliderPos}%`, transform: "translateX(-50%)" }}
            >
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#d1b06c] text-black border-2 border-white shadow-[0_8px_28px_rgba(0,0,0,0.65)] flex items-center justify-center">
                <MoveHorizontal size={20} strokeWidth={2.4} />
              </div>
            </div>
          </div>

          {/* Explicit Accessible Left / Right Scrubber Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-2 text-xs text-neutral-400">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSliderPos((p) => Math.max(2, p - 15))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-[#d1b06c]/50 text-white text-[11px] font-mono transition-colors cursor-pointer"
              >
                <ChevronLeft size={14} /> Show More Edited
              </button>
              <button
                type="button"
                onClick={() => setSliderPos((p) => Math.min(98, p + 15))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 hover:border-[#d1b06c]/50 text-white text-[11px] font-mono transition-colors cursor-pointer"
              >
                Show More Raw <ChevronRight size={14} />
              </button>
            </div>
            <span className="font-mono text-[11px] text-neutral-400">
              Drag the gold Left/Right slider anywhere over the frame ({Math.round(sliderPos)}%)
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
