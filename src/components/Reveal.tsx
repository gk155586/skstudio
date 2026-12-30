"use client";

import React, { useEffect, useRef, useState } from "react";

type RevealStyle = "blur" | "slide-up" | "diagonal" | "split" | "zoom" | "fade" | string;

interface RevealProps {
  children: React.ReactNode;
  style?: RevealStyle;
  className?: string;
  delayMs?: number;
}

export default function Reveal({
  children,
  style = "slide-up",
  className = "",
  delayMs = 0,
}: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    // Reveal immediately if already inside or above initial viewport
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    let revealed = false;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !revealed) {
            revealed = true;
            setVisible(true);
            observer.disconnect();
          }
        }
      },
      { threshold: 0.04, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = (() => {
    switch (style) {
      case "diagonal":
        return "translate3d(-16px, 20px, 0) scale(0.98)";
      case "split":
        return "translate3d(0, 20px, 0) scale(0.97)";
      case "zoom":
        return "translate3d(0, 12px, 0) scale(0.94)";
      case "fade":
        return "translate3d(0, 0, 0)";
      case "blur":
      case "slide-up":
      default:
        return "translate3d(0, 22px, 0) scale(0.985)";
    }
  })();

  const cappedDelay = Math.min(Math.max(delayMs, 0), 320);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translate3d(0, 0, 0) scale(1)" : hiddenTransform,
        transition: `opacity 520ms cubic-bezier(0.22, 1, 0.36, 1) ${cappedDelay}ms, transform 620ms cubic-bezier(0.22, 1, 0.36, 1) ${cappedDelay}ms`,
        willChange: visible ? "auto" : "opacity, transform",
      }}
    >
      {children}
    </div>
  );
}
