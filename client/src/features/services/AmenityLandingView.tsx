"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  Check,
  Tag,
  ArrowRight,
  ExternalLink,
  Layers,
  Cpu,
  ShieldCheck,
  Clock,
  Phone,
  MessageSquare,
  Play
} from "lucide-react";
import { ServiceClientItem, AmenityClientItem } from "@/lib/api";
import { createSlug } from "@/lib/slug";
import { isYouTubeUrl, getYouTubeEmbedUrl, getYouTubeThumbnailUrl } from "@/lib/youtube";
import HireUsModal from "@/components/modals/HireUsModal";

interface AmenityLandingViewProps {
  service: ServiceClientItem;
}

export default function AmenityLandingView({ service }: AmenityLandingViewProps) {
  const [activeAmenityId, setActiveAmenityId] = useState<string>("all");
  const [hireModalOpen, setHireModalOpen] = useState(false);
  const [selectedAmenityTitle, setSelectedAmenityTitle] = useState("");
  const [selectedTier, setSelectedTier] = useState("");

  const amenities = service.amenities || [];

  const filteredAmenities = activeAmenityId === "all"
    ? amenities
    : amenities.filter((a) => a.id === activeAmenityId);

  const handleOpenHire = (amenityTitle?: string, tier?: string) => {
    setSelectedAmenityTitle(amenityTitle || "");
    setSelectedTier(tier || "");
    setHireModalOpen(true);
  };

  const hasVideo = Boolean(service.video && service.video.trim());
  const isYt = isYouTubeUrl(service.video);
  const embedUrl = isYt && service.video ? getYouTubeEmbedUrl(service.video) : null;

  return (
    <div className="space-y-16 pb-16">
      {/* ── TOP HERO HIGHLIGHT & AMENITIES FILTER ── */}
      <section className="bg-slate-50 dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-4 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-[#0167D6] dark:text-blue-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={14} /> Comprehensive Service Offerings
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
            {service.title} Solutions &amp; Amenities
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-gray-300 leading-relaxed">
            {service.shortDesc || "Explore our specialized project categories, tailored to your exact operational and scale requirements."}
          </p>

          <div className="pt-2 flex flex-wrap gap-4 items-center">
            <button
              type="button"
              onClick={() => handleOpenHire(service.title)}
              className="px-6 py-3 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/20 transition cursor-pointer"
            >
              Hire Us for {service.title}
            </button>
            <a
              href="tel:+8801973590937"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-gray-300 hover:text-[#0167D6] transition"
            >
              <Phone size={14} className="text-[#0167D6]" /> Talk to Our Lead Engineer
            </a>
          </div>
        </div>
      </section>

      {/* ── AMENITIES SELECTOR BAR ── */}
      {amenities.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Layers size={18} className="text-[#0167D6]" />
                Explore By Amenity &amp; Website Type ({amenities.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-gray-400">
                Click any category below to filter or scroll down to explore each offering in detail.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              type="button"
              onClick={() => setActiveAmenityId("all")}
              className={`px-4 py-2 rounded-[4px] text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                activeAmenityId === "all"
                  ? "bg-[#0167D6] text-white shadow-xs font-bold"
                  : "bg-white dark:bg-[#15171D] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-gray-800"
              }`}
            >
              All Amenities ({amenities.length})
            </button>
            {amenities.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setActiveAmenityId(a.id)}
                className={`px-4 py-2 rounded-[4px] text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  activeAmenityId === a.id
                    ? "bg-[#0167D6] text-white shadow-xs font-bold"
                    : "bg-white dark:bg-[#15171D] text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-gray-800"
                }`}
              >
                {a.title}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* ── DETAILED AMENITIES SHOWCASE LIST ── */}
      <section className="space-y-12">
        {filteredAmenities.map((amenity, idx) => {
          const hasPlans = Array.isArray(amenity.pricingPlans) && amenity.pricingPlans.length > 0;
          const amenitySlug = (amenity.id && amenity.id.trim())
            ? amenity.id.trim()
            : createSlug(amenity.title);
          const dedicatedUrl = `/services/${service.slug}/${amenitySlug}`;

          return (
            <div
              key={amenity.id || idx}
              id={amenity.id}
              className="bg-white dark:bg-[#16171B] border border-slate-200 dark:border-gray-800 rounded-lg overflow-hidden shadow-xs hover:border-[#0167D6]/60 transition-all duration-300"
            >
              {/* Top Banner / Showcase Area */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 sm:p-8 items-start">
                {/* Left/Photo preview (5 cols) */}
                <Link
                  href={dedicatedUrl}
                  className="lg:col-span-5 relative rounded-lg overflow-hidden aspect-[4/3] bg-slate-900 border border-slate-200 dark:border-gray-800 group/img block cursor-pointer"
                >
                  <img
                    src={amenity.image || "/assets/website-app-DOXr3sR7.webp"}
                    alt={amenity.title}
                    className="w-full h-full object-cover group-hover/img:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-1 rounded bg-[#0167D6] text-white text-xs font-extrabold uppercase tracking-wider shadow">
                      Amenity #{idx + 1}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center p-4">
                    <span className="px-3.5 py-2 rounded bg-black/80 text-white text-xs font-bold flex items-center gap-2 backdrop-blur-xs shadow-lg">
                      <ExternalLink size={14} className="text-[#0167D6]" />
                      <span>Explore Dedicated Page</span>
                    </span>
                  </div>
                </Link>

                {/* Right/Description & Specs (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6] dark:text-[#3368B2]">
                      {amenity.tagline || "Engineered for High Conversion"}
                    </span>
                    <Link href={dedicatedUrl} className="group/title block mt-1">
                      <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white group-hover/title:text-[#0167D6] transition-colors flex items-center gap-2">
                        <span>{amenity.title}</span>
                        <ArrowRight size={18} className="opacity-0 -translate-x-2 group-hover/title:opacity-100 group-hover/title:translate-x-0 transition-all text-[#0167D6]" />
                      </h3>
                    </Link>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-gray-300 leading-relaxed">
                    {amenity.description}
                  </p>

                  {/* Feature Checklist */}
                  {Array.isArray(amenity.features) && amenity.features.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                      {amenity.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-gray-200">
                          <CheckCircle2 size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tech stack badges */}
                  {Array.isArray(amenity.techStack) && amenity.techStack.length > 0 && (
                    <div className="pt-2 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-gray-400 mr-1">Stack:</span>
                      {amenity.techStack.map((tech, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-gray-300 text-[10.5px] font-semibold"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Buttons for this Amenity */}
                  <div className="pt-3 flex flex-wrap items-center gap-3">
                    <Link
                      href={dedicatedUrl}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold uppercase tracking-wider hover:bg-[#0167D6] dark:hover:bg-[#0167D6] dark:hover:text-white transition shadow-xs"
                    >
                      <span>Explore Dedicated Page</span>
                      <ExternalLink size={13} />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleOpenHire(amenity.title)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider shadow-md shadow-blue-500/20 transition cursor-pointer"
                    >
                      <span>Hire Us for {amenity.title}</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Amenity Specific Pricing Tiers (if configured) */}
              {hasPlans && (
                <div className="bg-slate-50/70 dark:bg-[#121316] p-6 sm:p-8 border-t border-slate-200 dark:border-gray-800/80">
                  <div className="mb-4">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Tag size={13} className="text-[#0167D6]" /> {amenity.title} Pricing Packages
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {amenity.pricingPlans.map((plan, pIdx) => (
                      <div
                        key={pIdx}
                        className={`p-5 rounded-lg border flex flex-col justify-between transition ${
                          plan.isPopular
                            ? "bg-white dark:bg-[#18191D] border-[#0167D6] ring-1 ring-blue-500/30 shadow-md"
                            : "bg-white dark:bg-[#16171B] border-slate-200 dark:border-gray-800"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              {plan.badge || `Plan #${pIdx + 1}`}
                            </span>
                            {plan.isPopular && (
                              <span className="px-2 py-0.5 rounded bg-amber-500 text-white text-[9.5px] font-bold">
                                POPULAR
                              </span>
                            )}
                          </div>

                          <h5 className="text-base font-bold text-slate-900 dark:text-white">
                            {plan.name}
                          </h5>

                          <div className="flex items-baseline gap-1.5 pt-1">
                            <span className="text-xl font-extrabold text-[#0167D6] font-mono">
                              ৳ {Number(plan.price).toLocaleString("en-IN")}
                            </span>
                            {plan.discountPrice ? (
                              <span className="text-xs text-slate-400 line-through font-mono">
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
                            <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2">
                              {plan.description}
                            </p>
                          )}

                          {Array.isArray(plan.features) && plan.features.length > 0 && (
                            <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-gray-800">
                              {plan.features.map((f, i) => (
                                <div key={i} className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-gray-300">
                                  <Check size={12} className="text-emerald-500 shrink-0 mt-0.5" />
                                  <span>{f}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-4 mt-4 border-t border-slate-100 dark:border-gray-800 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenHire(amenity.title, plan.name)}
                            className="flex-1 py-2 px-3 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-xs text-center"
                          >
                            Hire with this Plan
                          </button>
                          <Link
                            href={dedicatedUrl}
                            title={`View full details for ${amenity.title}`}
                            className="p-2 rounded-[4px] bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/20 text-slate-700 dark:text-gray-300 transition"
                          >
                            <ExternalLink size={14} />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </section>

      {/* ── OVERALL SERVICE PACKAGES (IF DEFINED) ── */}
      {service.pricingPlans && service.pricingPlans.length > 0 && (
        <section className="bg-slate-50 dark:bg-[#121316] border border-slate-200 dark:border-gray-800 rounded-lg p-6 sm:p-8 lg:p-10 space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6] dark:text-[#3368B2]">
              Transparent Pricing
            </span>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">
              Standard {service.title} Packages
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-400">
              Pick a package that suits your business scale or request a tailored solution.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
                      {plan.badge || `Package #${idx + 1}`}
                    </span>
                    {plan.isPopular && (
                      <span className="px-2.5 py-0.5 rounded bg-amber-500 text-white text-[10px] font-bold">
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
                    <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-gray-800">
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
                    onClick={() => handleOpenHire(service.title, plan.name)}
                    className="w-full py-2.5 px-4 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider transition shadow-md cursor-pointer"
                  >
                    Hire Us for {plan.name}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── WHY CHOOSE OKOBIZ HIGHLIGHTS ── */}
      {service.whyChooseUs && service.whyChooseUs.length > 0 && (
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0167D6]">
              Our Proven Edge
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Why Partner with Okobiz for {service.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {service.whyChooseUs.map((w, idx) => (
              <div
                key={idx}
                className="p-6 bg-slate-50 dark:bg-[#141518] border border-slate-200 dark:border-gray-800 rounded-lg space-y-2 hover:border-[#0167D6] transition"
              >
                <div className="w-10 h-10 rounded-[4px] bg-[#0167D6]/10 text-[#0167D6] flex items-center justify-center font-bold">
                  {idx === 0 ? <Cpu size={20} /> : idx === 1 ? <ShieldCheck size={20} /> : <Clock size={20} />}
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{w.title}</h4>
                <p className="text-xs text-slate-600 dark:text-gray-400 leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── VIDEO SHOWCASE (IF PRESENT) ── */}
      {hasVideo && (
        <section className="bg-black rounded-lg p-6 sm:p-8 overflow-hidden space-y-4 border border-gray-800">
          <div className="flex items-center justify-between text-white">
            <h4 className="text-base font-bold flex items-center gap-2">
              <Play size={16} className="text-rose-500 fill-rose-500" />
              Watch Video Demo &amp; Showcase
            </h4>
          </div>

          <div className="aspect-video w-full rounded overflow-hidden bg-slate-900 border border-white/10">
            {embedUrl ? (
              <iframe
                src={embedUrl}
                title="Service Video"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <video src={service.video} controls className="w-full h-full object-cover" />
            )}
          </div>
        </section>
      )}

      {/* Universal Hire Us Modal */}
      <HireUsModal
        isOpen={hireModalOpen}
        onClose={() => setHireModalOpen(false)}
        serviceTitle={service.title}
        amenityTitle={selectedAmenityTitle}
        packageTier={selectedTier}
        amenitiesList={amenities.map((a) => ({ id: a.id, title: a.title }))}
      />
    </div>
  );
}
