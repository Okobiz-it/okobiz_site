"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Server,
  ArrowLeft,
  Save,
  Loader2,
  UploadCloud,
  ImageIcon,
  Plus,
  Trash2,
  Sparkles,
  Layers,
  HelpCircle,
  Tag,
  ExternalLink,
  Video,
  Play,
  CheckCircle2,
  Check,
  X,
  Edit2,
  Eye,
  EyeOff,
  Film,
  Calendar,
  Settings,
  AlertCircle
} from "lucide-react";
import RichTextEditor from "@/components/RichTextEditor";
import TechnologyIconPicker from "@/components/TechnologyIconPicker";
import { isYouTubeUrl, getYouTubeThumbnailUrl } from "@/lib/youtube";
import { createSlug } from "@/lib/slug";
import { toast } from "@/lib/toast";
import { Textarea } from "@/components/ui/textarea";
import { MediaShowcase } from "@/components/MediaShowcase";
import { getClientLink } from "@/lib/clientUrl";
import AmenitiesManager, { AmenityData } from "./AmenitiesManager";

export interface WhyChooseItem {
  title: string;
  desc: string;
}

export interface PricingPlanForm {
  name: string;
  price: number;
  discountPrice?: number;
  period?: string;
  badge?: string;
  description?: string;
  featuresText: string;
  isPopular?: boolean;
}

export interface ServiceFormData {
  _id?: string;
  title: string;
  slug: string;
  isActive: boolean;
  image: string;
  thumbnail: string;
  mediaType: "image" | "video";
  images: string[];
  video: string;
  videoThumbnail: string;
  youtubeUrl: string;
  bannerImage: string;
  bannerSubtitle: string;
  shortDesc: string;
  fullDesc: string;
  featuresText: string;
  whyChooseUs: WhyChooseItem[];
  techStackText: string;
  techStack: string[];
  pricingPlans: PricingPlanForm[];
  amenities: AmenityData[];
  adMediaHighlights: any[];
  eventHighlights: any[];
  order: number;
}

const DEFAULT_FORM: ServiceFormData = {
  title: "",
  slug: "",
  isActive: true,
  image: "",
  thumbnail: "",
  mediaType: "image",
  images: [],
  video: "",
  videoThumbnail: "",
  youtubeUrl: "",
  bannerImage: "",
  bannerSubtitle: "",
  shortDesc: "",
  fullDesc: "",
  featuresText: "",
  whyChooseUs: [
    { title: "Expert Engineering Team", desc: "Highly skilled developers with deep domain specialization and proven delivery records." },
    { title: "Tailored Architecture", desc: "Custom designed to align with your exact business operations and conversion goals." }
  ],
  techStackText: "React, Next.js, TypeScript, Node.js, Tailwind CSS",
  techStack: ["React", "Next.js", "TypeScript", "Node.js", "Tailwind CSS"],
  pricingPlans: [
    {
      name: "Starter Package",
      price: 15000,
      discountPrice: 12000,
      period: "One-Time Setup",
      badge: "Standard",
      description: "Ideal for startups and growing businesses looking to establish a reliable foundation.",
      featuresText: "Core Setup & Integration\nResponsive Modern Layout\nOn-Page SEO Optimization\n1 Month Complimentary Maintenance",
      isPopular: false
    }
  ],
  amenities: [],
  adMediaHighlights: [],
  eventHighlights: [],
  order: 1
};

interface ServiceFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export function ServiceForm({ initialData, isEdit = true }: ServiceFormProps) {
  const router = useRouter();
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

