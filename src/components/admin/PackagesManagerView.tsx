"use client";

import React, { useState } from "react";
import { Plus, Pencil, Trash2, X, Check, Package, Eye, EyeOff, Clock, Camera } from "lucide-react";

interface StudioPackage {
  id: string;
  name: string;
  price: number;
  offerPrice?: number;
  duration: string;
  editedPhotos: number;
  rawPhotos: number;
  albums: string;
  drone?: boolean;
  reels?: number;
  cinematography?: boolean;
  deliveryTime: string;
  printOptions?: string;
  isActive?: boolean;
}

interface PackagesManagerViewProps {
  isDark?: boolean;
  packages: StudioPackage[];
  saveTransaction: (action: string, payload: any) => Promise<any>;
}

const EMPTY_FORM = {
  id: "",
  name: "",
  price: "",
  offerPrice: "",
  duration: "2 Hours",
  editedPhotos: "30",
  rawPhotos: "150",
  albums: "High-Res Online Gallery",
  deliveryTime: "15 Days",
  printOptions: "",
  reels: "1",
  drone: false,
  cinematography: false,
  isActive: true,
};

export default function PackagesManagerView({
  packages = [],
  saveTransaction,
}: PackagesManagerViewProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const openAddModal = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (pkg: StudioPackage) => {
    setForm({
      id: pkg.id,
      name: pkg.name || "",
      price: String(pkg.price || ""),
      offerPrice: pkg.offerPrice ? String(pkg.offerPrice) : "",
      duration: pkg.duration || "2 Hours",
      editedPhotos: String(pkg.editedPhotos || 25),
      rawPhotos: String(pkg.rawPhotos || 100),
      albums: pkg.albums || "Online Gallery",
      deliveryTime: pkg.deliveryTime || "15 Days",
      printOptions: pkg.printOptions || "",
      reels: String(pkg.reels ?? 0),
      drone: Boolean(pkg.drone),
      cinematography: Boolean(pkg.cinematography),
      isActive: pkg.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !Number(form.price)) return;
    setSaving(true);
    try {
      const payload = {
        id: form.id || `pkg-${Date.now()}`,
        name: form.name.trim(),
        price: Number(form.price),
        offerPrice: form.offerPrice ? Number(form.offerPrice) : undefined,
        duration: form.duration.trim(),
        editedPhotos: Number(form.editedPhotos) || 25,
        rawPhotos: Number(form.rawPhotos) || 100,
        albums: form.albums.trim(),
        deliveryTime: form.deliveryTime.trim(),
        printOptions: form.printOptions.trim(),
        reels: Number(form.reels) || 0,
        drone: form.drone,
        cinematography: form.cinematography,
        isActive: form.isActive,
      };
      const res = await saveTransaction("save_package", payload);
      if (res?.success) {
        setModalOpen(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (pkg: StudioPackage) => {
    await saveTransaction("save_package", {
      ...pkg,
      isActive: pkg.isActive === false,
    });
  };

  const handleDelete = async (pkg: StudioPackage) => {
    if (!window.confirm(`Delete package "${pkg.name}" permanently?`)) return;
    await saveTransaction("delete_package", { id: pkg.id });
  };

  const activeCount = packages.filter((p) => p.isActive !== false).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Top Action Bar & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-[#b08d4b]/10 border border-[#b08d4b]/30 text-[#b08d4b] flex items-center justify-center shrink-0">
            <Package size={22} />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Curated Photoshoot Packages ({packages.length})
            </h3>
            <p className="text-xs text-slate-500">
              {activeCount} live on public homepage • Changes sync immediately to visitors.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#b08d4b] hover:bg-[#9b7a3c] text-white text-xs font-extrabold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
        >
          <Plus size={15} /> Add New Package
        </button>
      </div>

      {/* Packages Cards Grid */}
      {packages.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-slate-500 text-sm">
          No curated photoshoot packages yet. Click &quot;Add New Package&quot; to publish your first tier.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {packages.map((pkg) => {
            const visible = pkg.isActive !== false;
            const hasOffer =
              typeof pkg.offerPrice === "number" &&
              pkg.offerPrice > 0 &&
              pkg.offerPrice < pkg.price;

            return (
              <div
                key={pkg.id}
                className={`bg-white border rounded-2xl p-6 shadow-sm flex flex-col justify-between gap-4 transition-all ${
                  visible ? "border-slate-200" : "border-slate-200 opacity-65 bg-slate-50"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        visible
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {visible ? "Live on Site" : "Hidden"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-500">
                      <Clock size={12} /> {pkg.duration}
                    </span>
                  </div>

                  <h4 className="text-lg font-extrabold text-slate-900">{pkg.name}</h4>

                  <div className="flex items-baseline gap-2.5 mt-2 mb-4">
                    <span className="text-2xl font-black font-mono text-[#b08d4b]">
                      ₹{(hasOffer ? pkg.offerPrice! : pkg.price).toLocaleString("en-IN")}
                    </span>
                    {hasOffer && (
                      <span className="text-xs font-mono line-through text-slate-400">
                        ₹{pkg.price.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Edited Photos</span>
                      <strong className="text-slate-800">{pkg.editedPhotos}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Raw Captures</span>
                      <strong className="text-slate-800">{pkg.rawPhotos}+</strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Reels / Drone</span>
                      <strong className="text-slate-800">
                        {pkg.reels || 0} Reels {pkg.drone ? "• Drone" : ""}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block">Delivery</span>
                      <strong className="text-slate-800">{pkg.deliveryTime}</strong>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-3 line-clamp-2">{pkg.albums}</p>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => openEditModal(pkg)}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleActive(pkg)}
                    className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    title={visible ? "Hide from website" : "Show on website"}
                  >
                    {visible ? <EyeOff size={13} /> : <Eye size={13} />}
                    {visible ? "Hide" : "Show"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(pkg)}
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                    aria-label="Delete Package"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ADD / EDIT PACKAGE MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl relative my-8">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2.5 mb-6">
              <Camera size={20} className="text-[#b08d4b]" />
              <h3 className="text-xl font-extrabold text-slate-900">
                {form.id ? "Edit Photoshoot Package" : "Create Curated Photoshoot Package"}
              </h3>
            </div>

            <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Package Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Signature Maternity Glow Suite"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Regular Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="15000"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Offer Price (₹) (Optional)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.offerPrice}
                  onChange={(e) => setForm({ ...form, offerPrice: e.target.value })}
                  placeholder="12999"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Session Duration
                </label>
                <input
                  type="text"
                  value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  placeholder="e.g. 2.5 Hours"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Delivery Timeline
                </label>
                <input
                  type="text"
                  value={form.deliveryTime}
                  onChange={(e) => setForm({ ...form, deliveryTime: e.target.value })}
                  placeholder="e.g. 15 Days"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Master Retouched Photos
                </label>
                <input
                  type="number"
                  min={1}
                  value={form.editedPhotos}
                  onChange={(e) => setForm({ ...form, editedPhotos: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Raw / Color Captures
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.rawPhotos}
                  onChange={(e) => setForm({ ...form, rawPhotos: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Albums &amp; Cloud Vault
                </label>
                <input
                  type="text"
                  value={form.albums}
                  onChange={(e) => setForm({ ...form, albums: e.target.value })}
                  placeholder="e.g. 14x20 Layflat Album + Cloud Link"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Instagram Reels Included
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.reels}
                  onChange={(e) => setForm({ ...form, reels: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-mono focus:border-[#b08d4b] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-5 pt-2">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.drone}
                    onChange={(e) => setForm({ ...form, drone: e.target.checked })}
                    className="rounded accent-[#b08d4b]"
                  />
                  Includes Drone Coverage
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.cinematography}
                    onChange={(e) => setForm({ ...form, cinematography: e.target.checked })}
                    className="rounded accent-[#b08d4b]"
                  />
                  Includes 4K Cinematography
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="rounded accent-[#b08d4b]"
                  />
                  Show Publicly on Website
                </label>
              </div>

              <div className="sm:col-span-2 flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#b08d4b] hover:bg-[#9b7a3c] text-white text-xs font-extrabold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                >
                  <Check size={14} /> {saving ? "Saving..." : "Save Package"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
