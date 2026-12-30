"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";
import { ArrowLeft, Star, Quote, MapPin, ShieldCheck, ExternalLink, Plus, X, CheckCircle2 } from "lucide-react";
import { STUDIO_INFO } from "@/app/lib/config";

interface ApprovedReview {
  id: string;
  name: string;
  rating: number;
  comment: string;
  shootType?: string;
  source?: string;
  googleVerified?: boolean;
  relativeTime?: string;
}

const CURATED_HIGHLIGHTS: ApprovedReview[] = [
  {
    id: "curated-1",
    name: "Priya & Aditya Deshmukh",
    shootType: "Maternity Photoshoot",
    rating: 5,
    comment:
      "The luxury gown collection at SK Studio is unbelievable! They made us feel so comfortable during our indoor session, and the cinematic edits took our breath away.",
  },
  {
    id: "curated-2",
    name: "Snehal & Rohan Kulkarni",
    shootType: "Newborn Baby Shoot",
    rating: 5,
    comment:
      "Best studio in Pimpri-Chinchwad & Pune! The studio was spotless, warm, and cozy for our 12-day-old baby. Every safety precaution was carefully followed.",
  },
  {
    id: "curated-3",
    name: "Neha & Vikram Joshi",
    shootType: "Wedding Story",
    rating: 5,
    comment:
      "Ganesh and the team photographed our entire wedding effortlessly. Looking at the raw authentic emotions they captured still gives us goosebumps.",
  },
];

export default function DedicatedTestimonialsPage() {
  const [approvedReviews, setApprovedReviews] = useState<ApprovedReview[]>([]);
  const [avgRating, setAvgRating] = useState(5.0);
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({
    name: "",
    shootType: "Maternity Photoshoot",
    rating: 5,
    comment: "",
  });

  useEffect(() => {
    fetch(`/api/public/reviews?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.success) {
          setApprovedReviews(Array.isArray(data.reviews) ? data.reviews : []);
          if (data.stats?.averageRating) setAvgRating(Number(data.stats.averageRating));
        }
      })
      .catch(() => {});
  }, []);

  const listToRender = approvedReviews.length > 0 ? approvedReviews : CURATED_HIGHLIGHTS;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/public/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Could not submit review.");
      } else {
        setSubmitted(true);
        setForm({ name: "", shootType: "Maternity Photoshoot", rating: 5, comment: "" });
      }
    } catch {
      setErrorMsg("Network error while submitting review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--background)] text-[var(--foreground)] font-sans">
      <Navbar />

      <main className="flex-grow pt-24 pb-24">
        {/* HERO HEADER */}
        <section className="px-6 md:px-12 py-12 border-b border-[var(--card-border)]">
          <div className="max-w-7xl mx-auto">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-neutral-500 hover:text-[var(--accent)] transition-colors mb-6"
            >
              <ArrowLeft size={14} /> Back to Home
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <Reveal style="fade">
                  <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-[var(--accent)] uppercase mb-3 font-semibold">
                    <MapPin size={13} /> Google Maps Verified Studio Reviews
                  </div>
                </Reveal>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight font-display">
                  <TextReveal text="Client Stories & Reviews." />
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setErrorMsg("");
                    setShowForm(true);
                  }}
                  className="px-5 py-3 rounded-full bg-[var(--accent)] text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} /> Submit Review
                </button>
                <a
                  href={STUDIO_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-5 py-3 rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] text-xs font-bold flex items-center gap-1.5 hover:border-[var(--accent)]"
                >
                  Rate Us on Google Maps <ExternalLink size={13} />
                </a>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Rating
                </span>
                <span className="text-2xl font-black font-mono text-[var(--accent)]">
                  {avgRating.toFixed(1)} ★
                </span>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)]">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">
                  Approved Reviews
                </span>
                <span className="text-2xl font-black font-mono">{approvedReviews.length}</span>
              </div>
              <div className="col-span-2 p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block">
                    Verified Studio Pin
                  </span>
                  <span className="text-xs font-bold">
                    Ganesh Nagar, Bopkhel, Pimpri-Chinchwad, Pune 411031
                  </span>
                </div>
                <ShieldCheck size={20} className="text-emerald-500 shrink-0" />
              </div>
            </div>
          </div>
        </section>

        {/* REVIEWS GRID */}
        <section className="max-w-7xl mx-auto px-6 md:px-12 mt-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listToRender.map((rev, idx) => (
              <Reveal key={rev.id} style="fade" delayMs={idx * 70}>
                <div className="p-7 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] h-full flex flex-col justify-between gap-5 shadow-sm">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-1 text-amber-400">
                        {Array.from({ length: Number(rev.rating) || 5 }).map((_, i) => (
                          <Star key={i} size={14} fill="currentColor" />
                        ))}
                      </div>
                      {rev.googleVerified || rev.source === "google_maps" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/25 text-[10px] font-bold">
                          <ShieldCheck size={11} /> Google Maps
                        </span>
                      ) : (
                        <Quote size={18} className="text-[var(--accent)] opacity-60" />
                      )}
                    </div>
                    <p className="text-sm text-neutral-700 leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[var(--card-border)]">
                    <div className="font-bold text-sm">{rev.name}</div>
                    <div className="text-[11px] font-mono text-neutral-500">
                      {rev.shootType || "Studio Client"}
                      {rev.relativeTime ? ` • ${rev.relativeTime}` : ""}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      {showForm && (
        <div
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowForm(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-6 sm:p-8 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/5 text-neutral-500 cursor-pointer"
            >
              <X size={18} />
            </button>

            {submitted ? (
              <div className="py-6 text-center flex flex-col items-center gap-3">
                <CheckCircle2 size={46} className="text-emerald-500" />
                <h3 className="text-xl font-extrabold font-display">Review Queued for Approval!</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Your review has been submitted and will be displayed after admin approval.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <h3 className="text-xl font-extrabold font-display">Write a Studio Review</h3>
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">
                    {errorMsg}
                  </div>
                )}
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your Name *"
                  className="px-4 py-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-sm focus:border-[var(--accent)] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={form.shootType}
                    onChange={(e) => setForm({ ...form, shootType: e.target.value })}
                    className="px-3 py-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-xs focus:outline-none"
                  >
                    <option value="Maternity Photoshoot">Maternity Shoot</option>
                    <option value="Newborn Baby Shoot">Newborn Shoot</option>
                    <option value="Baby Portrait">Baby Portrait</option>
                    <option value="Wedding Story">Wedding Story</option>
                  </select>
                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="px-3 py-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-xs focus:outline-none"
                  >
                    <option value={5}>5 ★</option>
                    <option value={4}>4 ★</option>
                    <option value={3}>3 ★</option>
                  </select>
                </div>
                <textarea
                  rows={4}
                  required
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder="Share your feedback..."
                  className="px-4 py-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-sm resize-none focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-[var(--accent)] text-black font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit for Admin Approval"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