  // ─────────────────────────────────────────────────────────────
  // PRICING PLANS MODAL
  // ─────────────────────────────────────────────────────────────
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlanIndex, setEditingPlanIndex] = useState<number | null>(null);
  const [planDraft, setPlanDraft] = useState<PricingPlanForm>({
    name: "",
    price: 0,
    period: "One-Time Setup",
    discountPrice: 0,
    description: "",
    featuresText: "",
    isPopular: false
  });

  const handleOpenAddPlan = () => {
    setPlanDraft({
      name: `Package #${form.pricingPlans.length + 1}`,
      price: 25000,
      period: "One-Time Setup",
      discountPrice: 20000,
      description: "Full suite service offering.",
      featuresText: "Priority Cloud Deployment\nDedicated Account Manager\n3 Months Maintenance",
      isPopular: false
    });
    setEditingPlanIndex(null);
    setIsPlanModalOpen(true);
  };

  const handleOpenEditPlan = (idx: number) => {
    setPlanDraft({ ...form.pricingPlans[idx] });
    setEditingPlanIndex(idx);
    setIsPlanModalOpen(true);
  };

  const handleSavePlanDraft = () => {
    if (!planDraft.name.trim()) {
      toast.error("Please provide a package name");
      return;
    }
    setForm((prev) => {
      const nextPlans = [...prev.pricingPlans];
      if (editingPlanIndex !== null && editingPlanIndex >= 0) {
        nextPlans[editingPlanIndex] = planDraft;
      } else {
        nextPlans.push(planDraft);
      }
      return { ...prev, pricingPlans: nextPlans };
    });
    setIsPlanModalOpen(false);
  };

  const handleRemovePricingPlan = (index: number) => {
    setForm((prev) => ({
      ...prev,
      pricingPlans: prev.pricingPlans.filter((_, i) => i !== index)
    }));
  };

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

  // ─────────────────────────────────────────────────────────────
  // SUBMISSION
  // ─────────────────────────────────────────────────────────────
  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Please enter a service title.");
      return;
    }

    setSaving(true);
    const toastId = toast.loading("Updating service landing page...");

    const activeVideo = form.youtubeUrl.trim() || form.video.trim();
    const ytThumb = form.youtubeUrl ? getYouTubeThumbnailUrl(form.youtubeUrl) || "" : "";
    const activeVideoThumb = form.videoThumbnail?.trim() || ytThumb;

    const primaryThumb = form.mediaType === "video" && activeVideoThumb
      ? activeVideoThumb
      : (form.thumbnail || form.image || form.images[0] || "");

    const payload = {
      _id: form._id,
      title: form.title.trim(),
      slug: form.slug.trim(),
      isActive: Boolean(form.isActive),
      image: primaryThumb,
      thumbnail: primaryThumb,
      mediaType: form.mediaType,
      images: form.images.length > 0 ? form.images : (primaryThumb ? [primaryThumb] : []),
      video: activeVideo,
      videoThumbnail: activeVideoThumb,
      bannerImage: form.bannerImage,
      bannerSubtitle: form.bannerSubtitle.trim(),
      shortDesc: form.shortDesc.trim(),
      fullDesc: form.fullDesc,
      features: form.featuresText.split("\n").map((f) => f.trim()).filter(Boolean),
      whyChooseUs: form.whyChooseUs.filter((w) => w.title.trim() || w.desc.trim()),
      techStack: form.techStack && form.techStack.length > 0
        ? form.techStack
        : form.techStackText.split(",").map((t) => t.trim()).filter(Boolean),
      pricingPlans: form.pricingPlans.map((p) => ({
        name: p.name.trim() || "Standard Plan",
        price: Number(p.price) || 0,
        discountPrice: Number(p.discountPrice) || 0,
        period: p.period?.trim() || "One-Time Setup",
        badge: p.badge?.trim() || "",
        description: p.description?.trim() || "",
        features: p.featuresText.split("\n").map((f) => f.trim()).filter(Boolean),
        isPopular: Boolean(p.isPopular)
      })),
      amenities: form.amenities,
      adMediaHighlights: form.adMediaHighlights,
      eventHighlights: form.eventHighlights,
      order: Number(form.order) || 1
    };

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
      {/* ════════════════════════ TOP ACTION BAR ════════════════════════ */}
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

      {/* ════════════════════════ TAB NAVIGATION ════════════════════════ */}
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

      {/* ════════════════════════ TAB 1: OVERVIEW & MEDIA ════════════════════════ */}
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

          {/* RIGHT COLUMN: Media & Publishing Controls (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Card A: Media Assets & Visual Showcase */}
            <div className="bg-white dark:bg-[#131417] p-5 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
              <MediaShowcase
                title="Front Thumbnail &amp; Media"
                mediaType={form.mediaType}
                onMediaTypeChange={(type) => setForm((prev) => ({ ...prev, mediaType: type }))}
                images={form.images}
                featuredImage={form.thumbnail || form.image}
                onImagesChange={(images, featuredImage) =>
                  setForm((prev) => ({ ...prev, images, thumbnail: featuredImage, image: featuredImage }))
                }
                video={form.video}
                youtubeUrl={form.youtubeUrl}
                videoThumbnail={form.videoThumbnail}
                onVideoChange={(updates) => setForm((prev) => ({ ...prev, ...updates }))}
              />

              {/* ── HERO BANNER BACKGROUND IMAGE ── */}
              <div className="pt-3 border-t border-slate-200 dark:border-gray-800 space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300">
                  Hero Banner Background Image (Wide)
                </label>

                {form.bannerImage ? (
                  <div className="relative group rounded overflow-hidden aspect-[21/9] bg-slate-900 border border-slate-200 dark:border-gray-800">
                    <img
                      src={form.bannerImage}
                      alt="Banner Background"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, bannerImage: "" }))}
                      className="absolute top-1.5 right-1.5 p-1 bg-red-600 text-white rounded opacity-0 group-hover:opacity-100 transition shadow"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ) : null}

                <input
                  ref={bannerInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleBannerUpload(e.target.files[0])}
                />
                <button
                  type="button"
                  onClick={() => bannerInputRef.current?.click()}
                  disabled={uploadingBanner}
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-800 dark:text-white text-xs font-bold rounded-[4px] cursor-pointer transition shadow-xs"
                >
                  {uploadingBanner ? <Loader2 size={13} className="animate-spin" /> : <UploadCloud size={14} />}
                  <span>{uploadingBanner ? "Uploading..." : form.bannerImage ? "Replace Hero Banner" : "Upload Hero Banner"}</span>
                </button>
              </div>
            </div>

            {/* Card B: Publishing & Organization Settings */}
            <div className="bg-white dark:bg-[#131417] p-5 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-200 dark:border-gray-800 flex items-center gap-2">
                <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold">
                  B
                </span>
                Publishing Settings
              </h2>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Display Order
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.order}
                  onChange={(e) => setForm((prev) => ({ ...prev, order: Number(e.target.value) || 1 }))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                />
              </div>

              {form.slug && (
                <div className="pt-2 border-t border-slate-100 dark:border-gray-800">
                  <a
                    href={getClientLink(`/services/${form.slug}`)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 px-3 rounded-[4px] bg-blue-50 dark:bg-blue-900/20 text-[#0167D6] dark:text-blue-300 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-100 transition"
                  >
                    <Eye size={13} /> View Live Service Page
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════ TAB 2: AMENITIES & OFFERINGS ════════════════════════ */}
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

      {/* ════════════════════════ TAB 3: PRICING PACKAGES ════════════════════════ */}
      {activeTab === "pricing" && (
        <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-gray-800">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="text-[#0167D6]" size={15} /> Overall Service Pricing Packages ({form.pricingPlans.length})
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-gray-400 mt-0.5">
                General pricing tiers displayed on this service&rsquo;s public landing page.
              </p>
            </div>
            <button
              type="button"
              onClick={handleOpenAddPlan}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold transition cursor-pointer shadow-xs"
            >
              <Plus size={14} /> Add Package Tier
            </button>
          </div>

          {form.pricingPlans.length === 0 ? (
            <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-gray-800 rounded-[4px]">
              <Tag className="mx-auto text-slate-300 dark:text-gray-600 mb-2" size={32} />
              <p className="text-xs font-semibold text-slate-600 dark:text-gray-300">No pricing packages added</p>
              <p className="text-[11px] text-slate-400 dark:text-gray-500 mt-1 mb-3">
                Clients will see the direct &ldquo;Request Custom Quote&rdquo; and &ldquo;Hire Us&rdquo; actions.
              </p>
              <button
                type="button"
                onClick={handleOpenAddPlan}
                className="px-3 py-1.5 rounded-[4px] bg-[#0167D6] text-white text-xs font-bold hover:bg-blue-600 cursor-pointer shadow-xs"
              >
                Add First Package
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {form.pricingPlans.map((plan, idx) => {
                const featuresCount = plan.featuresText
                  ? plan.featuresText.split("\n").filter((f) => f.trim().length > 0).length
                  : 0;

                return (
                  <div
                    key={idx}
                    className={`p-4 rounded-[4px] border flex flex-col justify-between transition shadow-2xs ${
                      plan.isPopular
                        ? "border-[#0167D6] bg-blue-50/25 dark:bg-blue-950/20 ring-1 ring-blue-500/30"
                        : "border-slate-200 dark:border-gray-800 bg-white dark:bg-[#15171B]"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider">
                          Tier #{idx + 1}
                        </span>
                        {plan.isPopular && (
                          <span className="px-2 py-0.5 rounded-[3px] bg-amber-500 text-white text-white-always text-[9.5px] font-bold">
                            POPULAR
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {plan.name || "Untitled Tier"}
                      </h4>

                      <div className="flex items-baseline gap-1.5">
                        <span className="text-base font-extrabold text-[#0167D6] font-mono">
                          ৳ {Number(plan.price || 0).toLocaleString("en-IN")}
                        </span>
                        {plan.discountPrice ? (
                          <span className="text-xs text-slate-400 line-through font-mono">
                            ৳ {Number(plan.discountPrice).toLocaleString("en-IN")}
                          </span>
                        ) : null}
                        {plan.period && (
                          <span className="text-[10.5px] text-slate-500 dark:text-gray-400 truncate">
                            ({plan.period})
                          </span>
                        )}
                      </div>

                      {plan.description && (
                        <p className="text-[11px] text-slate-500 dark:text-gray-400 line-clamp-2">
                          {plan.description}
                        </p>
                      )}

                      <div className="text-[11px] text-slate-600 dark:text-gray-400 font-medium pt-1 flex items-center gap-1.5">
                        <Check size={12} className="text-emerald-500" />
                        <span>{featuresCount} Features Listed</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-3 mt-3 border-t border-slate-100 dark:border-gray-800/80">
                      <button
                        type="button"
                        onClick={() => handleOpenEditPlan(idx)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-slate-100 dark:bg-white/5 hover:bg-[#0167D6] hover:text-white text-slate-700 dark:text-gray-300 dark:hover:text-white text-xs font-semibold border border-slate-200 dark:border-transparent transition cursor-pointer"
                      >
                        <Edit2 size={12} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemovePricingPlan(idx)}
                        className="p-1 rounded-[4px] text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Pricing Plan Modal */}
      {isPlanModalOpen && (
        <div
          onClick={() => setIsPlanModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-50 duration-150 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-lg shadow-2xl flex flex-col max-h-[90vh] cursor-default overflow-hidden"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-[#0167D6]" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  {editingPlanIndex !== null ? "Edit Package Tier" : "Add Package Tier"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(false)}
                className="p-1.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-3.5 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Package Name *
                  </label>
                  <input
                    type="text"
                    value={planDraft.name}
                    onChange={(e) => setPlanDraft({ ...planDraft, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                    required
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Billing Period / Cycle
                  </label>
                  <input
                    type="text"
                    value={planDraft.period}
                    onChange={(e) => setPlanDraft({ ...planDraft, period: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Price (BDT) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={planDraft.price || ""}
                    onChange={(e) => setPlanDraft({ ...planDraft, price: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:border-[#0167D6]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Regular / Strike Price (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={planDraft.discountPrice || ""}
                    onChange={(e) => setPlanDraft({ ...planDraft, discountPrice: Number(e.target.value) || 0 })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#0167D6]"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-gray-300 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={Boolean(planDraft.isPopular)}
                    onChange={(e) => setPlanDraft({ ...planDraft, isPopular: e.target.checked })}
                    className="rounded text-[#0167D6]"
                  />
                  <span>Highlight as &ldquo;POPULAR&rdquo; or Recommended Tier</span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Short Summary Description
                </label>
                <input
                  type="text"
                  value={planDraft.description || ""}
                  onChange={(e) => setPlanDraft({ ...planDraft, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Included Features (1 per line)
                </label>
                <Textarea
                  rows={3}
                  value={planDraft.featuresText}
                  onChange={(e) => setPlanDraft({ ...planDraft, featuresText: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#0167D6]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-[#101114]">
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(false)}
                className="px-4 py-2 rounded bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-700 text-xs font-semibold text-slate-700 dark:text-gray-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePlanDraft}
                className="px-4 py-2 rounded bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                Save Package
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
