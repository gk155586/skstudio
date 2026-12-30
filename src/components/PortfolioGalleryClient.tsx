"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";
import StudioImage from "@/components/StudioImage";

function toFastLightboxSrc(url?: string, width = 1440): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("/images/") || url.startsWith("/img/")) {
    return `/api/img?src=${encodeURIComponent(url)}&w=${width}&q=90`;
  }
  if (url.startsWith("/api/admin/gallery/file")) {
    return url.includes("w=") ? url : `${url}${url.includes("?") ? "&" : "?"}w=${width}`;
  }
  return url;
}

function prewarmImage(url?: string, width = 1280) {
  if (typeof window === "undefined") return;
  const fast = toFastLightboxSrc(url, width);
  if (!fast) return;
  const img = new window.Image();
  img.decoding = "async";
  img.src = fast;
}

export default function PortfolioGalleryClient({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    document.body.style.overflow = "hidden";
    if (images.length > 1) {
      prewarmImage(images[(lightboxIdx + 1) % images.length], 1280);
      prewarmImage(images[(lightboxIdx - 1 + images.length) % images.length], 1280);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % images.length));
      if (e.key === "ArrowLeft") setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + images.length) % images.length));
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxIdx, images]);

  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
        {images.map((url, idx) => (
          <button
            key={`${url}-${idx}`}
            type="button"
            onClick={() => {
              setZoomScale(1);
              setLightboxIdx(idx);
            }}
            onMouseEnter={() => prewarmImage(url, 1280)}
            onTouchStart={() => prewarmImage(url, 1280)}
            className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden border border-[var(--card-border)] shadow-md group bg-neutral-900 cursor-pointer active:scale-[0.98] transition-all text-left"
          >
            <StudioImage
              src={url}
              alt={`${title} Session Shot ${idx + 1}`}
              fill
              loading={idx < 3 ? "eager" : "lazy"}
              className="object-cover object-[50%_18%] transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3">
              <span className="text-[10px] font-mono text-white/90">Shot #{idx + 1}</span>
              <span className="px-2.5 py-1 rounded-full bg-[var(--accent)] text-black text-[9px] font-extrabold uppercase">
                View HD
              </span>
            </div>
          </button>
        ))}
      </div>

      {lightboxIdx !== null && (
        <div
          className="fixed inset-0 z-[999999] bg-black/95 backdrop-blur-md flex flex-col justify-between p-3 sm:p-5 select-none pt-safe pb-safe"
          onClick={() => setLightboxIdx(null)}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null || zoomScale > 1.05) return;
            const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
            if (Math.abs(diff) > 40) {
              setZoomScale(1);
              setLightboxIdx((prev) =>
                prev === null
                  ? null
                  : diff > 0
                  ? (prev - 1 + images.length) % images.length
                  : (prev + 1) % images.length
              );
            }
            touchStartX.current = null;
          }}
        >
          <div className="flex items-center justify-between text-white" onClick={(e) => e.stopPropagation()}>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-mono font-bold">
              {lightboxIdx + 1} / {images.length} · {title}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomScale((z) => Math.min(2.5, z + 0.35))}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn size={16} />
              </button>
              <button
                type="button"
                onClick={() => setZoomScale((z) => Math.max(1, z - 0.35))}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut size={16} />
              </button>
              {zoomScale > 1 && (
                <button
                  type="button"
                  onClick={() => setZoomScale(1)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                  aria-label="Reset zoom"
                >
                  <RotateCcw size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="p-2 rounded-full bg-white/15 hover:bg-[var(--accent)] hover:text-black transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="relative flex-1 flex items-center justify-center overflow-hidden" onClick={(e) => e.stopPropagation()}>
            {images.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setZoomScale(1);
                  setLightboxIdx((lightboxIdx - 1 + images.length) % images.length);
                }}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 border border-[#d1b06c]/60 text-[#d1b06c] flex items-center justify-center hover:bg-[#d1b06c] hover:text-black transition-all z-20 cursor-pointer"
                aria-label="Previous"
              >
                <ChevronLeft size={20} />
              </button>
            )}

            <img
              src={toFastLightboxSrc(images[lightboxIdx], 1280)}
              alt={`${title} Shot ${lightboxIdx + 1}`}
              className="max-w-[90vw] max-h-[76vh] object-contain rounded-xl shadow-2xl transition-transform duration-200"
              style={{ transform: `scale(${zoomScale})` }}
              onClick={() => {
                if (zoomScale === 1) setLightboxIdx(null);
                else setZoomScale(1);
              }}
            />

            {images.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setZoomScale(1);
                  setLightboxIdx((lightboxIdx + 1) % images.length);
                }}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 border border-[#d1b06c]/60 text-[#d1b06c] flex items-center justify-center hover:bg-[#d1b06c] hover:text-black transition-all z-20 cursor-pointer"
                aria-label="Next"
              >
                <ChevronRight size={20} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pt-2" onClick={(e) => e.stopPropagation()}>
            {images.map((url, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setZoomScale(1);
                  setLightboxIdx(idx);
                }}
                className={`relative w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 cursor-pointer ${
                  idx === lightboxIdx ? "border-[#d1b06c]" : "border-white/20 opacity-55 hover:opacity-100"
                }`}
              >
                <StudioImage src={url} alt={`Thumb ${idx + 1}`} fill sizes="56px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
