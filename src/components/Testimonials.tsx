"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Star, Quote, MapPin, ShieldCheck, ExternalLink, Plus, X, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";
import { useContent } from "@/components/Providers";
import { STUDIO_INFO } from "@/app/lib/config";

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  shootType?: string;
  comment: string;
  source?: string;
  googleVerified?: boolean;
  relativeTime?: string;
}

const FALLBACK_REVIEWS: ReviewItem[] = [
  {
    id: "editorial-1",
    name: "Priya & Aditya Deshmukh",
    rating: 5,
    shootType: "Maternity Photoshoot",
    comment:
      "The luxury gown collection and gentle lighting team at SK Studio made our maternity session effortless. Every retouched frame feels timeless.",
  },
  {
    id: "editorial-2",
    name: "Snehal & Rohan Kulkarni",
    rating: 5,
    shootType: "Newborn Baby Shoot",
    comment:
      "Their temperature-controlled newborn studio was spotless and peaceful. Our baby slept right through every setup and the portraits are priceless.",
  },
  {
    id: "editorial-3",
    name: "Neha & Vikram Joshi",
    rating: 5,
    shootType: "Candid Wedding Story",
    comment:
      "From drone entries to candid emotions, Ganesh and team captured every ritual without ever feeling intrusive. Best studio in Pimpri-Chinchwad.",
  },
];

