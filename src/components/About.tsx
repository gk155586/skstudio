"use client";

import React, { useEffect, useState, useRef } from "react";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";
import StudioImage from "@/components/StudioImage";
import { useContent } from "@/components/Providers";

interface StatItemProps {
  end: number;
  label: string;
  suffix?: string;
}

function StatCounter({ end, label, suffix = "" }: StatItemProps) {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    let rafId = 0;
    const startTime = performance.now();
    const duration = 1300;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(end * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [hasStarted, end]);

  return (
    <div ref={ref} className="text-center flex flex-col items-center p-5 md:p-6 border-b md:border-b-0 md:border-r border-[var(--card-border)] last:border-0 md:w-1/3">
      <h3 className="text-4xl md:text-5xl lg:text-6xl font-bold text-[var(--accent)] font-display tracking-tight mb-1.5">
        {count}
        {suffix}
      </h3>
      <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-600 font-mono font-semibold">
        {label}
      </p>
    </div>
  );
}

export default function About() {
  const { content } = useContent();
  const aboutData = content?.about;

  return (
    <section id="about" className="py-14 md:py-20 px-4 md:px-12 bg-[var(--background)] border-t border-[var(--card-border)] relative overflow-hidden">
      <div className="absolute top-1/4 right-0 w-80 h-80 rounded-full bg-[var(--accent)] opacity-[0.04] blur-[120px] pointer-events-none" />

      {/* DESKTOP/LAPTOP VIEW */}
      <div className="hidden md:flex max-w-6xl mx-auto flex-col lg:flex-row gap-14 items-center">
        <Reveal style="diagonal" className="w-full lg:w-1/2">
          <div className="relative aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl group border border-[var(--card-border)] w-full bg-neutral-900">
            <StudioImage
              data-edit-id="about.image"
              src={aboutData?.image || "/img/exp.jpg"}
              fallbackSrc="/img/exp.jpg"
              alt="SK Studio Pune Studio Session"
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80" />

            <div className="absolute bottom-6 left-6 flex flex-col gap-1">
              <span data-edit-id="about.established" className="text-xs font-semibold tracking-widest text-[var(--accent)] font-mono uppercase">
                {aboutData?.established || "Established 2016"}
              </span>
              <h4 data-edit-id="about.awardLabel" className="text-xl font-bold text-white font-display">
                {aboutData?.awardLabel || "Pune's Highest Rated Firm"}
              </h4>
            </div>
          </div>
        </Reveal>

        <div className="w-full lg:w-1/2 flex flex-col gap-5">
          <span data-edit-id="about.tag" className="text-xs font-bold tracking-[0.3em] text-[var(--accent)] uppercase font-mono">
            {aboutData?.tag || "CONFIDENT STUDIO STORY"}
          </span>
          <div data-edit-id="about.title">
            <TextReveal
              text={aboutData?.title || "Crafting Unforgettable Visual Stories. Professional Excellence."}
              style="words"
              className="text-3xl md:text-4xl font-extrabold tracking-tight text-[var(--foreground)] font-display leading-[1.15]"
            />
          </div>

          <div className="text-neutral-600 flex flex-col gap-4 font-normal leading-relaxed text-sm md:text-base">
            <p data-edit-id="about.p1">
              {aboutData?.p1 || "SK Studio Pune is a distinguished visual arts firm known for capturing unforgettable moments with cinematic precision, utilizing best-in-class props, sets, and styling."}
            </p>
            <p data-edit-id="about.p2">
              {aboutData?.p2 || "With over 1,400+ positive reviews, we stand proud as one of Pune's most-rated photography firms. Our client portfolio includes corporate builders, national sports figures, and destination projects."}
            </p>
            <p data-edit-id="about.p3" className="font-sans font-semibold text-[var(--accent)] italic">
              {aboutData?.p3 || "Dedicated to Precision, Artistry & Timeless Storytelling."}
            </p>
          </div>

          <div className="flex flex-row border border-[var(--card-border)] rounded-2xl bg-[var(--card-bg)] overflow-hidden shadow-lg mt-2 divide-x divide-[var(--card-border)]">
            {(aboutData?.stats || [
              { end: 1400, label: "Google Reviews", suffix: "+" },
              { end: 350, label: "Projects Completed", suffix: "+" },
              { end: 10, label: "Years Experience", suffix: "+" },
            ]).map((stat: any, idx: number) => (
              <StatCounter key={idx} end={stat.end} label={stat.label} suffix={stat.suffix || ""} />
            ))}
          </div>
        </div>
      </div>

      {/* MOBILE VIEW */}
      <div className="flex flex-col md:hidden max-w-6xl mx-auto gap-6">
        <Reveal style="diagonal" className="w-full">
          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden shadow-xl group border border-[var(--card-border)] w-full bg-neutral-900">
            <StudioImage
              data-edit-id="about.image"
              src={aboutData?.image || "/img/exp.jpg"}
              fallbackSrc="/img/exp.jpg"
              alt="SK Studio Pune Studio Session"
              fill
              className="object-cover"
              sizes="100vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent opacity-85" />

            <div className="absolute bottom-4 left-4 flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold tracking-widest text-[var(--accent)] font-mono uppercase">
                {aboutData?.established || "Established 2016"}
              </span>
              <h4 className="text-base font-bold text-white font-display">
                {aboutData?.awardLabel || "Pune's Highest Rated Firm"}
              </h4>
            </div>
          </div>
        </Reveal>

        <div className="flex flex-col gap-3">
          <span className="text-[10px] font-bold tracking-[0.28em] text-[var(--accent)] uppercase font-mono">
            {aboutData?.tag || "CONFIDENT STUDIO STORY"}
          </span>
          <h2 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)] font-display leading-[1.15]">
            {aboutData?.title || "Crafting Unforgettable Visual Stories. Professional Excellence."}
          </h2>

          <div className="text-neutral-600 flex flex-col gap-3 font-normal leading-relaxed text-sm">
            <p>
              {aboutData?.p1 || "SK Studio Pune is a distinguished visual arts firm known for capturing unforgettable moments with cinematic precision, utilizing best-in-class props, sets, and styling."}
            </p>
            <p className="font-sans font-semibold text-[var(--accent)] italic">
              {aboutData?.p3 || "Dedicated to Precision, Artistry & Timeless Storytelling."}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 border border-[var(--card-border)] rounded-2xl bg-[var(--card-bg)] divide-x divide-[var(--card-border)] overflow-hidden shadow-md">
          {(aboutData?.stats || [
            { end: 1400, label: "Reviews", suffix: "+" },
            { end: 350, label: "Projects", suffix: "+" },
            { end: 10, label: "Years", suffix: "+" },
          ]).map((stat: any, idx: number) => (
            <div key={idx} className="p-3.5 text-center flex flex-col items-center justify-center">
              <span className="text-xl font-extrabold text-[var(--accent)] font-display">
                {stat.end}{stat.suffix || ""}
              </span>
              <span className="text-[9px] font-mono uppercase tracking-wider text-neutral-600 mt-0.5 line-clamp-1">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
