"use client";

import React, { useState } from "react";
import {
  Film,
  Play,
  Sparkles,
  Camera,
  Layers,
  CheckCircle2,
  Phone,
  Send,
  Loader2,
  Tag,
  Check
} from "lucide-react";
import { ServiceClientItem, sendHireUsInquiry } from "@/lib/api";
import HireUsModal from "@/components/modals/HireUsModal";

interface AdMediaViewProps {
  service: ServiceClientItem;
}

export default function AdMediaView({ service }: AdMediaViewProps) {
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [targetCategory, setTargetCategory] = useState("");

  // Inline Contact/Hire form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [commercialType, setCommercialType] = useState("Television Commercial (TVC)");
  const [budget, setBudget] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const highlights = service.adMediaHighlights && service.adMediaHighlights.length > 0
    ? service.adMediaHighlights
    : [
        {
          title: "Television Commercials (TVC)",
          category: "Broadcast TVC",
          description: "High-concept broadcast television commercials crafted with cinema cameras, top talent, and evocative brand narratives."
        },
        {
          title: "Online Video Commercials (OVC)",
          category: "Digital OVC",
          description: "Pacing-optimized digital video ads designed to stop the scroll on Facebook, Instagram, YouTube, and TikTok within the first 3 seconds."
        },
        {
          title: "2D & 3D Motion Graphics",
          category: "Visual Effects",
          description: "Dynamic product visualization, animated logo reveals, and explanatory animations transforming complex ideas into visual wonder."
        },
        {
          title: "Corporate Brand Documentaries",
          category: "Brand Storytelling",
          description: "Authentic founder stories, corporate milestone retrospectives, and facility walkthroughs that establish unassailable market trust."
        }
      ];

  const handleInlineSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim()) {
      setErrorMsg("Please provide your name, email, and phone number.");
      return;
    }
    setSubmitting(true);
    setErrorMsg("");

    try {
      const res = await sendHireUsInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        serviceTitle: "Ad Media & Commercial Video Production",
        amenityTitle: commercialType,
        budget: budget.trim(),
        projectRequirements: notes.trim()
      });
      if (res.success) {
        setSubmitted(true);
      } else {
        setErrorMsg(res.message || "Failed to submit. Please try again.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Network error submitting inquiry.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* ── CINEMATIC HERO BANNER ── */}
      <section className="bg-slate-50 dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-300 text-xs font-bold uppercase tracking-wider">
            <Film size={14} /> Commercial Production &amp; Ad Media Studio
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Cinematic TVCs, High-ROAS OVCs &amp; Motion Graphic Ads
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-gray-300 leading-relaxed">
            We conceptualize, shoot, and post-produce high-impact broadcast television commercials, digital video ads, and 3D animations that captivate audiences, elevate brands, and convert viewers into loyal customers.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 items-center">
            <a
              href="#hire-form"
              className="px-6 py-3 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20 transition"
            >
              Hire Us for Video Production
            </a>
            <a
              href="tel:+8801973590937"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-gray-300 hover:text-[#0167D6] transition"
            >
              <Phone size={14} className="text-[#0167D6]" /> Talk to Our Executive Producer
            </a>
          </div>
        </div>
      </section>

      {/* ── COMMERCIAL SHOWCASE REELS ── */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
            What We Produce
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
            TVC, OVC &amp; Visual Storytelling Formats
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 mt-1 max-w-2xl">
            From 15-second social scroll-stoppers to high-budget broadcast cinema commercials, our team delivers complete turnkey production.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="p-6 bg-white dark:bg-[#15171D] border border-slate-200 dark:border-gray-800 rounded-lg space-y-3 hover:border-[#0167D6] transition-all duration-300 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-xs font-bold uppercase tracking-wider border border-rose-200 dark:border-rose-900/40">
                  {item.category || "Production"}
                </span>
                <span className="text-xs font-mono text-slate-400">0{idx + 1}</span>
              </div>

              <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                {item.title}
              </h4>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-300 leading-relaxed">
                {item.description}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setTargetCategory(item.title);
                    setCommercialType(item.title);
                    const el = document.getElementById("hire-form");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="text-xs font-bold text-[#0167D6] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Request Quote for {item.title}</span>
                  <Play size={10} className="fill-[#0167D6]" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRODUCTION WORKFLOW ── */}
      <section className="bg-slate-50 dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
            Turnkey Delivery
          </span>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white">
            Our 4-Phase Production Pipeline
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { step: "01", title: "Concept & Script", desc: "Hooks, narrative storyboards, and talent casting." },
            { step: "02", title: "Cinema Production", desc: "4K/6K cinema camera shoots, gaffer lighting, and drone aerials." },
            { step: "03", title: "Post & Color Grading", desc: "DaVinci Resolve grading, Foley sound design, and 3D visual FX." },
            { step: "04", title: "Broadcast Master", desc: "Encoded for cinema screens, TV broadcast standards, and digital ads." }
          ].map((phase, idx) => (
            <div
              key={idx}
              className="p-4 rounded bg-white dark:bg-[#16171B] border border-slate-200 dark:border-gray-800 space-y-1"
            >
              <span className="text-lg font-black text-[#0167D6] font-mono">{phase.step}</span>
              <h5 className="text-sm font-bold text-slate-900 dark:text-white">{phase.title}</h5>
              <p className="text-xs text-slate-500 dark:text-gray-400">{phase.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PRICING TIERS ── */}
      {service.pricingPlans && service.pricingPlans.length > 0 && (
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
              Budget Packages
            </span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              Ad Media Production Packages
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {service.pricingPlans.map((plan, idx) => (
              <div
                key={idx}
                className={`p-6 rounded-lg border flex flex-col justify-between transition ${
                  plan.isPopular
                    ? "bg-white dark:bg-[#16171B] border-[#0167D6] ring-2 ring-blue-500/30 shadow-xl"
                    : "bg-white dark:bg-[#16171B] border-slate-200 dark:border-gray-800"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      {plan.badge || `Tier #${idx + 1}`}
                    </span>
                    {plan.isPopular && (
                      <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold">
                        RECOMMENDED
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
                    {plan.period && (
                      <span className="text-xs text-slate-500 dark:text-gray-400">
                        ({plan.period})
                      </span>
                    )}
                  </div>

                  {plan.description && (
                    <p className="text-xs text-slate-500 dark:text-gray-400">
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
                    onClick={() => {
                      setTargetCategory(plan.name);
                      setCommercialType(plan.name);
                      const el = document.getElementById("hire-form");
                      el?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="w-full py-2.5 px-4 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition shadow-md cursor-pointer"
                  >
                    Select {plan.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── INLINE HIRE / CONTACT FORM SECTION ── */}
      <section
        id="hire-form"
        className="bg-white dark:bg-[#15171D] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 shadow-sm"
      >
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
              Work With Us
            </span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              Hire Okobiz for Your Commercial Production
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400">
              Submit your project brief below. Our executive producer will review and reach out with a creative storyboard proposal.
            </p>
          </div>

          {submitted ? (
            <div className="p-8 text-center bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg space-y-3">
              <CheckCircle2 size={36} className="text-emerald-500 mx-auto" />
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Commercial Brief Received!
              </h4>
              <p className="text-xs text-slate-600 dark:text-gray-300 max-w-md mx-auto">
                Thank you! Our video production desk has received your brief and will be in touch with you shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 px-4 py-2 bg-[#0167D6] text-white text-xs font-bold rounded"
              >
                Send Another Brief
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
                    Your Name *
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
                    placeholder="name@brand.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Target Commercial Type
                  </label>
                  <select
                    value={commercialType}
                    onChange={(e) => setCommercialType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  >
                    <option value="Television Commercial (TVC)">Television Commercial (TVC)</option>
                    <option value="Online Video Commercial (OVC)">Online Video Commercial (OVC)</option>
                    <option value="2D / 3D Motion Graphics">2D / 3D Motion Graphics</option>
                    <option value="Corporate Brand Documentary">Corporate Brand Documentary</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Estimated Budget
                </label>
                <input
                  type="text"
                  placeholder="e.g. ৳ 50,000 - ৳ 1,00,000"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Project Brief &amp; Concept
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe your brand message, key target audience, deadline, or reference video links..."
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
                  <span>Submit Production Brief</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Modal Fallback */}
      <HireUsModal
        isOpen={hireModalOpen}
        onClose={() => setHireModalOpen(false)}
        serviceTitle="Ad Media"
        amenityTitle={targetCategory}
      />
    </div>
  );
}
