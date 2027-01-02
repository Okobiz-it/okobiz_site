"use client";

import React, { useState } from "react";
import {
  Plus, Edit2, Trash2, X, Check, Tag, ImageIcon, Sparkles, Layers,
  UploadCloud, Loader2, ExternalLink, Film, Calendar, Info,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/utils/toast";
import { confirmAction } from "@/lib/utils/confirm";
import { getClientLink } from "@/lib/utils/clientUrl";
import Link from "next/link";
import { ServiceSpecialHighlights } from "./ServiceSpecialHighlights";
import { AmenityModals } from "./AmenityModals";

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

  const handleRemoveAmenity = async (idx: number) => {
    const ok = await confirmAction({
      title: "Remove Amenity",
      description: "Are you sure you want to remove this amenity?",
      confirmLabel: "Remove",
      variant: "danger",
    });
    if (!ok) return;
    onChange(amenities.filter((_, i) => i !== idx));
    toast.warning("Amenity removed");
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

  // ---
  // AD MEDIA SPECIAL VIEW
  // ---
  if (slug === "ad-media" || slug === "event-management") {
    return (
      <ServiceSpecialHighlights
        slug={slug}
        adMediaHighlights={adMediaHighlights}
        onAdMediaChange={onAdMediaChange}
        eventHighlights={eventHighlights}
        onEventHighlightsChange={onEventHighlightsChange}
      />
    );
  }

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

  // ---
  // DEFAULT: AMENITIES LIST FOR WEB DEV, APP DEV, DIGITAL MARKETING
  // ---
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

      <AmenityModals
        slug={slug}
        isModalOpen={isModalOpen}
        setIsModalOpen={setIsModalOpen}
        editingIndex={editingIndex}
        draft={draft}
        setDraft={setDraft}
        uploadingImage={uploadingImage}
        handleImageUpload={handleImageUpload}
        handleOpenAddPlan={handleOpenAddPlan}
        handleSaveDraft={handleSaveDraft}
        planModalOpen={planModalOpen}
        setPlanModalOpen={setPlanModalOpen}
        editingPlanIdx={editingPlanIdx}
        setEditingPlanIdx={setEditingPlanIdx}
        planDraft={planDraft}
        setPlanDraft={setPlanDraft}
        handleSavePlanDraft={handleSavePlanDraft}
      />
    </div>
  );
}
