"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useContent } from "@/components/Providers";

export interface SocialItemConfig {
  id: "whatsapp" | "sms" | "email" | "instagram" | "facebook";
  name: string;
  handle: string;
  href: string;
  external?: boolean;
  accentBg: string;
  accentText: string;
  iconBg: string;
  iconColor: string;
  onVisit?: () => void;
  renderIcon: () => React.ReactNode;
}

/**
 * Splits text into individual letters animating in backward order (right-to-left)
 * matching the Jitter.video specification (`split: letters, order: backward, scale: 1.2, slideDirection: up`).
 */
function BackwardSplitText({ text }: { text: string }) {
  const chars = Array.from(text);
  const total = chars.length;

  return (
    <span className="inline-flex items-center whitespace-nowrap font-sans font-bold tracking-tight text-xs sm:text-[13px] text-[#4b4b4b]">
      {chars.map((ch, idx) => {
        const backwardIndex = total - 1 - idx;
        return (
          <motion.span
            key={`${idx}-${ch}`}
            initial={{ opacity: 0, y: 12, scale: 1.2 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.24,
              delay: 0.16 + Math.min(backwardIndex, 22) * 0.025,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block"
          >
            {ch === " " ? "\u00A0" : ch}
          </motion.span>
        );
      })}
    </span>
  );
}

export default function SocialHandleBadges({
  className = "",
}: {
  className?: string;
}) {
  const { content } = useContent();
  const [openMap, setOpenMap] = useState<Record<string, boolean>>({});

  const phone = content?.contact?.phone || "+91 93071 12119";
  const email = content?.contact?.email || "skstudiopune@gmail.com";
  const cleanPhone = phone.replace(/[^+\d]/g, "") || "+919307112119";
  const waDigits = cleanPhone.replace(/^\+/, "") || "919307112119";

  const items: SocialItemConfig[] = [
    {
      id: "whatsapp",
      name: "WhatsApp",
      handle: phone,
      href: `https://wa.me/${waDigits}`,
      external: true,
      accentBg: "from-emerald-500/15 via-emerald-400/10 to-transparent",
      accentText: "text-emerald-600",
      iconBg: "bg-emerald-500/12 border-emerald-500/30",
      iconColor: "text-emerald-600",
      onVisit: () => {
        try {
          fetch("/api/admin/enquiries", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: "WhatsApp Visitor",
              phone: `${phone} (WhatsApp)`,
              source: "Social Badge WhatsApp",
              service: "WhatsApp Consultation",
              message: "Visitor clicked interactive WhatsApp social handle link",
            }),
          }).catch(() => {});
        } catch {}
      },
      renderIcon: () => (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.003 5.419 5.422.002 12.038.002c3.202.001 6.212 1.248 8.477 3.517 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.618-5.423 12.037-12.042 12.037-2.006-.001-3.978-.505-5.733-1.464L0 24zm6.082-3.26c1.602.951 3.5 1.452 5.897 1.453 5.4 0 9.792-4.393 9.795-9.797.002-2.618-1.013-5.08-2.859-6.929-1.848-1.849-4.31-2.86-6.924-2.86-5.404 0-9.8 4.394-9.802 9.8-.001 2.083.541 4.117 1.568 5.923l.1.178-1.096 4.004 4.1-.1.176-.113z" />
        </svg>
      ),
    },
    {
      id: "sms",
      name: "SMS",
      handle: `SMS ${phone}`,
      href: `sms:${cleanPhone}`,
      external: false,
      accentBg: "from-indigo-500/15 via-indigo-400/10 to-transparent",
      accentText: "text-indigo-600",
      iconBg: "bg-indigo-500/12 border-indigo-500/30",
      iconColor: "text-indigo-600",
      renderIcon: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      ),
    },
    {
      id: "email",
      name: "Email",
      handle: email,
      href: `mailto:${email}`,
      external: false,
      accentBg: "from-rose-500/15 via-rose-400/10 to-transparent",
      accentText: "text-rose-600",
      iconBg: "bg-rose-500/12 border-rose-500/30",
      iconColor: "text-rose-600",
      renderIcon: () => (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      id: "instagram",
      name: "Instagram",
      handle: "sk kids pune",
      href: "https://www.instagram.com/sk_kids_pune?igsh=MWpjbDljN2pudnIyOA==",
      external: true,
      accentBg: "from-pink-500/15 via-amber-400/10 to-transparent",
      accentText: "text-pink-600",
      iconBg: "bg-pink-500/12 border-pink-500/30",
      iconColor: "text-pink-600",
      renderIcon: () => (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
      ),
    },
    {
      id: "facebook",
      name: "Facebook",
      handle: "SK Studio Pune",
      href: "https://www.facebook.com/banwarideepankshi/",
      external: true,
      accentBg: "from-blue-500/15 via-blue-400/10 to-transparent",
      accentText: "text-blue-600",
      iconBg: "bg-blue-500/12 border-blue-500/30",
      iconColor: "text-blue-600",
      renderIcon: () => (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1V12h3v3h-3v6.8c4.56-.93 8-4.96 8-9.8z" />
        </svg>
      ),
    },
  ];

  const toggleItem = (id: string) => {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {items.map((item) => {
        const isOpen = Boolean(openMap[item.id]);

        return (
          <motion.div
            key={item.id}
            layout
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`relative overflow-hidden rounded-2xl border transition-shadow duration-300 ${
              isOpen
                ? "bg-white/95 border-neutral-200 shadow-[0_8px_24px_rgba(0,0,0,0.12)] pr-3.5"
                : "bg-white/90 border-neutral-200/80 shadow-sm hover:shadow-md"
            }`}
          >
            {/* Wipe Shader Pass matching Jitter Wipe keyframe when opening */}
            {isOpen && (
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0.8 }}
                animate={{ scaleX: 1, opacity: 0 }}
                transition={{ duration: 0.65, ease: "linear" }}
                style={{ transformOrigin: "left center" }}
                className={`pointer-events-none absolute inset-0 bg-gradient-to-r ${item.accentBg}`}
              />
            )}

            <div className="relative z-10 flex items-center">
              {/* Icon Toggle Trigger: Click to Animate Open & Stop; Click Again to Close */}
              <motion.button
                type="button"
                onClick={() => toggleItem(item.id)}
                aria-label={isOpen ? `Collapse ${item.name} handle` : `Reveal ${item.name} link`}
                aria-expanded={isOpen}
                whileTap={{ scale: 0.92 }}
                animate={
                  isOpen
                    ? { scale: [0.85, 1.08, 1], x: 0 }
                    : { scale: 1, x: 0 }
                }
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer transition-colors ${item.iconColor} hover:bg-black/5`}
              >
                {item.renderIcon()}
              </motion.button>

              {/* Revealed Clickable Handle Link (`Animates in, stops open; click link to visit`) */}
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.a
                    key={`${item.id}-link`}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    onClick={item.onVisit}
                    initial={{ opacity: 0, width: 0, x: 24 }}
                    animate={{ opacity: 1, width: "auto", x: 0 }}
                    exit={{ opacity: 0, width: 0, x: 14 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden flex items-center gap-2 pl-1 py-2 group/link"
                  >
                    <BackwardSplitText text={item.handle} />
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center bg-neutral-100 group-hover/link:bg-neutral-900 group-hover/link:text-white transition-colors shrink-0 ${item.accentText}`}
                    >
                      <ArrowUpRight size={13} />
                    </span>
                  </motion.a>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
