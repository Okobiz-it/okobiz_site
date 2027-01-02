"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/utils/query-client";
import Link from "next/link";
import { Save, Loader2, ArrowLeft, Sparkles, Plus, Trash2, Award, Eye, Power, Server, EyeOff, ExternalLink, Settings, Tag, HelpCircle } from "lucide-react";
import { isYouTubeUrl } from "@/lib/utils/youtube";
import { createSlug } from "@/lib/utils/slug";
import { getClientLink } from "@/lib/utils/clientUrl";
import RichTextEditor from "@/components/RichTextEditor";
import TechnologyIconPicker from "@/components/TechnologyIconPicker";
import { Textarea } from "@/components/ui/textarea";
import AmenitiesManager from "./AmenitiesManager";
import { toast } from "@/lib/utils/toast";
import { type WhyChooseItem, type PricingPlanForm, type ServiceFormData, DEFAULT_FORM, buildServicePayload } from "./serviceFormTypes";
import { ServiceMediaSidebar } from "./ServiceMediaSidebar";
import { ServicePricingTab } from "./ServicePricingTab";

export { type WhyChooseItem, type PricingPlanForm, type ServiceFormData };

interface ServiceFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export function ServiceForm({ initialData, isEdit = true }: ServiceFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState<ServiceFormData>(DEFAULT_FORM);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "amenities" | "pricing">("overview");

  // Banner upload state
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  // Initialize form with initialData if in edit mode
  useEffect(() => {
    if (initialData) {
      const isYt = isYouTubeUrl(initialData.video);
      const initialImages: string[] = Array.isArray(initialData.images) && initialData.images.length > 0
        ? initialData.images
        : initialData.image
        ? [initialData.image]
        : [];

      const initialThumb = initialData.thumbnail || initialData.image || (initialImages[0] ?? "");

      setForm({
        _id: initialData._id,
        title: initialData.title || "",
        slug: initialData.slug || createSlug(initialData.title || ""),
        isActive: initialData.isActive !== false,
        image: initialThumb,
        thumbnail: initialThumb,
        mediaType: initialData.mediaType || (initialData.video ? "video" : "image"),
        images: initialImages,
        video: isYt ? "" : initialData.video || "",
        videoThumbnail: initialData.videoThumbnail || "",
        youtubeUrl: isYt ? initialData.video : "",
        bannerImage: initialData.bannerImage || "",
        bannerSubtitle: initialData.bannerSubtitle || "",
        shortDesc: initialData.shortDesc || "",
        fullDesc: initialData.fullDesc || "",
        featuresText: Array.isArray(initialData.features) ? initialData.features.join("\n") : "",
        whyChooseUs: Array.isArray(initialData.whyChooseUs) && initialData.whyChooseUs.length > 0
          ? initialData.whyChooseUs
          : DEFAULT_FORM.whyChooseUs,
        techStackText: Array.isArray(initialData.techStack) ? initialData.techStack.join(", ") : "",
        techStack: Array.isArray(initialData.techStack) ? initialData.techStack : [],
        pricingPlans: Array.isArray(initialData.pricingPlans)
          ? initialData.pricingPlans.map((p: any) => ({
              name: p.name || "",
              price: p.price || 0,
              discountPrice: p.discountPrice || 0,
              period: p.period || "",
              badge: p.badge || "",
              description: p.description || "",
              featuresText: Array.isArray(p.features) ? p.features.join("\n") : "",
              isPopular: Boolean(p.isPopular)
            }))
          : [],
        amenities: Array.isArray(initialData.amenities) ? initialData.amenities : [],
        adMediaHighlights: Array.isArray(initialData.adMediaHighlights) ? initialData.adMediaHighlights : [],
        eventHighlights: Array.isArray(initialData.eventHighlights) ? initialData.eventHighlights : [],
        order: initialData.order || 1
      });
    }
  }, [initialData]);

  const handleTitleChange = (val: string) => {
    setForm((prev) => ({ ...prev, title: val }));
  };

  const handleBannerUpload = async (file: File) => {
    if (!file) return;
    setUploadingBanner(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        setForm((prev) => ({ ...prev, bannerImage: data.url }));
        toast.success("Hero banner background uploaded!");
      }
    } catch (err: any) {
      toast.error("Banner upload error: " + err.message);
    } finally {
      setUploadingBanner(false);
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  };

  // ---
  // PRICING PLANS MODAL
  // ---
  const handleAddWhyChoose = () => {
    setForm((prev) => ({
      ...prev,
      whyChooseUs: [...prev.whyChooseUs, { title: "", desc: "" }]
    }));
  };

  const handleRemoveWhyChoose = (index: number) => {
    setForm((prev) => ({
      ...prev,
      whyChooseUs: prev.whyChooseUs.filter((_, i) => i !== index)
    }));
  };

  const handleWhyChooseChange = (index: number, field: "title" | "desc", value: string) => {
    setForm((prev) => {
      const copy = [...prev.whyChooseUs];
      copy[index] = { ...copy[index], [field]: value };
      return { ...prev, whyChooseUs: copy };
    });
  };

  // ---
  // SUBMISSION
  // ---
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Please enter a service title.");
      return;
    }

    setSaving(true);
    const toastId = toast.loading("Updating service landing page...");

    const payload = buildServicePayload(form);
    try {
      const res = await fetch("/api/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const resData = await res.json();
      toast.dismiss(toastId);

      if (!res.ok || !resData.success) {
        toast.error(resData.message || "Failed to save service.");
        return;
      }

      toast.success("Service landing page updated successfully!");
      void queryClient.invalidateQueries({ queryKey: queryKeys.cms.services() });
      if (form._id) void queryClient.invalidateQueries({ queryKey: queryKeys.cms.service(String(form._id)) });
      router.push("/dashboard/services");
      router.refresh();
    } catch (err: any) {
      toast.dismiss(toastId);
      toast.error(err.message || "Failed to save service.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-20">
      {/* ------------------------------------------------------------------------ TOP ACTION BAR ------------------------------------------------------------------------ */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-[#131417] p-4 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/services"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-[4px] border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800 text-slate-700 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-gray-700 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Services
          </Link>
          <div className="h-5 w-px bg-slate-200 dark:bg-gray-800 hidden sm:block" />
          <div className="min-w-0">
            <h1
              className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2 truncate max-w-[280px] sm:max-w-md lg:max-w-xl"
              title={form.title}
            >
              <Server className="w-5 h-5 text-[#0167D6] shrink-0" />
              <span className="truncate">{form.title || "Edit Service"}</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end flex-wrap">
          {/* Active / Inactive On-Off Toggle Switch */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-[4px] border border-slate-200 dark:border-gray-700 bg-slate-50 dark:bg-gray-800/80">
            <span className="text-xs font-semibold text-slate-700 dark:text-gray-300 flex items-center gap-1">
              {form.isActive ? (
                <>
                  <Eye size={12} className="text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400 font-bold">Live on Client</span>
                </>
              ) : (
                <>
                  <EyeOff size={12} className="text-slate-400" />
                  <span className="text-slate-500 dark:text-gray-400 font-bold">Hidden</span>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                form.isActive ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-600"
              }`}
              title={form.isActive ? "Turn OFF (Hide service from client)" : "Turn ON (Make visible to client)"}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  form.isActive ? "translate-x-4" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {form.slug && (
            <a
              href={getClientLink(`/services/${form.slug}`)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[4px] border border-blue-200 dark:border-blue-800 text-[#0167D6] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition"
            >
              <ExternalLink size={13} /> View Live Page
            </a>
          )}

          <button
            type="button"
            onClick={() => handleSubmit()}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-white-always text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer disabled:opacity-50"
          >
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            <span>Save &amp; Update</span>
          </button>
        </div>
      </div>

      {/* ------------------------------------------------------------------------ TAB NAVIGATION ------------------------------------------------------------------------ */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-gray-800">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
            activeTab === "overview"
              ? "border-[#0167D6] text-[#0167D6] dark:text-blue-400"
              : "border-transparent text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white"
          }`}
        >
          <Settings size={14} />
          <span>General &amp; Showcase</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("amenities")}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
            activeTab === "amenities"
              ? "border-[#0167D6] text-[#0167D6] dark:text-blue-400"
              : "border-transparent text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white"
          }`}
        >
          <Sparkles size={14} />
          <span>
            {form.slug === "ad-media"
              ? "TVC / OVC Video Showcases"
              : form.slug === "event-management"
              ? "Event Highlights"
              : form.slug === "business-software"
              ? "SaaS Products Catalog"
              : `Amenities & Offerings (${form.amenities.length})`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("pricing")}
          className={`px-4 py-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition flex items-center gap-2 ${
            activeTab === "pricing"
              ? "border-[#0167D6] text-[#0167D6] dark:text-blue-400"
              : "border-transparent text-slate-500 dark:text-gray-400 hover:text-slate-800 dark:hover:text-white"
          }`}
        >
          <Tag size={14} />
          <span>Overall Pricing Packages ({form.pricingPlans.length})</span>
        </button>
      </div>

      {/* ------------------------------------------------------------------------ TAB 1: OVERVIEW & MEDIA ------------------------------------------------------------------------ */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Main Content (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Card 1: Core Overview & Identity */}
            <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-gray-800">
                <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold">
                  1
                </span>
                Core Service Identity &amp; Meta
              </h2>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Service Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  URL Slug (/services/slug)
                </label>
                <div className="flex items-center rounded-[4px] border border-slate-300 dark:border-gray-700 bg-slate-100/60 dark:bg-[#18191D] overflow-hidden">
                  <span className="px-3 py-2 bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400 text-xs font-mono border-r border-slate-300 dark:border-gray-700 select-none">
                    /services/
                  </span>
                  <input
                    type="text"
                    value={form.slug}
                    readOnly
                    className="w-full px-3 py-2 bg-transparent text-xs text-slate-700 dark:text-gray-300 font-mono focus:outline-none cursor-not-allowed opacity-80"
                  />
                </div>
                <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-1">
                  Canonical URL route locked for SEO consistency.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Card Short Summary Description *
                </label>
                <Textarea
                  rows={3}
                  value={form.shortDesc}
                  onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6] leading-relaxed"
                  required
                />
              </div>
            </div>

            {/* Card 2: Deep Showcase & Rich Content */}
            <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-gray-800">
                <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold">
                  2
                </span>
                Detailed Showcase &amp; Rich Content
              </h2>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Details Hero Subtitle / Tagline
                </label>
                <input
                  type="text"
                  value={form.bannerSubtitle}
                  onChange={(e) => setForm({ ...form, bannerSubtitle: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1.5">
                  Comprehensive Service Overview *
                </label>
                <RichTextEditor
                  value={form.fullDesc}
                  onChange={(html) => setForm({ ...form, fullDesc: html })}
                  placeholder="Detail your engineering capabilities, architecture, client deliverables, and technical process..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1.5">
                  Technologies &amp; Frameworks Utilized
                </label>
                <TechnologyIconPicker
                  selected={form.techStack || []}
                  onChange={(icons) => setForm({ ...form, techStack: icons })}
                />
              </div>

              {/* Why Choose Okobiz points */}
              <div className="pt-2 border-t border-slate-100 dark:border-gray-800/80">
                <div className="flex items-center justify-between mb-2.5">
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-gray-300 flex items-center gap-1.5">
                      <HelpCircle size={14} className="text-[#0167D6]" /> &ldquo;Why Choose Okobiz&rdquo; Highlights
                    </label>
                    <p className="text-[11px] text-slate-500 dark:text-gray-400">
                      Key differentiators showcased on the public landing page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddWhyChoose}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-[#0167D6] bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 rounded-[4px] transition cursor-pointer"
                  >
                    <Plus size={13} /> Add Point
                  </button>
                </div>

                <div className="space-y-2.5">
                  {form.whyChooseUs.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2 p-3 bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 rounded-[4px]"
                    >
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Benefit title (e.g. 99.9% Uptime SLA)"
                          value={item.title}
                          onChange={(e) => handleWhyChooseChange(idx, "title", e.target.value)}
                          className="px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs font-semibold text-slate-900 dark:text-white"
                        />
                        <input
                          type="text"
                          placeholder="Short client explanation..."
                          value={item.desc}
                          onChange={(e) => handleWhyChooseChange(idx, "desc", e.target.value)}
                          className="sm:col-span-2 px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveWhyChoose(idx)}
                        className="p-1.5 text-slate-400 hover:text-red-500 transition cursor-pointer shrink-0"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <ServiceMediaSidebar
            form={form}
            setForm={setForm}
            bannerInputRef={bannerInputRef}
            uploadingBanner={uploadingBanner}
            handleBannerUpload={handleBannerUpload}
          />
        </div>
      )}

      {/* ------------------------------------------------------------------------ TAB 2: AMENITIES & OFFERINGS ------------------------------------------------------------------------ */}
      {activeTab === "amenities" && (
        <AmenitiesManager
          slug={form.slug}
          amenities={form.amenities}
          onChange={(newAmenities) => setForm((p) => ({ ...p, amenities: newAmenities }))}
          adMediaHighlights={form.adMediaHighlights}
          onAdMediaChange={(newHighlights) => setForm((p) => ({ ...p, adMediaHighlights: newHighlights }))}
          eventHighlights={form.eventHighlights}
          onEventHighlightsChange={(newHighlights) => setForm((p) => ({ ...p, eventHighlights: newHighlights }))}
        />
      )}

      {/* ------------------------------------------------------------------------ TAB 3: PRICING PACKAGES ------------------------------------------------------------------------ */}
      {activeTab === "pricing" && <ServicePricingTab form={form} setForm={setForm} />}
    </div>
  );
}
