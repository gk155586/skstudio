"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { FaYoutube } from "react-icons/fa";
import { useContent } from "@/components/Providers";
import SocialHandleBadges from "@/components/SocialHandleBadges";

export default function Footer() {
  const { content } = useContent();
  const scrollToTop = (e: React.MouseEvent) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[var(--card-bg)] border-t border-[var(--card-border)] py-16 px-6 md:px-12 relative overflow-hidden">
      <div className="max-w-6xl mx-auto flex flex-col gap-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo Column */}
          <div className="flex flex-col gap-6">
            <Link href="/" className="flex items-center select-none w-fit">
              <img
                src="/img/logo-light.png"
                alt="SK Studio Pune Logo"
                className="h-14 w-auto object-contain logo-blend transition-transform duration-500 hover:scale-105"
              />
            </Link>
            
            <p className="text-xs text-neutral-600 font-sans leading-relaxed">
              Bespoke concept photography and high-end video production based in Pune, India. Delivering premium wooden bound photo books and layflat albums.
            </p>

            {/* Studio Cinema Channel Link */}
            <div className="flex items-center gap-3">
              <a
                href="https://www.youtube.com/@dbartworks-thepremiumweddi5090"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube Cinema Channel"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[var(--background)] border border-[var(--card-border)] text-neutral-600 hover:text-[var(--accent)] hover:border-[var(--accent)] transition-all duration-300 text-xs font-medium"
              >
                <FaYoutube size={16} />
                <span>YouTube Films</span>
              </a>
            </div>
          </div>



          {/* Galleries Sitemap */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--foreground)] font-mono">
              Featured Portfolios
            </h4>
            <ul className="flex flex-col gap-2">
              <li>
                <Link href="/services/wedding" className="text-xs text-neutral-600 hover:text-[var(--accent)] transition-colors">
                  Wedding & Pre-Wedding
                </Link>
              </li>
              <li>
                <Link href="/services/maternity-indoor" className="text-xs text-neutral-600 hover:text-[var(--accent)] transition-colors">
                  Maternity Portraits
                </Link>
              </li>
              <li>
                <Link href="/services/baby" className="text-xs text-neutral-600 hover:text-[var(--accent)] transition-colors">
                  Baby & Kids Shoots
                </Link>
              </li>
              <li>
                <Link href="/photo-frames" className="text-xs text-neutral-600 hover:text-[var(--accent)] transition-colors">
                  Custom Photo Frames
                </Link>
              </li>
              <li>
                <Link href="/packages" className="text-xs text-neutral-600 hover:text-[var(--accent)] transition-colors">
                  Packages &amp; Quote Estimator
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Sitemap */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--foreground)] font-mono">
              Contact Us
            </h4>
            <ul className="flex flex-col gap-2 text-xs text-neutral-600 leading-relaxed font-sans font-normal">
              <li data-edit-id="contact.phone">WhatsApp: {content?.contact?.phone || "+91 93071 12119"}</li>
              <li>
                Mail:{" "}
                <a 
                  data-edit-id="contact.email"
                  href={`mailto:${content?.contact?.email || "skstudiopune@gmail.com"}`} 
                  className="hover:text-[var(--accent)] transition-colors lowercase"
                >
                  {content?.contact?.email || "skstudiopune@gmail.com"}
                </a>
              </li>
              <li data-edit-id="contact.address" className="leading-relaxed">
                {content?.contact?.address ||
                  "SK STUDIO PUNE, Ventila Park Colony, Ventila Building, Shop 1, Ganesh Nagar, Bopkhel, Pimpri-Chinchwad, Maharashtra 411031"}
              </li>
              <li>
                <a href="https://maps.app.goo.gl/EQD3XCnd3bNyd8GG6" target="_blank" rel="noreferrer" className="text-[var(--accent)] hover:underline">
                  Open Map Location
                </a>
              </li>
            </ul>
          </div>

          {/* Connect Column */}
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--foreground)] font-mono">
              Connect With Us
            </h4>
            <p className="text-[11px] text-neutral-500">
              Tap any icon to reveal its link, tap again to close.
            </p>
            <SocialHandleBadges />
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="flex flex-col md:flex-row items-center justify-between border-t border-[var(--card-border)] pt-8 mt-4 select-none gap-4">
          <p className="text-[10px] text-gray-500 font-mono tracking-widest">
            © 2026 SK STUDIO. ALL RIGHTS RESERVED.
          </p>
          
          <div className="flex items-center gap-4">
            <a
              href="#home"
              onClick={scrollToTop}
              className="flex items-center gap-2 text-xs text-gray-500 hover:text-[var(--accent)] transition-colors font-mono"
            >
              Back To Top <ArrowUp size={12} className="animate-bounce" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
