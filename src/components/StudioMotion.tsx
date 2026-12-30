"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

export default function StudioMotion() {
  const pathname = usePathname();
  const barRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  const disabled = pathname?.startsWith("/admin") || pathname === "/login";

  // 1. Hardware-accelerated top scroll progress line (0 layout thrashing)
  useEffect(() => {
    if (disabled) return;
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const bar = barRef.current;
      if (!bar) return;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [disabled, pathname]);

  // 2. Subtle desktop studio viewfinder spotlight cursor (pointer: fine only)
  useEffect(() => {
    if (disabled || typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || reduced) return;

    const dot = dotRef.current;
    if (!dot) return;

    let tx = -100;
    let ty = -100;
    let cx = -100;
    let cy = -100;
    let active = false;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!active) {
        active = true;
        dot.style.opacity = "1";
      }
    };

    const onLeave = () => {
      active = false;
      dot.style.opacity = "0";
    };

    const loop = () => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      dot.style.transform = `translate3d(${cx - 14}px, ${cy - 14}px, 0)`;
      raf = window.requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    raf = window.requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
      window.cancelAnimationFrame(raf);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <>
      {/* Top Champagne Gold Reading / Scroll Progress Line */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2.5px] z-[70] pointer-events-none bg-transparent"
      >
        <div
          ref={barRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[#b08d4b] via-[#f2d08a] to-[#b08d4b] shadow-[0_0_12px_rgba(209,176,108,0.8)]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Subtle Studio Aperture Reticle on Desktop Pointer */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="hidden lg:block fixed top-0 left-0 w-7 h-7 rounded-full border border-[#d1b06c]/45 pointer-events-none z-[65] opacity-0 transition-opacity duration-300 mix-blend-difference"
      >
        <span className="absolute inset-2.5 rounded-full bg-[#d1b06c]/70" />
      </div>
    </>
  );
}
