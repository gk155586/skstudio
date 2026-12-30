"use client";

import React from "react";
import { usePathname } from "next/navigation";

export default function FloatingChatWidget() {
  const pathname = usePathname();

  if (pathname?.startsWith("/bookings") || pathname?.startsWith("/admin")) {
    return null;
  }

  const whatsappPhone = "919307112119";
  const defaultText = encodeURIComponent(
    "Hello SK Photo Studio Pune, I would like to inquire about photoshoot booking & package details!"
  );
  const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${defaultText}`;

  const handleWhatsAppClick = () => {
    try {
      fetch("/api/admin/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "WhatsApp Visitor",
          phone: "+91 9307112119 (WhatsApp)",
          source: "WhatsApp Floating Button",
          service: "WhatsApp Consultation",
          message: `Visitor initiated WhatsApp chat from page: ${pathname || "home"}`,
        }),
      }).catch(() => {});
    } catch {}
  };

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleWhatsAppClick}
      aria-label="Chat with SK Photo Studio Pune on WhatsApp"
      className="fixed right-4 sm:right-6 z-[9990] flex items-center gap-2.5 group select-none"
      style={{ bottom: "max(18px, calc(12px + env(safe-area-inset-bottom)))" }}
    >
      <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#111114]/95 backdrop-blur-md text-[#25d366] border border-[#25d366]/40 px-4 py-2 rounded-full text-xs font-bold shadow-[0_8px_24px_rgba(0,0,0,0.45)] group-hover:bg-[#25d366] group-hover:text-black transition-all duration-300">
        <span>💬 WhatsApp Studio</span>
      </span>
      <span className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#25d366] to-[#128c7e] flex items-center justify-center border-2 border-white/30 text-white shadow-[0_10px_28px_rgba(37,211,102,0.45)] group-hover:scale-110 active:scale-95 transition-transform duration-200">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.461c-2.81 0-5.405-1.094-7.388-2.906-1.984-1.813-3.136-4.298-3.136-7.009 0-5.466 4.708-9.93 10.524-9.93 5.815 0 10.523 4.464 10.523 9.93 0 2.711-1.152 5.196-3.136 7.009-1.983 1.812-4.578 2.906-7.387 2.906z" />
        </svg>
      </span>
    </a>
  );
}
