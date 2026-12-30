"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowLeft, ZoomIn, ZoomOut, RotateCcw, X, ChevronLeft, ChevronRight,
  Layers, CheckCircle2, Calendar, Share2
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioImage from "@/components/StudioImage";

export interface GalleryAlbum {
  id: string;
  title: string;
  coverImage: string;
  images: string[];
  photoCount: number;
}

interface SubCategory {
  name: string;
  key: string;
  images: string[];
  albums?: GalleryAlbum[];
}

interface CategoryGalleryViewProps {
  title: string;
  description: string;
  banner: string;
  features: string[];
  images?: string[];
  albums?: GalleryAlbum[];
  subCategories?: SubCategory[];
}

interface GalleryImageCardProps {
  idx: number;
  url: string;
  title: string;
  openLightbox: (index: number) => void;
}

function GalleryImageCard({ idx, url, title, openLightbox }: GalleryImageCardProps) {
  return (
    <button
      type="button"
      className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-neutral-900 border border-[var(--card-border)] shadow-sm group cursor-pointer active:scale-[0.98] transition-all duration-200 hover:border-[var(--accent)]/60 hover:shadow-xl select-none text-left"
      onClick={() => openLightbox(idx)}
      onMouseEnter={() => prewarmLightboxUrl(url, 1280)}
      onTouchStart={() => prewarmLightboxUrl(url, 1280)}
    >
      <StudioImage
        src={url}
        alt={`${title} Frame ${idx + 1}`}
        fill
        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        loading={idx < 6 ? "eager" : "lazy"}
        className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-between p-3">
        <span className="text-[10px] font-mono text-white/90 uppercase tracking-wider">
          #{String(idx + 1).padStart(2, "0")}
        </span>
        <span className="px-2.5 py-1 rounded-full bg-[var(--accent)] text-black text-[9px] font-extrabold uppercase tracking-wider">
          Zoom
        </span>
      </div>
    </button>
  );
}

