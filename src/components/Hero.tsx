"use client";

import React, { useState } from "react";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import { useTheme, useContent } from "@/components/Providers";

export default function Hero() {
  const { theme } = useTheme();
  const { content } = useContent();
  const [isFiring, setIsFiring] = useState(false);

  const heroContent = content?.hero;

  const handleBookClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const contactSection = document.getElementById("contact");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" });
      const nameInput = document.getElementById("name");
      if (nameInput) {
        nameInput.focus();
      }
    } else {
      window.location.href = "/#contact";
    }
  };

  return (
    <section
      id="home"
      className="relative w-full bg-[#0a0a0a] text-white overflow-hidden select-none"
    >
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 pointer-events-none z-0 bg-[radial-gradient(circle_at_25%_25%,rgba(209,176,108,0.12),transparent_45%),radial-gradient(circle_at_75%_75%,rgba(139,157,131,0.08),transparent_50%)]"
      />

      {/* ═══════════════════════════════════════════════════ */}
      {/* MOBILE VIEW — Image only, NO text, pushed below top bar */}
      {/* ═══════════════════════════════════════════════════ */}
      <div className="md:hidden relative z-[1] pt-[56px]">
        <div className="relative w-full h-[65vh] min-h-[380px] max-h-[560px]">
          <img
            data-edit-id="hero.mobileBackgroundImage"
            src={heroContent?.mobileBackgroundImage || "/img/hero-mobile.jpg"}
            alt="SK Studio Pune Mobile Hero"
            className="w-full h-full object-cover object-center"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent pointer-events-none" />

          {/* Text Removed from Mobile View per user request */}

          {/* Book a Session Button at bottom of mobile hero image */}
          <div className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none z-20">
            <Reveal style="blur" delayMs={100} className="pointer-events-auto">
              <div className="animate-auto-float relative group">
                <div className="absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.7)_0%,rgba(242,169,79,0.3)_45%,transparent_70%)] blur-lg opacity-90 pointer-events-none transition-all duration-300 group-hover:opacity-100 group-hover:scale-110" />
                <a
                  data-edit-id="hero.btn2Text"
                  href="#contact"
                  onClick={handleBookClick}
                  className={`shutter-btn clickable text-xs font-bold tracking-wider px-6 py-3 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.8),0_4px_20px_rgba(0,0,0,0.4)] bg-white text-black border border-white/90 backdrop-blur-md transition-all duration-200 hover:scale-105 select-none ${
                    isFiring ? "firing" : ""
                  }`}
                  style={{ backgroundColor: "#ffffff", color: "#000000" }}
                >
                  <span className="shutter-label font-bold text-black" style={{ color: "#000000" }}>
                    <span className="text-black">{heroContent?.btn2Text || "Book a Session"}</span>
                    <ArrowRight size={14} className="text-black stroke-[2.5]" />
                  </span>
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      {/* ═══════════════════════════════════════════════════ */}
      {/* DESKTOP/LAPTOP VIEW — Full-bleed Ultra-HD Hero */}
      {/* ═══════════════════════════════════════════════════ */}
      <div className="hidden md:flex h-screen min-h-[640px] relative z-[1]">
        {/* Background Image Container — Full Bleed Edge-to-Edge */}
        <div className="absolute inset-0 z-0 bg-black">
          <img
            data-edit-id="hero.backgroundImage"
            src={heroContent?.backgroundImage || "/images/hero-desktop.jpg"}
            alt="SK Studio Pune Hero"
            loading="eager"
            decoding="async"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/30 via-black/10 to-black/30 pointer-events-none" />
        </div>

        {/* Right Side Text Container Box */}
        <div className="relative z-10 w-full h-full flex items-end pb-12 lg:pb-16 justify-end pr-12 lg:pr-20 xl:pr-28">
          <Reveal style="blur" delayMs={200}>
            <div className="max-w-md lg:max-w-lg xl:max-w-xl backdrop-blur-sm bg-black/15 border border-white/20 rounded-3xl p-8 lg:p-10 shadow-2xl">
              <h1
                data-edit-id="hero.title"
                className="text-3xl lg:text-4xl xl:text-5xl font-bold leading-tight tracking-tight mb-4"
              >
                {heroContent?.title || "SK Photo Studio"}
              </h1>
              <p
                data-edit-id="hero.description"
                className="text-sm lg:text-base text-white/80 leading-relaxed mb-8"
              >
                {heroContent?.description || "Premium photography studio in Pune capturing your most precious moments with artistic excellence and creative vision."}
              </p>

              {/* Book a Session Button */}
              <div className="animate-auto-float relative group inline-block">
                <div className="absolute -inset-3 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.7)_0%,rgba(242,169,79,0.3)_45%,transparent_70%)] blur-lg opacity-90 pointer-events-none transition-all duration-300 group-hover:opacity-100 group-hover:scale-110" />
                <a
                  data-edit-id="hero.btn2Text"
                  href="#contact"
                  onClick={handleBookClick}
                  className={`shutter-btn clickable text-sm font-bold tracking-wider px-7 py-3.5 rounded-full shadow-[0_0_30px_rgba(255,255,255,0.8),0_4px_20px_rgba(0,0,0,0.4)] bg-white text-black border border-white/90 backdrop-blur-md transition-all duration-200 hover:scale-105 select-none ${
                    isFiring ? "firing" : ""
                  }`}
                  style={{ backgroundColor: "#ffffff", color: "#000000" }}
                >
                  <span className="shutter-label font-bold text-black" style={{ color: "#000000" }}>
                    <span className="text-black">{heroContent?.btn2Text || "Book a Session"}</span>
                    <ArrowRight size={15} className="text-black stroke-[2.5]" />
                  </span>
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
