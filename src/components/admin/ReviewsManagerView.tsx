"use client";

import React, { useMemo, useState } from "react";
import {
  Star,
  RefreshCw,
  Check,
  XCircle,
  Trash2,
  MapPin,
  ExternalLink,
  Plus,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { STUDIO_INFO } from "@/app/lib/config";

interface ReviewsManagerViewProps {
  reviews: any[];
  saveTransaction: (action: string, payload: any) => Promise<any>;
  fetchDashboardData: (silent?: boolean) => Promise<void>;
}

export default function ReviewsManagerView({
  reviews = [],
  saveTransaction,
  fetchDashboardData,
}: ReviewsManagerViewProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [syncing, setSyncing] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{
    ok: boolean;
    text: string;
    needsApiKey?: boolean;
  } | null>(null);
  const [showImportForm, setShowImportForm] = useState(false);
  const [importForm, setImportForm] = useState({
    authorName: "",
    rating: "5",
    shootType: "Google Maps Review",
    text: "",
  });

  const counts = useMemo(() => {
    return {
      all: reviews.length,
      pending: reviews.filter((r) => r.status === "pending").length,
      approved: reviews.filter((r) => r.status === "approved").length,
      rejected: reviews.filter((r) => r.status === "rejected").length,
    };
  }, [reviews]);

  const filtered = useMemo(() => {
    const sorted = [...reviews].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    if (filter === "all") return sorted;
    return sorted.filter((r) => r.status === filter);
  }, [reviews, filter]);

  const handleSyncGoogle = async () => {
    setSyncing(true);
    setSyncFeedback(null);
    try {
      const res = await fetch("/api/admin/reviews/sync-google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      setSyncFeedback({
        ok: Boolean(data.success),
        text: data.message || "Google sync completed.",
        needsApiKey: Boolean(data.needsApiKey),
      });
      if (data.needsApiKey) {
        setShowImportForm(true);
      }
      await fetchDashboardData(true);
    } catch {
      setSyncFeedback({ ok: false, text: "Network error while syncing Google Maps reviews." });
    } finally {
      setSyncing(false);
    }
  };

  const handleImportGoogleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!importForm.authorName.trim() || !importForm.text.trim()) return;
    setSyncing(true);
    try {
      const res = await fetch("/api/admin/reviews/sync-google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          manualGoogleReviews: [
            {
              authorName: importForm.authorName.trim(),
              rating: Number(importForm.rating) || 5,
              shootType: importForm.shootType.trim() || "Google Maps Verified Client",
              text: importForm.text.trim(),
            },
          ],
        }),
      });
      const data = await res.json();
      setSyncFeedback({
        ok: Boolean(data.success),
        text: data.message || "Imported as Pending.",
      });
      if (data.success) {
        setImportForm({ authorName: "", rating: "5", shootType: "Google Maps Review", text: "" });
        setShowImportForm(false);
        setFilter("pending");
      }
      await fetchDashboardData(true);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Google Maps Sync & Control Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center shrink-0">
            <MapPin size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-extrabold text-slate-900">
                Google Maps &amp; Client Review Moderation
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                Admin Approval Required
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Synced Google Maps reviews and website reviews always land in <strong>Pending Approval</strong> first. Only <strong>Approved</strong> reviews display publicly.
            </p>
            <a
              href={STUDIO_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#b08d4b] hover:underline mt-1.5"
            >
              SK STUDIO PUNE (Ganesh Nagar, Bopkhel) Google Pin <ExternalLink size={12} />
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowImportForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
          >
            <Plus size={14} /> Import Google Review
          </button>
          <button
            type="button"
            onClick={handleSyncGoogle}
            disabled={syncing}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#b08d4b] hover:bg-[#9b7a3c] text-white text-xs font-extrabold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
          >
            <RefreshCw size={14} className={syncing ? "animate-spin" : ""} />
            {syncing ? "Syncing..." : "Sync Google Maps Reviews"}
          </button>
        </div>
      </div>

      {/* Sync Result Feedback */}
      {syncFeedback && (
        <div
          className={`p-4 rounded-2xl border text-xs font-medium ${
            syncFeedback.ok
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-amber-50 border-amber-200 text-amber-800"
          }`}
        >
          {syncFeedback.text}
        </div>
      )}

      {/* Optional Import Google Review Drawer */}
      {showImportForm && (
        <form
          onSubmit={handleImportGoogleReview}
          className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4"
        >
          <div className="sm:col-span-3 flex items-center justify-between">
            <h4 className="text-sm font-extrabold text-slate-900">
              Queue Google Maps Review (Lands in Pending for Approval)
            </h4>
            <button
              type="button"
              onClick={() => setShowImportForm(false)}
              className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Close
            </button>
          </div>
          <input
            type="text"
            required
            value={importForm.authorName}
            onChange={(e) => setImportForm({ ...importForm, authorName: e.target.value })}
            placeholder="Reviewer Name (from Google Maps)"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-[#b08d4b] focus:outline-none"
          />
          <select
            value={importForm.rating}
            onChange={(e) => setImportForm({ ...importForm, rating: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-[#b08d4b] focus:outline-none"
          >
            <option value="5">5 Stars (★★★★★)</option>
            <option value="4">4 Stars (★★★★)</option>
            <option value="3">3 Stars (★★★)</option>
          </select>
          <input
            type="text"
            value={importForm.shootType}
            onChange={(e) => setImportForm({ ...importForm, shootType: e.target.value })}
            placeholder="Shoot Category (e.g. Newborn / Maternity)"
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-[#b08d4b] focus:outline-none"
          />
          <textarea
            rows={2}
            required
            value={importForm.text}
            onChange={(e) => setImportForm({ ...importForm, text: e.target.value })}
            placeholder="Paste Google review comment..."
            className="sm:col-span-3 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:border-[#b08d4b] focus:outline-none"
          />
          <div className="sm:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={syncing}
              className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
            >
              Add to Pending Queue
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "pending", label: `Pending Approval (${counts.pending})` },
            { id: "approved", label: `Approved / Live (${counts.approved})` },
            { id: "rejected", label: `Hidden (${counts.rejected})` },
            { id: "all", label: `All (${counts.all})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              filter === tab.id
                ? "bg-[#b08d4b] text-white shadow-sm"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Reviews Moderation List */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center text-sm text-slate-500">
          No reviews in &quot;{filter}&quot; right now.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-900 text-sm">{rev.name}</h4>
                      {rev.source === "google_maps" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-bold">
                          <ShieldCheck size={11} /> Google Maps
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {rev.shootType || "Studio Client"} •{" "}
                      {new Date(rev.createdAt || Date.now()).toLocaleDateString()}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      rev.status === "approved"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : rev.status === "rejected"
                        ? "bg-rose-50 text-rose-700 border border-rose-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {rev.status === "pending" && <Clock size={10} className="inline mr-1" />}
                    {rev.status}
                  </span>
                </div>

                <div className="flex items-center gap-1 text-amber-400 my-2.5">
                  {Array.from({ length: Number(rev.rating) || 5 }).map((_, i) => (
                    <Star key={i} size={13} fill="currentColor" />
                  ))}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                {rev.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() =>
                      saveTransaction("update_review", { id: rev.id, status: "approved" })
                    }
                    className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Check size={13} /> Approve &amp; Show
                  </button>
                )}
                {rev.status !== "rejected" && (
                  <button
                    type="button"
                    onClick={() =>
                      saveTransaction("update_review", { id: rev.id, status: "rejected" })
                    }
                    className="py-2 px-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <XCircle size={13} /> Hide
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Delete review by ${rev.name}?`)) {
                      saveTransaction("delete_review", { id: rev.id });
                    }
                  }}
                  className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                  aria-label="Delete Review"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
