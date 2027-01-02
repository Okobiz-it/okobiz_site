"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Check,
  Tag,
  Sparkles,
  Layers,
  Phone,
  Send,
  Loader2,
  Cpu,
  ShieldCheck,
  Clock,
  ExternalLink
} from "lucide-react";
import PageBanner from "@/components/layout/PageBanner";
import TalkCta from "@/components/shared/TalkCta";
import HireUsModal from "@/components/modals/HireUsModal";
import { ServiceClientItem, AmenityClientItem, sendHireUsInquiry } from "@/lib/api";

interface CategoryLandingViewProps {
  service: ServiceClientItem;
  amenity: AmenityClientItem;
}

export default function CategoryLandingView({ service, amenity }: CategoryLandingViewProps) {
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState("");

  // Inline Consultation/Hire form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [tierChoice, setTierChoice] = useState(
    amenity.pricingPlans && amenity.pricingPlans[0] ? amenity.pricingPlans[0].name : "Standard Plan"
  );
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const siblingAmenities = (service.amenities || []).filter(
    (a) => a.id !== amenity.id && a.title !== amenity.title
  );

  const handleOpenHire = (tier?: string) => {
    setSelectedTier(tier || "");
    setHireModalOpen(true);
  };

  const handleInlineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg("Please fill in your name, email, and phone number.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await sendHireUsInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        serviceTitle: service.title,
        amenityTitle: amenity.title,
        packageTier: tierChoice,
        budget: budget.trim(),
        projectRequirements: notes.trim()
      });

      if (res.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(res.message || "Something went wrong. Please try again.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white dark:bg-black text-slate-900 dark:text-white transition-colors">
      {/* ── TOP HERO BANNER ── */}
      <PageBanner
        title={amenity.title}
        subtitle={amenity.tagline || `${service.title} &bull; Engineered by Okobiz`}
      />

      {/* ── BREADCRUMB STRIP & SIBLING CATEGORY SWITCHER ── */}
      <div className="bg-slate-100 dark:bg-[#111215] border-b border-slate-200 dark:border-gray-800/80 py-3.5">
        <div className="max-w-screen-2xl mx-auto px-4 lg:px-12 xl:px-20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            href={`/services/${service.slug}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-gray-400 hover:text-[#0167D6] dark:hover:text-white transition shrink-0"
          >
            <ArrowLeft size={14} /> Back to {service.title}
          </Link>

          {/* Sibling Categories Pills */}
          {siblingAmenities.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
              <span className="text-[11px] font-semibold text-slate-400 dark:text-gray-500 whitespace-nowrap hidden lg:inline">
                Other Solutions:
              </span>
              {service.amenities?.map((a) => {
                const isCurrent = a.id === amenity.id || a.title === amenity.title;
                const aSlug = a.id || a.title.toLowerCase().replace(/[^a-z0-9]/g, "-");
                return (
                  <Link
                    key={a.id}
                    href={`/services/${service.slug}/${aSlug}`}
                    className={`px-3 py-1 rounded-[4px] text-xs font-semibold whitespace-nowrap transition ${
                      isCurrent
                        ? "bg-[#0167D6] text-white font-bold"
                        : "bg-white dark:bg-[#181A1D] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-gray-800"
                    }`}
                  >
                    {a.title}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── MAIN LANDING CONTENT ── */}
      <main className="max-w-screen-2xl mx-auto px-4 lg:px-12 xl:px-20 py-12 sm:py-16 space-y-16">
        {/* ── HERO ARCHITECTURAL SHOWCASE ── */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left/Showcase Photo (6 cols) */}
          <div className="lg:col-span-6 relative rounded-lg overflow-hidden aspect-[4/3] bg-slate-900 border border-slate-200 dark:border-gray-800 shadow-xl group">
            <img
              src={amenity.image || "/assets/website-app-DOXr3sR7.webp"}
              alt={amenity.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 rounded bg-[#0167D6] text-white text-xs font-extrabold uppercase tracking-wider shadow">
                {service.title}
              </span>
            </div>
          </div>

          {/* Right/Deep Description & Specs (6 cols) */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6] dark:text-[#3368B2]">
                {amenity.tagline || "Engineered for High Conversion & Performance"}
              </span>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 dark:text-white mt-1 leading-tight">
                {amenity.title}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-slate-600 dark:text-gray-300 leading-relaxed">
              {amenity.description}
            </p>

            {/* Feature Checklist */}
            {Array.isArray(amenity.features) && amenity.features.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {amenity.features.map((feat, fIdx) => (
                  <div key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-gray-200">
                    <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Tech Stack Pills */}
            {Array.isArray(amenity.techStack) && amenity.techStack.length > 0 && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500 dark:text-gray-400 mr-1">
                  Technologies:
                </span>
                {amenity.techStack.map((tech, tIdx) => (
                  <span
                    key={tIdx}
                    className="px-2.5 py-1 rounded bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-gray-200 text-xs font-semibold"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => handleOpenHire()}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20 transition cursor-pointer"
              >
                <span>Hire Us for {amenity.title}</span>
                <ArrowRight size={14} />
              </button>

              <a
                href="#consultation-form"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 text-slate-800 dark:text-white font-bold text-xs uppercase tracking-wider transition"
              >
                <span>Request Custom Quote</span>
              </a>
            </div>
          </div>
        </section>

        {/* ── CATEGORY DEDICATED PRICING PLANS ── */}
        {Array.isArray(amenity.pricingPlans) && amenity.pricingPlans.length > 0 && (
          <section className="bg-slate-50 dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 space-y-8">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6] dark:text-[#3368B2]">
                Solution Packages
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {amenity.title} Pricing &amp; Plans
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400">
                Choose the package that aligns with your scale, or contact us for a customized development plan.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {amenity.pricingPlans.map((plan, pIdx) => (
                <div
                  key={pIdx}
                  className={`p-6 rounded-lg border flex flex-col justify-between transition ${
                    plan.isPopular
                      ? "bg-white dark:bg-[#18191D] border-[#0167D6] ring-2 ring-blue-500/30 shadow-xl"
                      : "bg-white dark:bg-[#16171B] border-slate-200 dark:border-gray-800"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        {plan.badge || `Tier #${pIdx + 1}`}
                      </span>
                      {plan.isPopular && (
                        <span className="px-2.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold">
                          POPULAR
                        </span>
                      )}
                    </div>

                    <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                      {plan.name}
                    </h4>

                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-extrabold text-[#0167D6] font-mono">
                        ৳ {Number(plan.price).toLocaleString("en-IN")}
                      </span>
                      {plan.discountPrice ? (
                        <span className="text-sm text-slate-400 line-through font-mono">
                          ৳ {Number(plan.discountPrice).toLocaleString("en-IN")}
                        </span>
                      ) : null}
                      {plan.period && (
                        <span className="text-xs text-slate-500 dark:text-gray-400">
                          ({plan.period})
                        </span>
                      )}
                    </div>

                    {plan.description && (
                      <p className="text-xs text-slate-500 dark:text-gray-400 leading-relaxed">
                        {plan.description}
                      </p>
                    )}

                    {Array.isArray(plan.features) && plan.features.length > 0 && (
                      <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-gray-800">
                        {plan.features.map((f, i) => (
                          <div key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-gray-300">
                            <Check size={13} className="text-emerald-500 shrink-0 mt-0.5" />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-6 mt-6 border-t border-slate-100 dark:border-gray-800">
                    <button
                      type="button"
                      onClick={() => handleOpenHire(plan.name)}
                      className="w-full py-2.5 px-4 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition shadow-md cursor-pointer"
                    >
                      Hire with {plan.name}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── INLINE HIRE / PROPOSAL FORM SECTION ── */}
        <section
          id="consultation-form"
          className="bg-white dark:bg-[#15171D] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 shadow-sm"
        >
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="text-center space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
                Direct Project Booking
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Hire Us for Your {amenity.title} Project
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400">
                Share your timeline and requirements below. Our lead software engineer will review and reach out within 2 hours.
              </p>
            </div>

            {submitted ? (
              <div className="p-8 text-center bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg space-y-3">
                <CheckCircle2 size={36} className="text-emerald-500 mx-auto" />
                <h4 className="text-base font-bold text-slate-900 dark:text-white">
                  Inquiry Received Successfully!
                </h4>
                <p className="text-xs text-slate-600 dark:text-gray-300 max-w-md mx-auto">
                  Thank you! Your requirements for <strong>{amenity.title}</strong> have reached our engineering desk. We will contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-2 px-4 py-2 bg-[#0167D6] text-white text-xs font-bold rounded"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleInlineSubmit} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/30 text-red-600 text-xs rounded">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Asif Rahman"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      placeholder="+88019XXXXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                      Target Package / Tier
                    </label>
                    <select
                      value={tierChoice}
                      onChange={(e) => setTierChoice(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                    >
                      {amenity.pricingPlans && amenity.pricingPlans.length > 0 ? (
                        amenity.pricingPlans.map((p, idx) => (
                          <option key={idx} value={p.name}>
                            {p.name} (৳ {Number(p.price).toLocaleString("en-IN")})
                          </option>
                        ))
                      ) : (
                        <option value="Custom Project">Custom Project</option>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Estimated Budget (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ৳ 45,000 - ৳ 75,000"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Project Requirements &amp; Goals
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Share specific features, target deadlines, reference websites, or integrations needed..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6] leading-relaxed"
                  />
                </div>

                <div className="pt-2 text-center">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20 transition disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    <span>Submit Hire Request</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>

      {/* Global Bottom CTA */}
      <TalkCta />

      {/* Hire Us Modal */}
      <HireUsModal
        isOpen={hireModalOpen}
        onClose={() => setHireModalOpen(false)}
        serviceTitle={service.title}
        amenityTitle={amenity.title}
        packageTier={selectedTier}
      />
    </div>
  );
}
