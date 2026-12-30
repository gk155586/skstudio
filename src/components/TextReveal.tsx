"use client";

import React, { useEffect, useRef, useState } from "react";

type TextRevealStyle = "words" | "chars" | "mask";

interface TextRevealProps {
  text: string;
  style?: TextRevealStyle;
  className?: string;
  delayMs?: number;
}

export default function TextReveal({
  text,
  style = "words",
  className = "",
  delayMs = 0,
}: TextRevealProps) {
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

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (style === "mask") {
    return (
      <div ref={ref} className={`overflow-hidden ${className}`}>
        <span
          className="inline-block"
          style={{
            opacity: visible ? 1 : 0,
            transform: visible ? "translate3d(0, 0, 0)" : "translate3d(0, 100%, 0)",
            transition: `transform 680ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, opacity 480ms ease ${delayMs}ms`,
          }}
        >
          {text}
        </span>
      </div>
    );
  }

  const tokens = style === "chars" ? text.split("") : text.split(" ");

  return (
    <div ref={ref} className={className} aria-label={text}>
      {tokens.map((token, idx) => {
        const stepDelay = Math.min(delayMs + idx * (style === "chars" ? 22 : 45), 480);
        return (
          <span
            key={`${idx}-${token}`}
            aria-hidden="true"
            className="inline-block"
            style={{
              opacity: visible ? 1 : 0,
              transform: visible ? "translate3d(0, 0, 0)" : "translate3d(0, 18px, 0)",
              transition: `opacity 450ms ease ${stepDelay}ms, transform 560ms cubic-bezier(0.22, 1, 0.36, 1) ${stepDelay}ms`,
            }}
          >
            {token === " " ? "\u00A0" : token}
            {style === "words" && idx < tokens.length - 1 ? "\u00A0" : ""}
          </span>
        );
      })}
    </div>
  );
}