export default function Testimonials() {
  const { content, realtimeTick } = useContent();
  const [approvedReviews, setApprovedReviews] = useState<ReviewItem[]>([]);
  const [avgRating, setAvgRating] = useState<number>(5.0);
  const [modalOpen, setModalOpen] = useState(false);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState({
    name: "",
    shootType: "Maternity Photoshoot",
    rating: 5,
    comment: "",
  });

  useEffect(() => {
    let active = true;
    const loadApproved = async () => {
      try {
        const res = await fetch(`/api/public/reviews?t=${Date.now()}`, { cache: "no-store" });
        const data = await res.json();
        if (active && data?.success) {
          setApprovedReviews(Array.isArray(data.reviews) ? data.reviews : []);
          if (data.stats?.averageRating) {
            setAvgRating(Number(data.stats.averageRating));
          }
        }
      } catch {}
    };
    loadApproved();
    return () => {
      active = false;
    };
  }, [realtimeTick]);

  const fallbackFromContent: ReviewItem[] = Array.isArray(content?.testimonials)
    ? content.testimonials.map((t: any, i: number) => ({
        id: `c-rev-${i}`,
        name: t.name || "Happy Client",
        rating: Number(t.rating) || 5,
        shootType: t.role || "Studio Session",
        comment: t.quote || "",
      }))
    : FALLBACK_REVIEWS;

  const displayedReviews =
    approvedReviews.length > 0 ? approvedReviews.slice(0, 6) : fallbackFromContent.slice(0, 3);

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
        setErrorMsg(data.message || "Please check your review details.");
      } else {
        setSubmittedNotice(true);
        setForm({ name: "", shootType: "Maternity Photoshoot", rating: 5, comment: "" });
      }
    } catch {
      setErrorMsg("Network error submitting your review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="testimonials"
      className="py-16 md:py-24 px-4 md:px-12 bg-[var(--background)] relative overflow-hidden border-t border-[var(--card-border)]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <Reveal style="fade">
              <div className="inline-flex items-center gap-2 text-[10px] font-mono tracking-[0.25em] text-[var(--accent)] uppercase font-bold">
                <MapPin size={13} /> Google Maps Verified Studio Reviews
              </div>
            </Reveal>
            <h2 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-[var(--foreground)]">
              <TextReveal text="Loved by Pune Families." />
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm">
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} size={13} fill="currentColor" />
                ))}
              </div>
              <span className="text-xs font-extrabold font-mono text-[var(--foreground)]">
                {avgRating.toFixed(1)} ★
              </span>
              <span className="text-[11px] text-neutral-500">
                {approvedReviews.length > 0
                  ? `${approvedReviews.length} Approved`
                  : "Google Rated"}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setSubmittedNotice(false);
                setErrorMsg("");
                setModalOpen(true);
              }}
              className="px-4 py-2.5 rounded-full bg-[var(--accent)] text-black font-extrabold text-xs uppercase tracking-wider flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer shadow-sm"
            >
              <Plus size={14} /> Write Review
            </button>

            <a
              href={STUDIO_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-full border border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--foreground)] font-semibold text-xs flex items-center gap-1.5 hover:border-[var(--accent)] transition-colors"
            >
              Google Maps <ExternalLink size={13} />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedReviews.map((review, idx) => (
            <motion.article
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.06 }}
              className="p-6 sm:p-7 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm hover:shadow-xl transition-all flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: Number(review.rating) || 5 }).map((_, i) => (
                      <Star key={i} size={14} fill="currentColor" />
                    ))}
                  </div>
                  {review.googleVerified || review.source === "google_maps" ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/25 text-[10px] font-bold">
                      <ShieldCheck size={11} /> Google Review
                    </span>
                  ) : (
                    <Quote size={18} className="text-[var(--accent)] opacity-60" />
                  )}
                </div>

                <p className="text-sm text-neutral-700 leading-relaxed">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--card-border)] flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-[var(--foreground)]">{review.name}</h4>
                  <span className="text-[11px] font-mono text-neutral-500">
                    {review.shootType || "Verified Client"}
                    {review.relativeTime ? ` • ${review.relativeTime}` : ""}
                  </span>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            href="/testimonials"
            className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--foreground)] hover:text-[var(--accent)] transition-colors border-b border-[var(--accent)]/40 pb-1"
          >
            View All Approved Stories &amp; Leave Google Review &rarr;
          </Link>
        </div>
      </div>

      {/* WRITE REVIEW MODAL */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-6 sm:p-8 shadow-2xl relative text-[var(--foreground)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/5 text-neutral-500 cursor-pointer"
            >
              <X size={18} />
            </button>

            {submittedNotice ? (
              <div className="py-6 text-center flex flex-col items-center gap-3">
                <CheckCircle2 size={46} className="text-emerald-500" />
                <h3 className="text-xl font-extrabold font-display">Review Sent for Approval!</h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Thank you! Your review is safely saved and will appear on our website once approved by the SK Studio admin.
                </p>
                <a
                  href={STUDIO_INFO.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)] underline"
                >
                  Also share on Google Maps <ExternalLink size={12} />
                </a>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[var(--accent)] font-bold">
                    Client Feedback
                  </span>
                  <h3 className="text-xl font-extrabold font-display mt-1">
                    Share Your SK Studio Experience
                  </h3>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Reviewed by our admin team before publishing live.
                  </p>
                </div>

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
                    className="px-3.5 py-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-xs focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value="Maternity Photoshoot">Maternity Shoot</option>
                    <option value="Newborn Baby Shoot">Newborn Shoot</option>
                    <option value="Baby Indoor & Cake">Baby Portrait</option>
                    <option value="Pre-Wedding & Wedding">Wedding / Pre-Wed</option>
                    <option value="Photo Frames">Photo Frames</option>
                  </select>

                  <select
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="px-3.5 py-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-xs focus:border-[var(--accent)] focus:outline-none"
                  >
                    <option value={5}>5 ★ Excellent</option>
                    <option value={4}>4 ★ Very Good</option>
                    <option value={3}>3 ★ Good</option>
                  </select>
                </div>

                <textarea
                  rows={4}
                  required
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                  placeholder="Tell future families about your photoshoot experience..."
                  className="px-4 py-3 rounded-xl bg-[var(--background)] border border-[var(--card-border)] text-sm resize-none focus:border-[var(--accent)] focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-[var(--accent)] text-black font-extrabold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit for Admin Approval"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
