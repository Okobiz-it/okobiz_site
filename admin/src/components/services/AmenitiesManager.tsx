"use client";

import React, { useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Tag,
  ImageIcon,
  Sparkles,
  Layers,
  UploadCloud,
  Loader2,
  ExternalLink,
  Film,
  Calendar,
  Info
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/toast";
import { getClientLink } from "@/lib/clientUrl";
import Link from "next/link";

export interface AmenityData {
  id: string;
  title: string;
  tagline?: string;
  description: string;
  image?: string;
  features: string[];
  pricingPlans: Array<{
    name: string;
    price: number;
    discountPrice?: number;
    period: string;
    badge?: string;
    description: string;
    features: string[];
    isPopular: boolean;
  }>;
  techStack?: string[];
}

interface AmenitiesManagerProps {
  slug: string;
  amenities: AmenityData[];
  onChange: (amenities: AmenityData[]) => void;
  adMediaHighlights?: Array<{
    title: string;
    category: string;
    videoUrl?: string;
    thumbnail?: string;
    description?: string;
  }>;
  onAdMediaChange?: (highlights: any[]) => void;
  eventHighlights?: Array<{
    title: string;
    type: string;
    image?: string;
    description?: string;
  }>;
  onEventHighlightsChange?: (highlights: any[]) => void;
}

export default function AmenitiesManager({
  slug,
  amenities = [],
  onChange,
  adMediaHighlights = [],
  onAdMediaChange,
  eventHighlights = [],
  onEventHighlightsChange
}: AmenitiesManagerProps) {
  // Amenity Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draft, setDraft] = useState<{
    id: string;
    title: string;
    tagline: string;
    description: string;
    image: string;
    featuresText: string;
    techStackText: string;
    pricingPlans: Array<{
      name: string;
      price: number;
      discountPrice?: number;
      period: string;
      badge?: string;
      description: string;
      featuresText: string;
      isPopular: boolean;
    }>;
  }>({
    id: "",
    title: "",
    tagline: "",
    description: "",
    image: "",
    featuresText: "",
    techStackText: "",
    pricingPlans: []
  });

  const [uploadingImage, setUploadingImage] = useState(false);

  // Sub-modal for Amenity Pricing Plan
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanIdx, setEditingPlanIdx] = useState<number | null>(null);
  const [planDraft, setPlanDraft] = useState<{
    name: string;
    price: number;
    discountPrice?: number;
    period: string;
    badge?: string;
    description: string;
    featuresText: string;
    isPopular: boolean;
  }>({
    name: "",
    price: 25000,
    discountPrice: 20000,
    period: "One-Time Setup",
    badge: "Standard",
    description: "",
    featuresText: "",
    isPopular: false
  });

  // Open modal for adding amenity
  const handleOpenAdd = () => {
    setDraft({
      id: `amenity-${Date.now()}`,
      title: "",
      tagline: "",
      description: "",
      image: "/assets/website-app-DOXr3sR7.webp",
      featuresText: "Custom UI/UX Architecture\nSEO & Mobile Optimization\n1 Month Maintenance",
      techStackText: "React, Next.js, Tailwind CSS",
      pricingPlans: [
        {
          name: "Standard Package",
          price: 25000,
          discountPrice: 20000,
          period: "One-Time Setup",
          badge: "Standard",
          description: "Full setup and turnkey deployment.",
          featuresText: "Core Setup\nResponsive Layout\nSEO Ready\n1 Month Support",
          isPopular: true
        }
      ]
    });
    setEditingIndex(null);
    setIsModalOpen(true);
  };

  // Open modal for editing amenity
  const handleOpenEdit = (idx: number) => {
    const item = amenities[idx];
    setDraft({
      id: item.id || `amenity-${idx}`,
      title: item.title || "",
      tagline: item.tagline || "",
      description: item.description || "",
      image: item.image || "",
      featuresText: Array.isArray(item.features) ? item.features.join("\n") : "",
      techStackText: Array.isArray(item.techStack) ? item.techStack.join(", ") : "",
      pricingPlans: Array.isArray(item.pricingPlans)
        ? item.pricingPlans.map((p) => ({
            name: p.name || "",
            price: p.price || 0,
            discountPrice: p.discountPrice || 0,
            period: p.period || "One-Time Setup",
            badge: p.badge || "",
            description: p.description || "",
            featuresText: Array.isArray(p.features) ? p.features.join("\n") : "",
            isPopular: Boolean(p.isPopular)
          }))
        : []
    });
    setEditingIndex(idx);
    setIsModalOpen(true);
  };

  const handleSaveDraft = () => {
    if (!draft.title.trim()) {
      toast.error("Please enter an amenity title");
      return;
    }

    const cleanId = draft.id || draft.title.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const newAmenity: AmenityData = {
      id: cleanId,
      title: draft.title.trim(),
      tagline: draft.tagline.trim(),
      description: draft.description.trim(),
      image: draft.image.trim() || "/assets/website-app-DOXr3sR7.webp",
      features: draft.featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
      techStack: draft.techStackText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      pricingPlans: draft.pricingPlans.map((p) => ({
        name: p.name.trim() || "Standard Plan",
        price: Number(p.price) || 0,
        discountPrice: Number(p.discountPrice) || 0,
        period: p.period?.trim() || "One-Time Setup",
        badge: p.badge?.trim() || "",
        description: p.description?.trim() || "",
        features: p.featuresText
          .split("\n")
          .map((f) => f.trim())
          .filter(Boolean),
        isPopular: Boolean(p.isPopular)
      }))
    };

    const nextList = [...amenities];
    if (editingIndex !== null && editingIndex >= 0) {
      nextList[editingIndex] = newAmenity;
    } else {
      nextList.push(newAmenity);
    }

    onChange(nextList);
    setIsModalOpen(false);
    toast.success("Amenity saved!");
  };

  const handleRemoveAmenity = (idx: number) => {
    if (!confirm("Are you sure you want to remove this amenity?")) return;
    onChange(amenities.filter((_, i) => i !== idx));
  };

  const handleImageUpload = async (file: File) => {
    if (!file) return;
    setUploadingImage(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.url) {
        setDraft((prev) => ({ ...prev, image: data.url }));
        toast.success("Image uploaded!");
      }
    } catch (err: any) {
      toast.error("Upload error: " + err.message);
    } finally {
      setUploadingImage(false);
    }
  };

  // Sub-plan handlers
  const handleOpenAddPlan = () => {
    setPlanDraft({
      name: `Tier #${draft.pricingPlans.length + 1}`,
      price: 30000,
      discountPrice: 25000,
      period: "One-Time Setup",
      badge: "Standard",
      description: "Complete solution tier.",
      featuresText: "Full Feature Set\nResponsive Design\nSetup & Integration",
      isPopular: false
    });
    setEditingPlanIdx(null);
    setPlanModalOpen(true);
  };

  const handleSavePlanDraft = () => {
    if (!planDraft.name.trim()) {
      toast.error("Package name is required");
      return;
    }
    const plansCopy = [...draft.pricingPlans];
    if (editingPlanIdx !== null && editingPlanIdx >= 0) {
      plansCopy[editingPlanIdx] = planDraft;
    } else {
      plansCopy.push(planDraft);
    }
    setDraft((p) => ({ ...p, pricingPlans: plansCopy }));
    setPlanModalOpen(false);
  };

  // ─────────────────────────────────────────────────────────────
  // AD MEDIA SPECIAL VIEW
  // ─────────────────────────────────────────────────────────────
  if (slug === "ad-media") {
    return (
      <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-gray-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Film className="text-[#0167D6]" size={16} />
              TVC &amp; OVC Video Showcases ({adMediaHighlights.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Manage your commercial reels, television commercials, and motion graphics showcase cards.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onAdMediaChange) {
                onAdMediaChange([
                  ...adMediaHighlights,
                  {
                    title: "New Video Commercial",
                    category: "Digital OVC",
                    videoUrl: "",
                    thumbnail: "/assets/website-app-DOXr3sR7.webp",
                    description: "High-impact video commercial tailored for social and digital distribution."
                  }
                ]);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold transition cursor-pointer"
          >
            <Plus size={14} /> Add Video Showcase
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adMediaHighlights.map((item, idx) => (
            <div
              key={idx}
              className="p-4 bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 rounded-[4px] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-[#0167D6] rounded">
                  Reel #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (onAdMediaChange) {
                      onAdMediaChange(adMediaHighlights.filter((_, i) => i !== idx));
                    }
                  }}
                  className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    if (onAdMediaChange) {
                      const copy = [...adMediaHighlights];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      onAdMediaChange(copy);
                    }
                  }}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                  placeholder="e.g. Broadcast TV Commercial"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Category / Tag
                  </label>
                  <input
                    type="text"
                    value={item.category}
                    onChange={(e) => {
                      if (onAdMediaChange) {
                        const copy = [...adMediaHighlights];
                        copy[idx] = { ...copy[idx], category: e.target.value };
                        onAdMediaChange(copy);
                      }
                    }}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                    placeholder="TVC, OVC, 3D Animation"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Video or YouTube URL
                  </label>
                  <input
                    type="text"
                    value={item.videoUrl || ""}
                    onChange={(e) => {
                      if (onAdMediaChange) {
                        const copy = [...adMediaHighlights];
                        copy[idx] = { ...copy[idx], videoUrl: e.target.value };
                        onAdMediaChange(copy);
                      }
                    }}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={item.description || ""}
                  onChange={(e) => {
                    if (onAdMediaChange) {
                      const copy = [...adMediaHighlights];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      onAdMediaChange(copy);
                    }
                  }}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                  placeholder="Cinematic camera work, scriptwriting..."
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // EVENT MANAGEMENT SPECIAL VIEW
  // ─────────────────────────────────────────────────────────────
  if (slug === "event-management") {
    return (
      <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-gray-800">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Calendar className="text-[#0167D6]" size={16} />
              Event Productions &amp; Highlights ({eventHighlights.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
              Highlight past corporate summits, product launches, galas, and stage productions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onEventHighlightsChange) {
                onEventHighlightsChange([
                  ...eventHighlights,
                  {
                    title: "Corporate Tech Summit",
                    type: "Corporate Summit",
                    image: "/assets/website-app-DOXr3sR7.webp",
                    description: "End-to-end production with LED video walls, soundstage, and badging."
                  }
                ]);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold transition cursor-pointer"
          >
            <Plus size={14} /> Add Event Highlight
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {eventHighlights.map((item, idx) => (
            <div
              key={idx}
              className="p-4 bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 rounded-[4px] space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-[#0167D6] rounded">
                  Event #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (onEventHighlightsChange) {
                      onEventHighlightsChange(eventHighlights.filter((_, i) => i !== idx));
                    }
                  }}
                  className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Event Title
                </label>
                <input
                  type="text"
                  value={item.title}
                  onChange={(e) => {
                    if (onEventHighlightsChange) {
                      const copy = [...eventHighlights];
                      copy[idx] = { ...copy[idx], title: e.target.value };
                      onEventHighlightsChange(copy);
                    }
                  }}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                  placeholder="e.g. National FinTech Summit 2026"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Event Type / Format
                  </label>
                  <input
                    type="text"
                    value={item.type}
                    onChange={(e) => {
                      if (onEventHighlightsChange) {
                        const copy = [...eventHighlights];
                        copy[idx] = { ...copy[idx], type: e.target.value };
                        onEventHighlightsChange(copy);
                      }
                    }}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                    placeholder="Corporate Summit, Gala Night"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Photo URL
                  </label>
                  <input
                    type="text"
                    value={item.image || ""}
                    onChange={(e) => {
                      if (onEventHighlightsChange) {
                        const copy = [...eventHighlights];
                        copy[idx] = { ...copy[idx], image: e.target.value };
                        onEventHighlightsChange(copy);
                      }
                    }}
                    className="w-full px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                    placeholder="/assets/..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={item.description || ""}
                  onChange={(e) => {
                    if (onEventHighlightsChange) {
                      const copy = [...eventHighlights];
                      copy[idx] = { ...copy[idx], description: e.target.value };
                      onEventHighlightsChange(copy);
                    }
                  }}
                  className="w-full px-3 py-1.5 bg-white dark:bg-[#131417] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                  placeholder="High drama reveal, 500+ guests..."
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // BUSINESS SOFTWARE SPECIAL VIEW
  // ─────────────────────────────────────────────────────────────
  if (slug === "business-software") {
    return (
      <div className="bg-white dark:bg-[#131417] p-8 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-[4px] bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Layers size={24} />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Turnkey Software Catalog &amp; SaaS Products
            </h3>
            <p className="text-xs text-slate-600 dark:text-gray-300 mt-1 leading-relaxed max-w-2xl">
              The <strong>Business Software</strong> landing page automatically renders all active SaaS products and systems (e.g. PharmaCare ERP, RestoMaster POS, ShopFlow Retail) configured in the <strong>Finished Products</strong> section.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-[4px] bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
              <Info size={14} className="text-[#0167D6]" />
              Manage Software Products, Live Demos &amp; Tier Pricing
            </p>
            <p className="text-[11px] text-slate-500 dark:text-gray-400">
              Create, edit, or configure live demo URLs, screenshots, and package tiers for each software system.
            </p>
          </div>
          <Link
            href="/dashboard/products"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold shrink-0 transition"
          >
            <span>Open Products Manager</span>
            <ExternalLink size={13} />
          </Link>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // DEFAULT: AMENITIES LIST FOR WEB DEV, APP DEV, DIGITAL MARKETING
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-gray-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="text-[#0167D6]" size={16} />
            Service Amenities &amp; Solution Offerings ({amenities.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
            Each amenity features its own dedicated showcase block, photo, feature breakdown, and pricing plans on the client landing page.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold shadow-xs transition cursor-pointer"
        >
          <Plus size={14} /> Add New Amenity
        </button>
      </div>

      {/* Amenities Grid */}
      {amenities.length === 0 ? (
        <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-gray-800 rounded-[4px]">
          <Layers className="mx-auto text-slate-300 dark:text-gray-600 mb-2" size={32} />
          <p className="text-xs font-semibold text-slate-600 dark:text-gray-300">No amenities configured yet</p>
          <p className="text-[11px] text-slate-400 dark:text-gray-500 mt-1 mb-4">
            Add amenities such as E-Commerce, Travel &amp; Booking, or Custom Portals to build a rich landing page.
          </p>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="px-3.5 py-1.5 rounded-[4px] bg-[#0167D6] text-white text-xs font-bold hover:bg-blue-600 transition"
          >
            Add First Amenity
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {amenities.map((item, idx) => {
            const plansCount = Array.isArray(item.pricingPlans) ? item.pricingPlans.length : 0;
            const featuresCount = Array.isArray(item.features) ? item.features.length : 0;

            return (
              <div
                key={item.id || idx}
                className="bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 rounded-[4px] overflow-hidden flex flex-col justify-between group hover:border-[#0167D6] transition"
              >
                {/* Photo Preview */}
                <div className="h-36 w-full bg-slate-200 dark:bg-black relative overflow-hidden">
                  <img
                    src={item.image || "/assets/website-app-DOXr3sR7.webp"}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute top-2 left-2 flex items-center gap-1">
                    <span className="px-2 py-0.5 rounded bg-black/70 text-white text-[10px] font-bold">
                      #{idx + 1}
                    </span>
                    {plansCount > 0 && (
                      <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                        {plansCount} {plansCount === 1 ? "PLAN" : "PLANS"}
                      </span>
                    )}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 flex-1 space-y-1.5">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                    {item.title}
                  </h4>
                  {item.tagline && (
                    <p className="text-[11px] font-semibold text-[#0167D6] dark:text-[#3368B2] line-clamp-1">
                      {item.tagline}
                    </p>
                  )}
                  <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  <div className="pt-2 flex items-center gap-3 text-[11px] text-slate-500 dark:text-gray-400">
                    <span>{featuresCount} features</span>
                    <span>•</span>
                    <span>{item.techStack?.length || 0} tech tags</span>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="p-3 bg-white dark:bg-[#131417] border-t border-slate-200 dark:border-gray-800 flex items-center justify-between gap-2">
                  <a
                    href={getClientLink(`/services/${slug}/${item.id || item.title.toLowerCase().replace(/[^a-z0-9]/g, "-")}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0167D6] hover:underline"
                  >
                    <span>View Page</span>
                    <ExternalLink size={11} />
                  </a>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(idx)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 dark:bg-white/5 hover:bg-[#0167D6] hover:text-white text-xs font-semibold text-slate-700 dark:text-gray-300 transition cursor-pointer"
                    >
                      <Edit2 size={12} />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveAmenity(idx)}
                      className="p-1 text-slate-400 hover:text-red-500 transition cursor-pointer"
                      title="Remove Amenity"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          AMENITY EDIT / ADD MODAL
         ───────────────────────────────────────────────────────────── */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-50 duration-150 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-lg shadow-2xl flex flex-col max-h-[92vh] cursor-default overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#0167D6]" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  {editingIndex !== null ? "Edit Amenity Offering" : "Add Amenity Offering"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-white transition"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Amenity Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. E-Commerce Website"
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Tagline / Subtitle
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. High-Converting Online Stores"
                    value={draft.tagline}
                    onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                  />
                </div>
              </div>

              {/* URL Slug for this Category Landing Page */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Dedicated Landing Page URL Slug (/services/{slug}/<strong>category-slug</strong>) *
                </label>
                <div className="flex items-center gap-2">
                  <div className="flex items-center flex-1 rounded border border-slate-300 dark:border-gray-700 bg-slate-50 dark:bg-[#18191D] overflow-hidden">
                    <span className="px-3 py-2 bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400 text-xs font-mono select-none border-r border-slate-300 dark:border-gray-700">
                      /services/{slug}/
                    </span>
                    <input
                      type="text"
                      placeholder="e-commerce"
                      value={draft.id}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")
                        })
                      }
                      className="w-full px-3 py-2 bg-transparent text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                      required
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        id: draft.title.toLowerCase().replace(/[^a-z0-9]/g, "-")
                      })
                    }
                    className="px-3 py-2 bg-slate-100 dark:bg-gray-800 text-xs font-medium rounded hover:bg-slate-200 dark:hover:bg-gray-700 transition cursor-pointer"
                  >
                    Auto
                  </button>
                </div>
                {draft.id && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                    <Check size={12} /> Live Landing Page: /services/{slug}/{draft.id}
                  </p>
                )}
              </div>

              {/* Image URL & Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Amenity Showcase Photo
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="/assets/website-app-DOXr3sR7.webp or https://..."
                    value={draft.image}
                    onChange={(e) => setDraft({ ...draft, image: e.target.value })}
                    className="flex-1 px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 rounded text-xs font-bold cursor-pointer transition text-slate-700 dark:text-gray-200">
                    {uploadingImage ? <Loader2 size={13} className="animate-spin" /> : <UploadCloud size={14} />}
                    <span>{uploadingImage ? "Uploading..." : "Upload File"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                    />
                  </label>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Full Amenity Description
                </label>
                <Textarea
                  rows={3}
                  placeholder="Describe what makes this solution unique, its checkout flows, architecture, or features..."
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                />
              </div>

              {/* Features & Tech */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Features (1 per line)
                  </label>
                  <Textarea
                    rows={4}
                    placeholder="Multi-Gateway Checkout&#10;Inventory Sync&#10;Speed Optimized"
                    value={draft.featuresText}
                    onChange={(e) => setDraft({ ...draft, featuresText: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Technologies (comma separated)
                  </label>
                  <Textarea
                    rows={4}
                    placeholder="Next.js, React, Node.js, Tailwind CSS, MongoDB"
                    value={draft.techStackText}
                    onChange={(e) => setDraft({ ...draft, techStackText: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs font-mono text-slate-900 dark:text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Amenity-Specific Pricing Plans */}
              <div className="pt-3 border-t border-slate-200 dark:border-gray-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Tag size={13} className="text-[#0167D6]" /> Amenity Pricing Tiers ({draft.pricingPlans.length})
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-gray-400">
                      Solution-specific tiers shown directly inside this amenity block on the client landing page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenAddPlan}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/30 text-[#0167D6] dark:text-blue-300 rounded text-xs font-bold cursor-pointer"
                  >
                    <Plus size={13} /> Add Tier
                  </button>
                </div>

                <div className="space-y-2">
                  {draft.pricingPlans.map((plan, pIdx) => (
                    <div
                      key={pIdx}
                      className="p-3 bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 rounded flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="font-bold text-slate-900 dark:text-white">{plan.name}</span>
                        <span className="ml-2 font-mono font-bold text-[#0167D6]">
                          ৳ {Number(plan.price).toLocaleString("en-IN")}
                        </span>
                        {plan.isPopular && (
                          <span className="ml-2 px-1.5 py-0.2 rounded bg-amber-500 text-white text-[9px] font-bold">
                            POPULAR
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPlanDraft({ ...plan });
                            setEditingPlanIdx(pIdx);
                            setPlanModalOpen(true);
                          }}
                          className="text-slate-500 hover:text-[#0167D6] p-1 cursor-pointer"
                        >
                          <Edit2 size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDraft((p) => ({
                              ...p,
                              pricingPlans: p.pricingPlans.filter((_, i) => i !== pIdx)
                            }));
                          }}
                          className="text-slate-400 hover:text-red-500 p-1 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-[#101114]">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-700 text-xs font-semibold text-slate-700 dark:text-gray-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="px-4 py-2 rounded bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                Save Amenity
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          SUB-MODAL FOR AMENITY PRICING PLAN
         ───────────────────────────────────────────────────────────── */}
      {planModalOpen && (
        <div
          onClick={() => setPlanModalOpen(false)}
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in-50 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-lg shadow-2xl p-5 space-y-3 cursor-default"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-gray-800">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                {editingPlanIdx !== null ? "Edit Plan Tier" : "Add Plan Tier"}
              </h4>
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Plan Name
                </label>
                <input
                  type="text"
                  value={planDraft.name}
                  onChange={(e) => setPlanDraft({ ...planDraft, name: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                  placeholder="Starter, Pro"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Billing Cycle
                </label>
                <input
                  type="text"
                  value={planDraft.period}
                  onChange={(e) => setPlanDraft({ ...planDraft, period: e.target.value })}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white"
                  placeholder="One-Time Setup"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Price (BDT)
                </label>
                <input
                  type="number"
                  value={planDraft.price || ""}
                  onChange={(e) => setPlanDraft({ ...planDraft, price: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white font-mono font-bold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                  Strike Price (Optional)
                </label>
                <input
                  type="number"
                  value={planDraft.discountPrice || ""}
                  onChange={(e) => setPlanDraft({ ...planDraft, discountPrice: Number(e.target.value) || 0 })}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs text-slate-900 dark:text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-gray-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planDraft.isPopular}
                  onChange={(e) => setPlanDraft({ ...planDraft, isPopular: e.target.checked })}
                  className="rounded text-[#0167D6]"
                />
                <span>Highlight as Popular / Recommended</span>
              </label>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 dark:text-gray-300 mb-1">
                Features (1 per line)
              </label>
              <Textarea
                rows={3}
                value={planDraft.featuresText}
                onChange={(e) => setPlanDraft({ ...planDraft, featuresText: e.target.value })}
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded text-xs font-mono text-slate-900 dark:text-white"
                placeholder="Feature 1&#10;Feature 2"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-gray-800">
              <button
                type="button"
                onClick={() => setPlanModalOpen(false)}
                className="px-3 py-1.5 rounded bg-slate-100 dark:bg-gray-800 text-xs font-semibold text-slate-700 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSavePlanDraft}
                className="px-3 py-1.5 rounded bg-[#0167D6] text-white text-xs font-bold"
              >
                Save Tier
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
