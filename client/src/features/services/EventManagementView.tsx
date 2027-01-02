"use client";

import React, { useState } from "react";
import {
  Calendar,
  Sparkles,
  Users,
  Award,
  CheckCircle2,
  Phone,
  Send,
  Loader2,
  Check,
  MapPin,
  Mic
} from "lucide-react";
import { ServiceClientItem, sendHireUsInquiry } from "@/lib/api";
import HireUsModal from "@/components/modals/HireUsModal";

interface EventManagementViewProps {
  service: ServiceClientItem;
}

export default function EventManagementView({ service }: EventManagementViewProps) {
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [targetEvent, setTargetEvent] = useState("");

  // Inline Hire form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [eventType, setEventType] = useState("Corporate Conference / Summit");
  const [expectedGuests, setExpectedGuests] = useState("100 - 300 Guests");
  const [eventDate, setEventDate] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const highlights = service.eventHighlights && service.eventHighlights.length > 0
    ? service.eventHighlights
    : [
        {
          title: "Corporate Conferences & Tech Summits",
          type: "Corporate Summit",
          description: "Multi-track conferences with keynotes, breakout sessions, attendee registration, and seamless stage AV coordination."
        },
        {
          title: "Product Launch Galas & Reveals",
          type: "Product Launch",
          description: "High-drama product unveilings featuring laser choreography, synchronized LED reveals, and VIP media management."
        },
        {
          title: "Exhibition Booths & Trade Shows",
          type: "Expo Booths",
          description: "Custom fabrication and experiential booth architecture that makes your brand the most visited stall at any trade expo."
        },
        {
          title: "Annual Galas & Award Ceremonies",
          type: "Gala Night",
          description: "Memorable celebratory evenings with banquet dining, entertainment choreography, custom trophies, and stage pyrotechnics."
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
        serviceTitle: "Event Management & Production",
        amenityTitle: `${eventType} (${expectedGuests})`,
        budget: eventDate ? `Event Date: ${eventDate}` : undefined,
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
      {/* ── HERO BANNER ── */}
      <section className="bg-slate-50 dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-600 dark:text-amber-300 text-xs font-bold uppercase tracking-wider">
            <Calendar size={14} /> Full Turnkey Corporate Event Management
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Corporate Summits, Product Launches &amp; Grand Galas
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-gray-300 leading-relaxed">
            From multi-day international tech summits to exclusive executive banquets, Okobiz handles everything: bespoke stagecraft, high-resolution curved LED walls, concert sound, intelligent lighting, and VIP guest choreography.
          </p>

          <div className="pt-2 flex flex-wrap gap-4 items-center">
            <a
              href="#hire-form"
              className="px-6 py-3 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20 transition"
            >
              Book Event Consultation
            </a>
            <a
              href="tel:+8801973590937"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-gray-300 hover:text-[#0167D6] transition"
            >
              <Phone size={14} className="text-[#0167D6]" /> Talk to Our Lead Event Director
            </a>
          </div>
        </div>
      </section>

      {/* ── EVENT FORMATS HIGHLIGHTS ── */}
      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
            Events We Curate
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
            Corporate Gathering &amp; Experience Formats
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-gray-400 mt-1 max-w-2xl">
            Flawless coordination for high-stakes corporate occasions where timing, elegance, and technology must align seamlessly.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="p-6 bg-white dark:bg-[#15171D] border border-slate-200 dark:border-gray-800 rounded-lg space-y-3 hover:border-[#0167D6] transition-all duration-300 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950/40 text-[#0167D6] dark:text-blue-300 text-xs font-bold uppercase tracking-wider border border-blue-200 dark:border-blue-900/40">
                  {item.type || "Summit"}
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
                    setTargetEvent(item.title);
                    setEventType(item.title);
                    const el = document.getElementById("hire-form");
                    el?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="text-xs font-bold text-[#0167D6] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>Plan a {item.title}</span>
                  <Calendar size={12} className="text-[#0167D6]" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── TECHNICAL CAPABILITIES ── */}
      <section className="bg-slate-50 dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
            Stagecraft &amp; AV
          </span>
          <h3 className="text-2xl font-black text-slate-900 dark:text-white">
            Full In-House Event Infrastructure
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Ultra HD LED Walls", desc: "Curved and flat high-refresh rate displays with multi-screen controllers." },
            { title: "Stage Lighting & Rigging", desc: "Intelligent beam moving heads, spot profiles, and DMX lighting console operators." },
            { title: "Acoustic Audio Engineering", desc: "Line array speakers, wireless lapel microphones, and digital sound mixers." },
            { title: "Badging & Fast Check-in", desc: "QR code digital check-in counters, instant lanyard printing, and security." }
          ].map((cap, idx) => (
            <div
              key={idx}
              className="p-5 rounded bg-white dark:bg-[#16171B] border border-slate-200 dark:border-gray-800 space-y-2"
            >
              <div className="w-8 h-8 rounded bg-blue-50 dark:bg-blue-900/30 text-[#0167D6] flex items-center justify-center font-bold">
                {idx + 1}
              </div>
              <h5 className="text-sm font-bold text-slate-900 dark:text-white">{cap.title}</h5>
              <p className="text-xs text-slate-500 dark:text-gray-400">{cap.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── PACKAGES ── */}
      {service.pricingPlans && service.pricingPlans.length > 0 && (
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
              Budget Formats
            </span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              Event Management Packages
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
                      setTargetEvent(plan.name);
                      setEventType(plan.name);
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

      {/* ── INLINE HIRE / EVENT BOOKING FORM ── */}
      <section
        id="hire-form"
        className="bg-white dark:bg-[#15171D] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 shadow-sm"
      >
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
              Event Consultation
            </span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              Plan Your Next Event with Okobiz
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400">
              Fill in your event details and our lead director will prepare a stage plan and run-of-show timeline.
            </p>
          </div>

          {submitted ? (
            <div className="p-8 text-center bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-lg space-y-3">
              <CheckCircle2 size={36} className="text-emerald-500 mx-auto" />
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                Event Booking Request Received!
              </h4>
              <p className="text-xs text-slate-600 dark:text-gray-300 max-w-md mx-auto">
                Thank you! Our event management team has logged your reservation inquiry and will reach out to schedule an initial production walkthrough.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 px-4 py-2 bg-[#0167D6] text-white text-xs font-bold rounded"
              >
                Book Another Event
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
                    placeholder="e.g. Tanvir Ahmed"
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
                    placeholder="contact@organization.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Event Type
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  >
                    <option value="Corporate Conference / Summit">Corporate Conference / Summit</option>
                    <option value="Product Launch Gala">Product Launch Gala</option>
                    <option value="Exhibition Booth / Trade Expo">Exhibition Booth / Trade Expo</option>
                    <option value="Annual Gala & Award Ceremony">Annual Gala &amp; Award Ceremony</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Expected Attendance
                  </label>
                  <select
                    value={expectedGuests}
                    onChange={(e) => setExpectedGuests(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  >
                    <option value="Under 100 Guests">Under 100 Guests</option>
                    <option value="100 - 300 Guests">100 - 300 Guests</option>
                    <option value="300 - 700 Guests">300 - 700 Guests</option>
                    <option value="1,000+ Attendees">1,000+ Attendees</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Target Event Date / Month
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mid November 2026"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Venue Location &amp; Special Requirements
                </label>
                <textarea
                  rows={3}
                  placeholder="Share details on venue choice (e.g. Radisson Blu, ICCB), stage size preference, live streaming needs, or catering..."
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
                  <span>Submit Event Consultation</span>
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
        serviceTitle="Event Management"
        amenityTitle={targetEvent}
      />
    </div>
  );
}
