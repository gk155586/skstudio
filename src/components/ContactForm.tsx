"use client";

import React, { useState, useEffect } from "react";
import { Mail, Phone, MapPin, Send, ChevronRight, ChevronLeft, CheckCircle2, MessageCircle } from "lucide-react";
import Reveal from "@/components/Reveal";
import TextReveal from "@/components/TextReveal";
import { useContent } from "@/components/Providers";

const SERVICES = [
  "Wedding Segment",
  "Pre-Wedding Shoot",
  "Maternity Portfolio",
  "Newborn & Toddler Setup",
  "Corporate & Event Shoots",
];

const TIME_SLOTS = [
  "Morning Golden Hour (7 AM - 10 AM)",
  "Studio Comfort Slot (11 AM - 4 PM)",
  "Sunset Golden Hour (4:30 PM - 7 PM)",
];

export default function ContactForm() {
  const { content } = useContent();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    date: "",
    slot: TIME_SLOTS[1],
    price: 0,
    budget: "",
    message: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Listen to package/estimator pre-fills from PackagesShowcase
  useEffect(() => {
    const onPrefill = (event: Event) => {
      const custom = event as CustomEvent<{
        service?: string;
        details?: string;
        message?: string;
        price?: number;
        budget?: string;
      }>;
      const detail = custom.detail;
      if (!detail) return;
      setFormData((prev) => ({
        ...prev,
        service: detail.service || prev.service,
        message: detail.details || detail.message || prev.message,
        price: detail.price ?? prev.price,
        budget: detail.budget ?? prev.budget,
      }));
      setIsSuccess(false);
      window.setTimeout(() => {
        document.getElementById("name")?.focus();
      }, 450);
    };
    window.addEventListener("sk:prefill-booking", onPrefill);
    return () => window.removeEventListener("sk:prefill-booking", onPrefill);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
    const digits = formData.phone.replace(/\D/g, "");
    if (!digits) {
      newErrors.phone = "Phone number is required";
    } else if (digits.length < 10) {
      newErrors.phone = "Enter a valid 10-digit mobile number";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.service) newErrors.service = "Please select a service";
    if (!formData.date) newErrors.date = "Please select a preferred date";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNextStep = (e: React.MouseEvent) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep2()) return;

    setIsSubmitting(true);
    setSubmitError("");
    try {
      const combinedMessage = [
        formData.slot ? `Preferred Slot: ${formData.slot}` : "",
        formData.budget.trim() ? `Client Comfort Budget: ${formData.budget.trim()}` : "",
        formData.message.trim(),
      ]
        .filter(Boolean)
        .join(" | ");

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          service: formData.service,
          date: formData.date,
          price: formData.price,
          budget: formData.budget.trim() || undefined,
          message: combinedMessage,
        }),
      });

      const data = await response.json();
      if (data.success) {
        let localBookings: Array<Record<string, string>> = [];
        try {
          const rawBookings = window.localStorage.getItem("sk_bookings");
          localBookings = rawBookings ? JSON.parse(rawBookings) : [];
        } catch {
          localBookings = [];
        }
        if (!Array.isArray(localBookings)) localBookings = [];

        localBookings.unshift({
          id: data.booking?.id || `bk-${Date.now()}`,
          name: formData.name,
          email: formData.email,
          service: formData.service,
          date: formData.date,
          status: "Pending Review",
        });
        window.localStorage.setItem("sk_bookings", JSON.stringify(localBookings.slice(0, 10)));
        setIsSuccess(true);
      } else {
        setSubmitError(data.message || "Failed to confirm booking.");
      }
    } catch {
      setSubmitError("Network error while submitting booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappSummaryUrl = `https://wa.me/919307112119?text=${encodeURIComponent(
    `Hi SK Photo Studio Pune! I just booked a ${formData.service || "photoshoot"} on ${
      formData.date || "a preferred date"
    } (${formData.slot}). Name: ${formData.name}, Phone: ${formData.phone}.`
  )}`;

  const minDate = new Date().toISOString().split("T")[0];

  return (
    <section
      id="contact"
      className="py-14 md:py-20 px-4 sm:px-6 md:px-12 bg-[var(--background)] border-t border-[var(--card-border)] relative overflow-hidden"
    >
      <div className="absolute top-1/2 right-0 w-80 h-80 rounded-full bg-[var(--accent)] opacity-[0.04] blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-12 lg:gap-16 items-stretch">
        {/* Info & Map Block */}
        <div className="w-full lg:w-1/2 flex flex-col justify-between gap-10">
          <div className="flex flex-col gap-4">
            <span className="text-xs font-bold tracking-[0.3em] text-[var(--accent)] uppercase font-mono">
              Bespoke Bookings
            </span>
            <TextReveal
              text="Let's Co-Create Your Visual Masterpiece."
              style="mask"
              className="text-3xl md:text-5xl font-extrabold tracking-tight text-[var(--foreground)] font-display leading-[1.15]"
            />
            <p className="text-neutral-600 font-sans font-normal max-w-md text-sm md:text-base leading-relaxed">
              Reserve your shoot date in seconds. Our concept coordinators will reach out within 2 hours to finalize backdrops, gowns, and timing.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <div className="flex items-center gap-4 text-[var(--foreground)] group">
              <div className="p-3.5 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl text-[var(--accent)] shadow-sm group-hover:bg-[var(--accent)] group-hover:text-black transition-all">
                <Phone size={22} />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-neutral-500 font-mono tracking-widest uppercase mb-0.5">
                  Phone Helpline
                </span>
                <a
                  data-edit-id="contact.phone"
                  href={`tel:${(content?.contact?.phone || "+91 93071 12119").replace(/\s+/g, "")}`}
                  className="text-lg font-bold font-display hover:text-[var(--accent)] transition-colors"
                >
                  {content?.contact?.phone || "+91 93071 12119"}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-4 text-[var(--foreground)] group">
              <div className="p-3.5 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl text-[var(--accent)] shadow-sm group-hover:bg-[var(--accent)] group-hover:text-black transition-all">
                <Mail size={22} />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-neutral-500 font-mono tracking-widest uppercase mb-0.5">
                  Write To Us
                </span>
                <a
                  data-edit-id="contact.email"
                  href={`mailto:${content?.contact?.email || "skstudiopune@gmail.com"}`}
                  className="text-lg font-bold font-display hover:text-[var(--accent)] transition-colors lowercase"
                >
                  {content?.contact?.email || "skstudiopune@gmail.com"}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 text-[var(--foreground)] group">
              <div className="p-3.5 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl text-[var(--accent)] shadow-sm group-hover:bg-[var(--accent)] group-hover:text-black transition-all mt-0.5">
                <MapPin size={22} />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] text-neutral-500 font-mono tracking-widest uppercase mb-0.5">
                  Studio Address
                </span>
                <a
                  data-edit-id="contact.address"
                  href="https://maps.app.goo.gl/EQD3XCnd3bNyd8GG6"
                  target="_blank"
                  rel="noreferrer"
                  className="font-sans font-normal text-sm md:text-base max-w-sm text-neutral-700 hover:text-[var(--accent)] transition-colors leading-relaxed"
                >
                  {content?.contact?.address ||
                    "SK STUDIO PUNE, Ventila Park Colony, Ventila Building, Shop 1, Ganesh Nagar, Bopkhel, Pimpri-Chinchwad, Maharashtra 411031"}
                </a>
              </div>
            </div>
          </div>

          <Reveal style="slide-up" className="w-full aspect-[16/9] rounded-3xl overflow-hidden border border-[var(--card-border)] shadow-lg relative">
            <iframe
              title="SK Studio Pune Map"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3781.5517749061946!2d73.86130047503949!3d18.594235782513728!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2c7261de80b6d%3A0xabaa143df02db540!2sSK%20STUDIO%20PUNE!5e0!3m2!1sen!2sin!4v1798607699405!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0"
            />
          </Reveal>
        </div>

        {/* Multi-step Booking Scheduler Card */}
        <div className="w-full lg:w-1/2 flex flex-col justify-center">
          <Reveal style="slide-up" className="w-full">
            <div className="border border-[var(--card-border)] rounded-3xl p-6 sm:p-8 md:p-10 shadow-xl relative bg-[var(--card-bg)]">
              {isSuccess ? (
                <div className="flex flex-col items-center text-center gap-5 py-10 select-none">
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 rounded-full">
                    <CheckCircle2 size={44} />
                  </div>
                  <h3 className="text-2xl font-bold text-[var(--foreground)] font-display">
                    Booking Request Confirmed!
                  </h3>
                  <p className="text-neutral-600 text-sm max-w-sm font-sans leading-relaxed">
                    Thank you, {formData.name}! Your request for <strong className="text-[var(--foreground)]">{formData.service}</strong> on <strong className="text-[var(--foreground)]">{formData.date}</strong> has been logged. Our studio coordinator will reach out shortly.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                    <a
                      href={whatsappSummaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold uppercase tracking-wider shadow-md transition-all"
                    >
                      <MessageCircle size={15} /> Fast-Track on WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setIsSuccess(false);
                        setStep(1);
                        setFormData({
                          name: "",
                          email: "",
                          phone: "",
                          service: "",
                          date: "",
                          slot: TIME_SLOTS[1],
                          price: 0,
                          budget: "",
                          message: "",
                        });
                      }}
                      className="px-5 py-3 rounded-full border border-[var(--card-border)] bg-[var(--background)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors text-xs font-semibold uppercase tracking-wider cursor-pointer"
                    >
                      Book Another Session
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="flex justify-between items-center mb-1 select-none">
                    <span className="text-xs font-bold tracking-wider font-mono text-[var(--accent)] uppercase">
                      Step {step} of 2 · {step === 1 ? "Personal Info" : "Session Setup"}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <div className={`w-8 h-1.5 rounded-full transition-all duration-300 ${step >= 1 ? "bg-[var(--accent)]" : "bg-[var(--card-border)]"}`} />
                      <div className={`w-8 h-1.5 rounded-full transition-all duration-300 ${step >= 2 ? "bg-[var(--accent)]" : "bg-[var(--card-border)]"}`} />
                    </div>
                  </div>

                  {formData.service && (
                    <div className="px-3.5 py-2 rounded-xl bg-[var(--accent)]/10 border border-[var(--accent)]/30 text-xs flex items-center justify-between gap-2">
                      <span className="font-semibold text-[var(--foreground)]">
                        Selected: <span className="text-[var(--accent)]">{formData.service}</span>
                      </span>
                      {formData.price > 0 && (
                        <span className="font-mono font-bold text-[var(--accent)]">
                          Est. ₹{formData.price.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  )}

                  {submitError && (
                    <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 font-medium">
                      {submitError}
                    </div>
                  )}

                  {step === 1 && (
                    <div className="flex flex-col gap-4 animate-fade-in">
                      <h3 className="text-xl font-bold text-[var(--foreground)] font-display">
                        Personal Details
                      </h3>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="name" className="text-xs uppercase tracking-wider text-neutral-600 font-mono font-semibold">
                          Full Name
                        </label>
                        <input
                          type="text"
                          name="name"
                          id="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          placeholder="Enter your name"
                          className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-3 px-4 focus:outline-none focus:border-[var(--accent)] text-[var(--foreground)] placeholder-neutral-400 font-sans transition-all"
                        />
                        {errors.name && <span className="text-xs text-rose-600 font-sans">{errors.name}</span>}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="email" className="text-xs uppercase tracking-wider text-neutral-600 font-mono font-semibold">
                          Email Address
                        </label>
                        <input
                          type="email"
                          name="email"
                          id="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          placeholder="yourname@domain.com"
                          className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-3 px-4 focus:outline-none focus:border-[var(--accent)] text-[var(--foreground)] placeholder-neutral-400 font-sans transition-all"
                        />
                        {errors.email && <span className="text-xs text-rose-600 font-sans">{errors.email}</span>}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="phone" className="text-xs uppercase tracking-wider text-neutral-600 font-mono font-semibold">
                          WhatsApp / Mobile Number
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          id="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="10-digit mobile number"
                          className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-3 px-4 focus:outline-none focus:border-[var(--accent)] text-[var(--foreground)] placeholder-neutral-400 font-sans transition-all"
                        />
                        {errors.phone && <span className="text-xs text-rose-600 font-sans">{errors.phone}</span>}
                      </div>

                      <button
                        type="button"
                        onClick={handleNextStep}
                        className="mt-2 w-full btn-primary clickable"
                      >
                        <span className="shutter-label flex items-center justify-center gap-1.5 w-full font-bold">
                          <span>Continue to Session Setup</span>
                          <ChevronRight size={16} />
                        </span>
                      </button>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="flex flex-col gap-4 animate-fade-in">
                      <h3 className="text-xl font-bold text-[var(--foreground)] font-display">
                        Session Details
                      </h3>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="service" className="text-xs uppercase tracking-wider text-neutral-600 font-mono font-semibold">
                          Photoshoot Service
                        </label>
                        <select
                          name="service"
                          id="service"
                          value={formData.service}
                          onChange={handleInputChange}
                          className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-3 px-4 focus:outline-none focus:border-[var(--accent)] text-[var(--foreground)] font-sans transition-all"
                        >
                          <option value="">Select service</option>
                          {SERVICES.map((srv) => (
                            <option key={srv} value={srv}>
                              {srv}
                            </option>
                          ))}
                        </select>
                        {errors.service && <span className="text-xs text-rose-600 font-sans">{errors.service}</span>}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="date" className="text-xs uppercase tracking-wider text-neutral-600 font-mono font-semibold">
                            Preferred Date
                          </label>
                          <input
                            type="date"
                            name="date"
                            id="date"
                            min={minDate}
                            value={formData.date}
                            onChange={handleInputChange}
                            className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-3 px-4 focus:outline-none focus:border-[var(--accent)] text-[var(--foreground)] font-sans transition-all"
                          />
                          {errors.date && <span className="text-xs text-rose-600 font-sans">{errors.date}</span>}
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="slot" className="text-xs uppercase tracking-wider text-neutral-600 font-mono font-semibold">
                            Preferred Time Slot
                          </label>
                          <select
                            name="slot"
                            id="slot"
                            value={formData.slot}
                            onChange={handleInputChange}
                            className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-3 px-3 focus:outline-none focus:border-[var(--accent)] text-[var(--foreground)] font-sans text-xs sm:text-sm transition-all"
                          >
                            {TIME_SLOTS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="budget" className="text-xs uppercase tracking-wider text-neutral-600 font-mono font-semibold">
                            Your Budget
                          </label>
                          <span className="text-[10px] font-mono uppercase text-neutral-500">
                            Optional • Not Compulsory
                          </span>
                        </div>
                        <input
                          type="text"
                          name="budget"
                          id="budget"
                          value={formData.budget}
                          onChange={handleInputChange}
                          placeholder="e.g. ₹15,000 – ₹25,000 (Leave blank if undecided)"
                          className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-2.5 px-4 focus:outline-none focus:border-[var(--accent)] text-[var(--foreground)] placeholder-neutral-400 font-sans text-sm transition-all"
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="message" className="text-xs uppercase tracking-wider text-neutral-600 font-mono font-semibold">
                          Concepts / Gown / Theme Notes
                        </label>
                        <textarea
                          name="message"
                          id="message"
                          rows={3}
                          value={formData.message}
                          onChange={handleInputChange}
                          placeholder="Tell us about your preferred themes, outfits, or special requests..."
                          className="w-full bg-[var(--background)] border border-[var(--card-border)] rounded-xl py-3 px-4 focus:outline-none focus:border-[var(--accent)] text-[var(--foreground)] placeholder-neutral-400 font-sans resize-none transition-all"
                        />
                      </div>

                      <div className="flex items-center gap-3 mt-2">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="btn-secondary px-5 py-3.5 clickable"
                          aria-label="Back to step 1"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed clickable"
                        >
                          <span className="shutter-label flex items-center justify-center gap-2 w-full font-bold">
                            <span>{isSubmitting ? "Confirming..." : "Submit Booking"}</span>
                            <Send size={15} />
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
