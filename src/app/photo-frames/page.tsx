"use client";

import React, { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StudioImage from "@/components/StudioImage";
import {
  Search, SlidersHorizontal, Grid, Eye, X, ZoomIn, ZoomOut, Check,
  Sparkles, Send, ShoppingBag, ChevronLeft, ChevronRight, Upload, Image as ImageIcon, MessageCircle
} from "lucide-react";

const WALL_THEMES = [
  { id: "cream", label: "Warm Living", bg: "bg-gradient-to-b from-[#f5efe6] to-[#e7dccb]", text: "text-neutral-800" },
  { id: "white", label: "Gallery White", bg: "bg-gradient-to-b from-[#ffffff] to-[#ededed]", text: "text-neutral-800" },
  { id: "charcoal", label: "Studio Dark", bg: "bg-gradient-to-b from-[#1a1a1f] to-[#0c0c0f]", text: "text-white" },
  { id: "sage", label: "Pastel Nursery", bg: "bg-gradient-to-b from-[#e4ede6] to-[#d0dfd4]", text: "text-neutral-800" },
];

function getFrameBorderStyle(colorName: string = "") {
  const lower = colorName.toLowerCase();
  if (lower.includes("gold") && !lower.includes("rose")) return "linear-gradient(135deg, #d4af37, #9c7521, #f3dc87, #8a641b)";
  if (lower.includes("rose")) return "linear-gradient(135deg, #e0a39a, #b76e79, #f2ccc5, #9a545d)";
  if (lower.includes("silver") || lower.includes("platinum")) return "linear-gradient(135deg, #d9dce0, #9da3ac, #f2f4f7, #7d838d)";
  if (lower.includes("walnut")) return "linear-gradient(135deg, #4b3123, #2b1a10, #634130, #23140b)";
  if (lower.includes("oak")) return "linear-gradient(135deg, #b88856, #8b5e34, #d2a472, #704924)";
  if (lower.includes("white")) return "linear-gradient(135deg, #f9f9f9, #e5e5e5, #ffffff, #dcdcdc)";
  return "linear-gradient(135deg, #27272a, #09090b, #3f3f46, #000000)";
}

export default function PhotoFramesPage() {
  const [frames, setFrames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Filter States
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [material, setMaterial] = useState("all");
  const [color, setColor] = useState("all");
  const [size, setSize] = useState("all");
  const [sort, setSort] = useState("newest");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPopular, setIsPopular] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Detail Modal & Live Wall Preview States
  const [selectedFrame, setSelectedFrame] = useState<any | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [modalView, setModalView] = useState<"photo" | "wall">("photo");
  const [wallTheme, setWallTheme] = useState(WALL_THEMES[0]);
  const [customPhotoUrl, setCustomPhotoUrl] = useState<string>("");
  const [showEnquiry, setShowEnquiry] = useState(false);

  // Enquiry fields
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [details, setDetails] = useState("");
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);

  const categories = [
    "all", "Wedding Frames", "Pre-Wedding Frames", "Baby Frames", "Family Frames",
    "Couple Frames", "Birthday Frames", "Anniversary Frames", "Premium Luxury Frames",
    "Wooden Frames", "Acrylic Frames", "Metal Frames", "Canvas Frames",
    "Glass Frames", "Classic Frames", "Modern Frames", "Vintage Frames",
    "Collage Frames", "Custom Frames", "Wall Frames", "Table Frames"
  ];

  const materials = ["all", "Wooden", "Acrylic", "Metal", "Canvas", "Glass", "Composite"];
  const colors = ["all", "Gold", "Silver", "Black", "Oak Wood", "Dark Walnut", "Rose Gold", "White", "Platinum"];
  const sizes = ["all", "8\"x10\"", "12\"x18\"", "16\"x24\"", "20\"x30\"", "24\"x36\""];

  useEffect(() => {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams(window.location.search).get("search");
      if (q) setSearch(q);
    }
  }, []);

  useEffect(() => {
    fetchFrames();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, category, material, color, size, sort, isFeatured, isPopular, isBestSeller, isNew]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchFrames();
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  useEffect(() => {
    return () => {
      if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
    };
  }, [customPhotoUrl]);

  const fetchFrames = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: page.toString(),
        limit: "12",
        search,
        category,
        material,
        color,
        size,
        sort,
        isFeatured: isFeatured ? "true" : "false",
        isPopular: isPopular ? "true" : "false",
        isBestSeller: isBestSeller ? "true" : "false",
        isNew: isNew ? "true" : "false",
      });

      const res = await fetch(`/api/admin/frames?${query.toString()}`);
      const data = await res.json();
      if (data.success) {
        setFrames(data.frames || []);
        setTotalPages(data.totalPages || 1);
        setTotalCount(data.totalCount || 0);
      }
    } catch (err) {
      console.error("Failed to load frames catalog:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customPhotoUrl) URL.revokeObjectURL(customPhotoUrl);
    setCustomPhotoUrl(URL.createObjectURL(file));
    setModalView("wall");
  };

  const openFrameModal = (frame: any) => {
    setSelectedFrame(frame);
    setZoomScale(1);
    setModalView("photo");
    setShowEnquiry(false);
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFrame || !customerName || !customerEmail || !customerPhone) return;
    setSubmittingEnquiry(true);

    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          frameId: selectedFrame.id,
          frameCode: selectedFrame.code,
          frameName: selectedFrame.name,
          customerName,
          customerEmail,
          customerPhone,
          details,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setEnquirySuccess(true);
        setCustomerName("");
        setCustomerEmail("");
        setCustomerPhone("");
        setDetails("");
        setTimeout(() => {
          setEnquirySuccess(false);
          setShowEnquiry(false);
        }, 3000);
      } else {
        alert("Submission failed: " + data.message);
      }
    } catch (err) {
      console.error("Enquiry submission error:", err);
      alert("A network error occurred. Please try again.");
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col justify-between transition-colors duration-500">
      <Navbar />

      {/* Hero Banner Header */}
      <div className="relative pt-24 md:pt-28 pb-8 md:pb-12 px-4 md:px-6 text-center overflow-hidden border-b border-[var(--card-border)] bg-[var(--card-bg)]">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#d1b06c]/10 blur-[120px] pointer-events-none" />
        <div className="max-w-3xl mx-auto flex flex-col gap-2.5 md:gap-4 relative z-10">
          <span className="text-[10px] font-mono tracking-[0.3em] text-[var(--accent)] uppercase font-bold flex items-center justify-center gap-1.5">
            <Sparkles size={12} /> Museum Quality Presentations · Live Wall Preview
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-wide font-display text-[var(--foreground)]">
            Signature Photo Frames
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 font-sans max-w-xl mx-auto leading-relaxed">
            Browse 210+ handcrafted wooden, acrylic, metal, and canvas frame designs. Tap any frame to preview it on a room wall with your own photo!
          </p>
        </div>
      </div>

      {/* Main Catalog Workspace */}
      <div className="max-w-7xl w-full mx-auto px-4 md:px-6 py-6 md:py-12 flex-grow flex flex-col lg:flex-row gap-6 md:gap-8">
        {/* COMPACT COLLAPSIBLE FILTER BAR ON MOBILE */}
        <div className="flex lg:hidden flex-col w-full">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--foreground)] text-xs font-bold font-mono uppercase tracking-wider shadow-sm active:scale-[0.99] transition-all"
          >
            <span className="flex items-center gap-2 text-[var(--accent)]">
              <SlidersHorizontal size={14} /> Filter Designs & Search
              {(category !== "all" || material !== "all" || color !== "all" || size !== "all" || search) && (
                <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              )}
            </span>
            <span className="text-[10px] text-neutral-500 font-mono">
              {mobileFiltersOpen ? "Hide ▲" : "Show ▼"}
            </span>
          </button>

          {mobileFiltersOpen && (
            <div className="mt-2.5 p-4 rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] flex flex-col gap-3.5 shadow-xl animate-fade-in">
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-neutral-500 uppercase">Search Catalog</label>
                <div className="flex items-center gap-2 px-3 py-2 bg-[var(--background)] rounded-xl border border-[var(--card-border)]">
                  <Search size={14} className="text-neutral-500" />
                  <input
                    type="text"
                    placeholder="Code, name, style..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="bg-transparent border-none text-sm focus:outline-none w-full text-[var(--foreground)]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-neutral-500 uppercase">Category</label>
                  <select
                    value={category}
                    onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                    className="px-2.5 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>{c === "all" ? "All Categories" : c}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-neutral-500 uppercase">Material</label>
                  <select
                    value={material}
                    onChange={(e) => { setMaterial(e.target.value); setPage(1); }}
                    className="px-2.5 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none"
                  >
                    {materials.map((m) => (
                      <option key={m} value={m}>{m === "all" ? "All Materials" : m}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-neutral-500 uppercase">Color</label>
                  <select
                    value={color}
                    onChange={(e) => { setColor(e.target.value); setPage(1); }}
                    className="px-2.5 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none"
                  >
                    {colors.map((c) => (
                      <option key={c} value={c}>{c === "all" ? "All Colors" : c}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-neutral-500 uppercase">Size</label>
                  <select
                    value={size}
                    onChange={(e) => { setSize(e.target.value); setPage(1); }}
                    className="px-2.5 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none"
                  >
                    {sizes.map((s) => (
                      <option key={s} value={s}>{s === "all" ? "All Sizes" : s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-[var(--card-border)]">
                <button
                  type="button"
                  onClick={() => {
                    setSearch(""); setCategory("all"); setMaterial("all");
                    setColor("all"); setSize("all"); setSort("newest");
                    setIsFeatured(false); setIsPopular(false); setIsBestSeller(false); setIsNew(false);
                  }}
                  className="text-xs text-[var(--accent)] hover:underline font-mono font-bold"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--accent)] text-black text-xs font-extrabold uppercase font-mono shadow"
                >
                  Apply & Close
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FULL DESKTOP FILTERS SIDEBAR */}
        <aside className="hidden lg:flex w-72 shrink-0 flex-col gap-6">
          <div className="p-6 rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] flex flex-col gap-5 sticky top-20">
            <div className="flex justify-between items-center border-b border-[var(--card-border)] pb-3">
              <span className="text-xs font-bold uppercase tracking-wider font-mono text-[var(--foreground)] flex items-center gap-1.5">
                <SlidersHorizontal size={13} /> Filter designs
              </span>
              <button
                type="button"
                onClick={() => {
                  setSearch(""); setCategory("all"); setMaterial("all");
                  setColor("all"); setSize("all"); setSort("newest");
                  setIsFeatured(false); setIsPopular(false); setIsBestSeller(false); setIsNew(false);
                }}
                className="text-[10px] text-[var(--accent)] hover:underline font-mono font-bold cursor-pointer"
              >
                Reset All
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Search Catalog</label>
              <div className="flex items-center gap-2 px-3 py-2 bg-[var(--background)] rounded-xl border border-[var(--card-border)]">
                <Search size={14} className="text-neutral-500" />
                <input
                  type="text"
                  placeholder="Code, name, style..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent border-none text-xs focus:outline-none w-full text-[var(--foreground)]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Occasion / Category</label>
              <select
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                className="px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none focus:border-[var(--accent)]"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c === "all" ? "All Categories" : c}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Frame Material</label>
              <select
                value={material}
                onChange={(e) => { setMaterial(e.target.value); setPage(1); }}
                className="px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none focus:border-[var(--accent)]"
              >
                {materials.map((m) => (
                  <option key={m} value={m}>{m === "all" ? "All Materials" : m}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Frame Color</label>
              <select
                value={color}
                onChange={(e) => { setColor(e.target.value); setPage(1); }}
                className="px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none focus:border-[var(--accent)]"
              >
                {colors.map((c) => (
                  <option key={c} value={c}>{c === "all" ? "All Colors" : c}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Standard Size</label>
              <select
                value={size}
                onChange={(e) => { setSize(e.target.value); setPage(1); }}
                className="px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none focus:border-[var(--accent)]"
              >
                {sizes.map((s) => (
                  <option key={s} value={s}>{s === "all" ? "All Sizes" : s}</option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5 border-t border-[var(--card-border)] pt-4">
              <label className="text-[10px] font-mono text-neutral-500 uppercase tracking-widest">Sort Results</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-2 rounded-xl border border-[var(--card-border)] bg-[var(--background)] text-[var(--foreground)] text-xs focus:outline-none focus:border-[var(--accent)]"
              >
                <option value="newest">New Arrivals</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>

            <div className="border-t border-[var(--card-border)] pt-4 flex flex-col gap-2 text-xs">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded border-[var(--card-border)] text-[var(--accent)] focus:ring-0"
                />
                <span>Featured Frames</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isPopular}
                  onChange={(e) => setIsPopular(e.target.checked)}
                  className="rounded border-[var(--card-border)] text-[var(--accent)] focus:ring-0"
                />
                <span>Popular Choices</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                  className="rounded border-[var(--card-border)] text-[var(--accent)] focus:ring-0"
                />
                <span>Best Sellers</span>
              </label>
            </div>
          </div>
        </aside>

        {/* Right side Grid View */}
        <section className="flex-grow flex flex-col justify-between gap-8">
          <div className="flex justify-between items-center text-xs text-neutral-600 font-mono">
            <span>Showing {frames.length} of {totalCount} handcrafted frame designs</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] overflow-hidden animate-pulse">
                  <div className="aspect-[4/5] bg-neutral-200/70" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 bg-neutral-200/80 rounded w-1/3" />
                    <div className="h-4 bg-neutral-200/80 rounded w-3/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : frames.length === 0 ? (
            <div className="flex-grow py-32 text-center flex flex-col items-center gap-3">
              <div className="w-12 h-12 rounded-full border border-[var(--card-border)] flex items-center justify-center text-neutral-500">
                <Grid size={18} />
              </div>
              <p className="text-sm font-mono text-neutral-600">No frames match your selected filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
              {frames.map((frame, idx) => (
                <div
                  key={frame.id}
                  className="group relative rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--accent)]/60 overflow-hidden flex flex-col justify-between transition-all duration-300 shadow-sm hover:shadow-xl"
                >
                  <div
                    className="relative aspect-[4/5] bg-neutral-900 overflow-hidden flex items-center justify-center cursor-pointer"
                    onClick={() => openFrameModal(frame)}
                  >
                    <StudioImage
                      src={frame.images?.[0] || "/images/frames-preview.jpg"}
                      fallbackSrc="/images/frames-preview.jpg"
                      alt={frame.name}
                      fill
                      loading={idx < 4 ? "eager" : "lazy"}
                      sizes="(max-width: 768px) 50vw, 28vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />

                    <div className="absolute top-2 left-2 md:top-3 md:left-3 flex flex-col gap-1 z-10">
                      {frame.isFeatured && (
                        <span className="bg-[#d1b06c] text-black text-[8px] font-mono font-extrabold uppercase px-2 py-0.5 rounded shadow">
                          Featured
                        </span>
                      )}
                      {frame.isBestSeller && (
                        <span className="bg-emerald-600 text-white text-[8px] font-mono font-extrabold uppercase px-2 py-0.5 rounded shadow">
                          Best Seller
                        </span>
                      )}
                      {frame.isNew && (
                        <span className="bg-sky-600 text-white text-[8px] font-mono font-extrabold uppercase px-2 py-0.5 rounded shadow">
                          New
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-0 bg-black/50 opacity-0 md:group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 z-10">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openFrameModal(frame);
                        }}
                        className="px-4 py-2 rounded-full bg-[var(--accent)] text-black font-bold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
                      >
                        <Eye size={14} /> Preview on Wall
                      </button>
                    </div>
                  </div>

                  <div className="p-3 md:p-5 border-t border-[var(--card-border)] flex flex-col gap-1">
                    <div className="flex justify-between items-start gap-1">
                      <span className="text-[9px] md:text-[10px] font-mono text-neutral-500 truncate">{frame.code}</span>
                      <span className="text-[9px] md:text-[10px] font-mono text-[var(--accent)] uppercase font-bold shrink-0">
                        {frame.material}
                      </span>
                    </div>
                    <h3 className="text-xs md:text-sm font-bold font-display truncate max-w-full text-[var(--foreground)] leading-tight">
                      {frame.name}
                    </h3>
                    <div className="flex justify-between items-center mt-1.5 pt-1.5 border-t border-[var(--card-border)]/50">
                      <span className="text-[10px] md:text-xs text-neutral-500 font-mono">{frame.size}</span>
                      <span className="text-xs md:text-sm font-extrabold text-[var(--foreground)] font-mono">
                        ₹{(frame.price || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-6 border-t border-[var(--card-border)] pt-6">
              <button
                type="button"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
                className="p-2.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)] text-[var(--foreground)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-xs font-mono text-neutral-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={page === totalPages}
                className="p-2.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-[var(--accent)] text-[var(--foreground)] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Frame Detail + Interactive Live Wall Preview Modal */}
      {selectedFrame && (
        <div
          className="fixed inset-0 z-[100] bg-black/85 flex items-center justify-center p-3 sm:p-6 backdrop-blur-sm overflow-y-auto"
          onClick={() => {
            setSelectedFrame(null);
            setShowEnquiry(false);
          }}
        >
          <div
            className="w-full max-w-5xl rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)] p-5 sm:p-8 md:p-10 relative flex flex-col lg:flex-row gap-8 shadow-2xl overflow-y-auto max-h-[92vh] text-[var(--foreground)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedFrame(null);
                setShowEnquiry(false);
              }}
              aria-label="Close frame preview"
              className="absolute top-4 right-4 p-2 rounded-full bg-[var(--background)] border border-[var(--card-border)] text-neutral-500 hover:text-[var(--accent)] transition-colors cursor-pointer z-20"
            >
              <X size={18} />
            </button>

            {/* Left Visual Preview Stage (Product Photo OR Interactive Room Wall Mockup) */}
            <div className="w-full lg:w-1/2 flex flex-col gap-3">
              {/* Toggle Tabs */}
              <div className="flex items-center gap-2 p-1 rounded-2xl bg-[var(--background)] border border-[var(--card-border)] w-fit">
                <button
                  type="button"
                  onClick={() => setModalView("photo")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    modalView === "photo" ? "bg-[var(--accent)] text-black shadow" : "text-neutral-600"
                  }`}
                >
                  <ImageIcon size={13} /> Frame Photo
                </button>
                <button
                  type="button"
                  onClick={() => setModalView("wall")}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    modalView === "wall" ? "bg-[var(--accent)] text-black shadow" : "text-neutral-600"
                  }`}
                >
                  <Sparkles size={13} /> Live Wall Preview
                </button>
              </div>

              {modalView === "photo" ? (
                <div className="relative aspect-[4/5] bg-black rounded-2xl overflow-hidden flex items-center justify-center border border-[var(--card-border)]">
                  <img
                    src={selectedFrame.images?.[0] || "/images/frames-preview.jpg"}
                    alt={selectedFrame.name}
                    className="max-w-full max-h-full object-contain transition-transform duration-200"
                    style={{ transform: `scale(${zoomScale})` }}
                  />
                  <div className="absolute bottom-3 right-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setZoomScale((prev) => Math.min(prev + 0.25, 3.0))}
                      className="p-2 rounded-full bg-black/70 text-white border border-white/15 hover:bg-black cursor-pointer"
                    >
                      <ZoomIn size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoomScale((prev) => Math.max(prev - 0.25, 1.0))}
                      className="p-2 rounded-full bg-black/70 text-white border border-white/15 hover:bg-black cursor-pointer"
                    >
                      <ZoomOut size={14} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {/* Simulated Room Wall with Hanging Framed Art */}
                  <div className={`relative aspect-[4/5] rounded-2xl overflow-hidden border border-[var(--card-border)] flex flex-col items-center justify-center p-8 ${wallTheme.bg}`}>
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/60 text-white text-[9px] font-mono uppercase tracking-wider">
                      {selectedFrame.color} · {selectedFrame.size}
                    </div>

                    {/* Hanging Frame Shadow & Moulding */}
                    <div
                      className="p-3.5 sm:p-4 rounded-sm shadow-[0_24px_50px_rgba(0,0,0,0.45)] transition-all duration-300 max-w-[78%] w-full"
                      style={{ background: getFrameBorderStyle(selectedFrame.color) }}
                    >
                      {/* Inner White Matboard */}
                      <div className="bg-[#fdfcf9] p-3 sm:p-4 shadow-inner">
                        <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-900">
                          <img
                            src={customPhotoUrl || selectedFrame.images?.[0] || "/images/frames-preview.jpg"}
                            alt="Framed Wall Preview"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Subtle wall shelf accent at bottom */}
                    <div className="absolute bottom-6 left-10 right-10 h-2 rounded-full bg-black/15 blur-[2px]" />
                  </div>

                  {/* Wall Color Selector + Try Own Photo */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {WALL_THEMES.map((wt) => (
                        <button
                          key={wt.id}
                          type="button"
                          onClick={() => setWallTheme(wt)}
                          className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                            wallTheme.id === wt.id
                              ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--foreground)]"
                              : "border-[var(--card-border)] text-neutral-500"
                          }`}
                        >
                          {wt.label}
                        </button>
                      ))}
                    </div>

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] text-black text-[10px] font-extrabold uppercase tracking-wider cursor-pointer hover:opacity-90">
                      <Upload size={12} /> Try Your Photo
                      <input type="file" accept="image/*" onChange={handleCustomPhotoUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Right side specifications & enquiry form */}
            <div className="w-full lg:w-1/2 flex flex-col justify-between gap-6">
              {!showEnquiry ? (
                <div className="flex flex-col gap-4 text-xs font-mono">
                  <div>
                    <span className="text-[var(--accent)] font-bold text-[10px] tracking-wider uppercase">
                      {selectedFrame.category}
                    </span>
                    <h2 className="text-2xl font-bold font-display tracking-wide mt-1 text-[var(--foreground)]">
                      {selectedFrame.name}
                    </h2>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Frame Code: {selectedFrame.code}</p>
                  </div>

                  <p className="text-neutral-600 font-sans text-xs sm:text-sm leading-relaxed">
                    {selectedFrame.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3.5 border-y border-[var(--card-border)] py-4">
                    <div><span className="text-neutral-500 text-[10px]">STYLE:</span><p className="text-[var(--foreground)] font-bold">{selectedFrame.style}</p></div>
                    <div><span className="text-neutral-500 text-[10px]">MATERIAL:</span><p className="text-[var(--foreground)] font-bold">{selectedFrame.material}</p></div>
                    <div><span className="text-neutral-500 text-[10px]">COLOR:</span><p className="text-[var(--foreground)] font-bold">{selectedFrame.color}</p></div>
                    <div><span className="text-neutral-500 text-[10px]">FINISH:</span><p className="text-[var(--foreground)] font-bold">{selectedFrame.finish}</p></div>
                    <div><span className="text-neutral-500 text-[10px]">SIZE:</span><p className="text-[var(--foreground)] font-bold">{selectedFrame.size}</p></div>
                    <div><span className="text-neutral-500 text-[10px]">THICKNESS:</span><p className="text-[var(--foreground)] font-bold">{selectedFrame.thickness}</p></div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="text-neutral-500 text-[10px]">RECOMMENDED PRINT SIZES:</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedFrame.recommendedSizes?.map((sz: string) => (
                        <span
                          key={sz}
                          className="px-2.5 py-1 bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] rounded-lg text-[10px] font-bold"
                        >
                          {sz}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2 pt-3 border-t border-[var(--card-border)]">
                    <div className="flex flex-col">
                      <span className="text-neutral-500 text-[10px]">ESTIMATED PRICE:</span>
                      <span className="text-2xl font-black text-[var(--accent)] font-display">
                        ₹{(selectedFrame.price || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={`https://wa.me/919307112119?text=${encodeURIComponent(
                          `Hi SK Studio Pune, I'm interested in Frame ${selectedFrame.code} (${selectedFrame.name} - ${selectedFrame.size} - ₹${selectedFrame.price}).`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase rounded-xl flex items-center gap-1.5 text-[11px] transition-colors"
                      >
                        <MessageCircle size={14} /> WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => setShowEnquiry(true)}
                        className="px-5 py-3 bg-[var(--accent)] hover:opacity-95 text-black font-extrabold uppercase rounded-xl flex items-center gap-1.5 text-[11px] transition-all cursor-pointer"
                      >
                        <ShoppingBag size={14} /> Request Frame
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="flex flex-col gap-4 font-mono text-xs">
                  <div className="border-b border-[var(--card-border)] pb-3 flex justify-between items-center">
                    <span className="text-[var(--foreground)] font-bold">
                      Request Enquiry: <span className="text-[var(--accent)]">{selectedFrame.code}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowEnquiry(false)}
                      className="text-xs text-neutral-500 hover:underline cursor-pointer"
                    >
                      Back
                    </button>
                  </div>

                  {enquirySuccess ? (
                    <div className="py-12 flex flex-col items-center gap-3 text-center">
                      <div className="w-11 h-11 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center border border-emerald-500/30">
                        <Check size={20} />
                      </div>
                      <h4 className="font-bold text-base text-[var(--foreground)]">Enquiry Logged!</h4>
                      <p className="text-xs text-neutral-600 font-sans">
                        Your request was saved. Our Pune studio team will contact you shortly.
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-neutral-600">Your Full Name:</label>
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="e.g. Rahul Sharma"
                          className="px-3.5 py-2.5 bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] rounded-xl focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-neutral-600">Email Address:</label>
                          <input
                            type="email"
                            required
                            value={customerEmail}
                            onChange={(e) => setCustomerEmail(e.target.value)}
                            placeholder="name@example.com"
                            className="px-3.5 py-2.5 bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] rounded-xl focus:outline-none focus:border-[var(--accent)]"
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className="text-neutral-600">Phone Number:</label>
                          <input
                            type="tel"
                            required
                            value={customerPhone}
                            onChange={(e) => setCustomerPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="px-3.5 py-2.5 bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] rounded-xl focus:outline-none focus:border-[var(--accent)]"
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="text-neutral-600">Custom Size / Print Notes:</label>
                        <textarea
                          rows={3}
                          value={details}
                          onChange={(e) => setDetails(e.target.value)}
                          placeholder="Specify frame customization, delivery address, or photo print details..."
                          className="px-3.5 py-2.5 bg-[var(--background)] border border-[var(--card-border)] text-[var(--foreground)] rounded-xl focus:outline-none focus:border-[var(--accent)] resize-none font-sans"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submittingEnquiry}
                        className="w-full mt-1 py-3.5 bg-[var(--accent)] hover:opacity-95 text-black font-extrabold uppercase rounded-xl flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
                      >
                        <Send size={13} /> {submittingEnquiry ? "Submitting..." : "Submit Frame Enquiry"}
                      </button>
                    </>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