function ShootAlbumCard({
  album,
  albumIdx,
  openAlbumLightbox,
}: {
  album: GalleryAlbum;
  albumIdx: number;
  openAlbumLightbox: (album: GalleryAlbum, initialIdx: number) => void;
}) {
  const cover = album.coverImage || (album.images && album.images[0]) || "";
  const photoCount = album.photoCount || (album.images ? album.images.length : 1);

  return (
    <button
      type="button"
      className="relative flex flex-col w-full rounded-2xl overflow-hidden bg-[var(--card-bg)] border border-[var(--card-border)] shadow-md group cursor-pointer active:scale-[0.98] transition-all duration-300 hover:shadow-xl hover:border-[var(--accent)] select-none text-left"
      onClick={() => openAlbumLightbox(album, 0)}
      onMouseEnter={() => {
        prewarmLightboxUrl(album.images?.[0] || album.coverImage, 1280);
        if (album.images?.[1]) prewarmLightboxUrl(album.images[1], 1280);
      }}
      onTouchStart={() => {
        prewarmLightboxUrl(album.images?.[0] || album.coverImage, 1280);
      }}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900">
        <StudioImage
          src={cover}
          alt={album.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          loading={albumIdx < 4 ? "eager" : "lazy"}
          className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute top-2 right-2 px-2.5 py-1 bg-black/75 backdrop-blur-md rounded-full text-[9px] sm:text-[10px] font-bold font-mono text-white border border-white/20 flex items-center gap-1 z-20">
          <Layers size={10} className="text-[var(--accent)]" /> {photoCount} Photos
        </div>

        <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center z-20">
          <span className="px-3.5 py-1.5 bg-[var(--accent)] text-black font-extrabold text-[10px] sm:text-[11px] uppercase tracking-wider rounded-full shadow-lg transform translate-y-2 group-hover:translate-y-0 transition-transform">
            Open Shoot Album
          </span>
        </div>
      </div>

      <div className="p-3 flex flex-col justify-center min-h-[54px] bg-[var(--card-bg)] border-t border-[var(--card-border)] w-full">
        <h3 className="text-xs md:text-sm font-extrabold text-[var(--foreground)] truncate font-display group-hover:text-[var(--accent)] transition-colors">
          {album.title}
        </h3>
        <span className="text-[10px] font-mono font-medium text-neutral-500 truncate mt-0.5">
          SK Studio Pune · Curated Album
        </span>
      </div>
    </button>
  );
}

function toFastLightboxSrc(url?: string, width = 1280): string {
  if (!url) return "";
  if (url.startsWith("/images/") || url.startsWith("/img/")) {
    return `/api/img?src=${encodeURIComponent(url)}&w=${width}&q=82`;
  }
  if (url.startsWith("/api/admin/gallery/file")) {
    return url.includes("w=") ? url : `${url}${url.includes("?") ? "&" : "?"}w=${width}`;
  }
  return url;
}

function prewarmLightboxUrl(url?: string, width = 1280) {
  if (typeof window === "undefined" || !url) return;
  const fast = toFastLightboxSrc(url, width);
  if (!fast) return;
  const img = new window.Image();
  img.decoding = "async";
  img.src = fast;
}

export default function CategoryGalleryView({
  title,
  description,
  features,
  images = [],
  albums = [],
  subCategories,
}: CategoryGalleryViewProps) {
  const [activeSub, setActiveSub] = useState<string>(
    subCategories && subCategories.length > 0 ? subCategories[0].key : ""
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeAlbumImages, setActiveAlbumImages] = useState<string[]>([]);
  const [activeAlbumTitle, setActiveAlbumTitle] = useState<string>("");
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [copiedShare, setCopiedShare] = useState(false);

  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (lightboxIndex !== null) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxIndex]);

  const lightboxIndexRef = useRef<number | null>(null);
  const activeAlbumImagesRef = useRef<string[]>([]);
  lightboxIndexRef.current = lightboxIndex;
  activeAlbumImagesRef.current = activeAlbumImages;

  const currentSub =
    subCategories && subCategories.length > 0
      ? subCategories.find((s) => s.key === activeSub)
      : null;

  const displayImages = currentSub ? currentSub.images || [] : images;
  const displayAlbums = currentSub ? currentSub.albums || [] : albums;

  const openLightbox = (index: number) => {
    const uniqueImgs = Array.from(new Set((displayImages || []).filter(Boolean)));
    const finalImgs = uniqueImgs.length > 0 ? uniqueImgs : displayImages;
    setActiveAlbumImages(finalImgs);
    setActiveAlbumTitle(title);
    setZoomScale(1);
    setLightboxIndex(index % Math.max(1, finalImgs.length));
  };

  const openAlbumLightbox = (album: GalleryAlbum, initialIdx: number) => {
    const raw = album.images && album.images.length > 0 ? album.images : [album.coverImage];
    const unique = Array.from(new Set(raw.filter(Boolean)));
    const validImages = unique.length > 0 ? unique : [album.coverImage];
    setActiveAlbumImages(validImages);
    setActiveAlbumTitle(album.title || title);
    setZoomScale(1);
    setLightboxIndex(initialIdx % validImages.length);
  };

  const closeLightbox = () => {
    setLightboxIndex(null);
    setZoomScale(1);
  };

  const goNext = () => {
    const idx = lightboxIndexRef.current;
    const imgs = activeAlbumImagesRef.current;
    if (idx === null || imgs.length === 0) return;
    setZoomScale(1);
    setLightboxIndex((idx + 1) % imgs.length);
  };

  const goPrev = () => {
    const idx = lightboxIndexRef.current;
    const imgs = activeAlbumImagesRef.current;
    if (idx === null || imgs.length === 0) return;
    setZoomScale(1);
    setLightboxIndex((idx - 1 + imgs.length) % imgs.length);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndexRef.current === null) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "+" || e.key === "=") setZoomScale((z) => Math.min(2.5, z + 0.25));
      if (e.key === "-") setZoomScale((z) => Math.max(1, z - 0.25));
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Preload adjacent optimized WebP lightbox images for zero-wait slide transitions
  useEffect(() => {
    if (lightboxIndex === null || activeAlbumImages.length <= 1) return;
    const len = activeAlbumImages.length;
    const nextUrl = activeAlbumImages[(lightboxIndex + 1) % len];
    const next2Url = activeAlbumImages[(lightboxIndex + 2) % len];
    const prevUrl = activeAlbumImages[(lightboxIndex - 1 + len) % len];
    [nextUrl, prevUrl, next2Url].forEach((url) => {
      prewarmLightboxUrl(url, 1280);
    });
  }, [lightboxIndex, activeAlbumImages]);

  const handleShare = async () => {
    try {
      const shareUrl = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: `${title} | SK Studio Pune`, url: shareUrl });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2000);
      }
    } catch {}
  };

  const rawLbSrc =
    lightboxIndex !== null && activeAlbumImages.length > 0
      ? activeAlbumImages[lightboxIndex % activeAlbumImages.length]
      : undefined;
  const lbSrc = toFastLightboxSrc(rawLbSrc, 1280);

  const totalAssetsCount =
    displayAlbums.length > 0
      ? displayAlbums.reduce((acc, a) => acc + (a.photoCount || a.images?.length || 1), 0)
      : displayImages.length;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--accent)] selection:text-black font-sans">
      <Navbar />

      <main className="pt-20 md:pt-24 pb-16 px-4 md:px-12 max-w-7xl mx-auto flex flex-col gap-5 md:gap-8">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/#portfolio"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-600 hover:text-[var(--accent)] transition-colors select-none"
          >
            <ArrowLeft size={14} /> Back To Portfolio
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-semibold hover:border-[var(--accent)] transition-colors cursor-pointer"
            >
              <Share2 size={13} className="text-[var(--accent)]" />
              <span>{copiedShare ? "Link Copied!" : "Share Gallery"}</span>
            </button>
            <Link
              href="/#contact"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--accent)] text-black text-xs font-extrabold uppercase tracking-wider hover:opacity-95 transition-all shadow-sm"
            >
              <Calendar size={13} /> Book This Style
            </Link>
          </div>
        </div>

        {/* Category Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[var(--card-border)]">
          <div className="flex flex-col gap-2.5 max-w-2xl">
            <span className="text-[10px] md:text-xs font-semibold tracking-[0.25em] text-[var(--accent)] uppercase font-mono flex items-center gap-1.5">
              <Layers size={13} /> Interactive Shoot Albums · {totalAssetsCount} Shots
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight font-display text-[var(--foreground)] leading-tight">
              {title}
            </h1>
            <p className="text-neutral-600 text-xs sm:text-sm md:text-base leading-relaxed font-normal">
              {description}
            </p>
          </div>

          {features && features.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] max-w-md w-full">
              {features.slice(0, 4).map((feat) => (
                <div key={feat} className="flex items-start gap-2 text-[11px] text-neutral-700 font-medium">
                  <CheckCircle2 size={13} className="text-[var(--accent)] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sub-Navigation */}
        {subCategories && subCategories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border border-[var(--card-border)] rounded-2xl p-1 bg-[var(--card-bg)] w-fit">
            {subCategories.map((sub) => (
              <button
                key={sub.key}
                type="button"
                onClick={() => {
                  setActiveSub(sub.key);
                  setLightboxIndex(null);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
                  activeSub === sub.key
                    ? "bg-[var(--accent)] text-black font-extrabold shadow-md"
                    : "text-neutral-600 hover:text-[var(--foreground)]"
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        )}

        {/* GALLERY GRID */}
        {displayAlbums && displayAlbums.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 w-full">
            {displayAlbums.map((album, idx) => (
              <ShootAlbumCard
                key={album.id}
                album={album}
                albumIdx={idx}
                openAlbumLightbox={openAlbumLightbox}
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 w-full">
            {displayImages.map((url, idx) => (
              <GalleryImageCard
                key={`${url}-${idx}`}
                idx={idx}
                url={url}
                title={title}
                openLightbox={openLightbox}
              />
            ))}
          </div>
        )}

        {displayAlbums.length === 0 && displayImages.length === 0 && (
          <div className="text-center py-24 flex flex-col items-center gap-4 border border-dashed border-[var(--card-border)] rounded-3xl bg-[var(--card-bg)]">
            <p className="text-sm font-mono text-neutral-500">No images or albums loaded in this category yet.</p>
          </div>
        )}
      </main>

      {/* ─── FULL-SCREEN PRO LIGHTBOX WITH THUMBNAIL STRIP & ZOOM ─── */}
      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[999999] bg-black/95 backdrop-blur-md flex flex-col justify-between select-none pt-safe pb-safe"
          onClick={closeLightbox}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null || zoomScale > 1.05) return;
            const diff = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
            if (Math.abs(diff) > 40) {
              if (diff > 0) goPrev();
              else goNext();
            }
            touchStartX.current = null;
          }}
        >
          {/* Top Toolbar */}
          <div
            className="flex items-center justify-between px-4 py-3 sm:px-6 z-20"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="px-3 py-1 bg-white/10 border border-white/15 rounded-full text-xs font-mono font-bold text-white">
                {lightboxIndex + 1} / {activeAlbumImages.length}
              </span>
              <span className="hidden sm:inline text-xs font-display font-bold text-white/80 truncate">
                {activeAlbumTitle}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomScale((z) => Math.min(2.5, z + 0.35))}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer"
                aria-label="Zoom in"
              >
                <ZoomIn size={16} />
              </button>
              <button
                type="button"
                onClick={() => setZoomScale((z) => Math.max(1, z - 0.35))}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer"
                aria-label="Zoom out"
              >
                <ZoomOut size={16} />
              </button>
              {zoomScale > 1 && (
                <button
                  type="button"
                  onClick={() => setZoomScale(1)}
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 transition-colors cursor-pointer"
                  aria-label="Reset zoom"
                >
                  <RotateCcw size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={closeLightbox}
                className="w-9 h-9 rounded-full bg-white/10 border border-white/20 text-white hover:bg-[var(--accent)] hover:text-black transition-all flex items-center justify-center cursor-pointer"
                aria-label="Close Lightbox"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Center Image Stage */}
          <div
            className="relative flex-1 flex items-center justify-center px-3 sm:px-12 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {activeAlbumImages.length > 1 && (
              <button
                type="button"
                onClick={goPrev}
                className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/75 border border-[#d1b06c]/60 text-[#d1b06c] flex items-center justify-center shadow-2xl hover:bg-[#d1b06c] hover:text-black active:scale-90 transition-all z-30 cursor-pointer"
                aria-label="Previous Image"
              >
                <ChevronLeft size={22} />
              </button>
            )}

            <div className="max-w-full max-h-full flex items-center justify-center overflow-auto">
              <img
                src={lbSrc}
                alt={activeAlbumTitle || title}
                className="max-w-[90vw] max-h-[70vh] sm:max-h-[74vh] w-auto h-auto object-contain rounded-xl shadow-2xl transition-transform duration-200"
                style={{ transform: `scale(${zoomScale})`, imageOrientation: "from-image" }}
                draggable={false}
                onClick={() => {
                  if (zoomScale === 1) closeLightbox();
                  else setZoomScale(1);
                }}
              />
            </div>

            {activeAlbumImages.length > 1 && (
              <button
                type="button"
                onClick={goNext}
                className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/75 border border-[#d1b06c]/60 text-[#d1b06c] flex items-center justify-center shadow-2xl hover:bg-[#d1b06c] hover:text-black active:scale-90 transition-all z-30 cursor-pointer"
                aria-label="Next Image"
              >
                <ChevronRight size={22} />
              </button>
            )}
          </div>

          {/* Bottom Thumbnail Filmstrip */}
          {activeAlbumImages.length > 1 && (
            <div
              className="px-4 py-3 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar z-20"
              onClick={(e) => e.stopPropagation()}
            >
              {activeAlbumImages.slice(0, 30).map((thumbUrl, idx) => (
                <button
                  key={`${thumbUrl}-${idx}`}
                  type="button"
                  onClick={() => {
                    setZoomScale(1);
                    setLightboxIndex(idx);
                  }}
                  className={`relative w-12 h-12 sm:w-14 sm:h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    idx === lightboxIndex
                      ? "border-[#d1b06c] scale-105 shadow-[0_0_12px_rgba(209,176,108,0.7)]"
                      : "border-white/15 opacity-55 hover:opacity-100"
                  }`}
                >
                  <StudioImage
                    src={thumbUrl}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    sizes="60px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <Footer />
    </div>
  );
}
