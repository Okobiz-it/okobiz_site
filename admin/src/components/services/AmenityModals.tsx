"use client";

import React from "react";
import { Sparkles, X, Plus, Edit2, Trash, Check, Loader2, UploadCloud, Tag, Trash2 } from "lucide-react";
import { MediaShowcase } from "@/components/MediaShowcase";
import { Textarea } from "@/components/ui/textarea";
import TechnologyIconPicker from "@/components/TechnologyIconPicker";

interface AmenityModalsProps {
  slug: string;
  isModalOpen: boolean;
  setIsModalOpen: (v: boolean) => void;
  editingIndex: number | null;
  draft: any;
  setDraft: React.Dispatch<React.SetStateAction<any>>;
  uploadingImage: boolean;
  handleImageUpload: (file: File) => void;
  handleOpenAddPlan: () => void;
  handleSaveDraft: () => void;
  planModalOpen: boolean;
  setPlanModalOpen: (v: boolean) => void;
  editingPlanIdx: number | null;
  setEditingPlanIdx: React.Dispatch<React.SetStateAction<number | null>>;
  planDraft: any;
  setPlanDraft: React.Dispatch<React.SetStateAction<any>>;
  handleSavePlanDraft: () => void;
}

export function AmenityModals({
  slug,
  isModalOpen,
  setIsModalOpen,
  editingIndex,
  draft,
  setDraft,
  uploadingImage,
  handleImageUpload,
  handleOpenAddPlan,
  handleSaveDraft,
  planModalOpen,
  setPlanModalOpen,
  editingPlanIdx,
  setEditingPlanIdx,
  planDraft,
  setPlanDraft,
  handleSavePlanDraft,
}: AmenityModalsProps) {
  return (
    <>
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
                  {draft.pricingPlans.map((plan: any, pIdx: number) => (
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
                            setDraft((p: any) => ({
                              ...p,
                              pricingPlans: p.pricingPlans.filter((_: any, i: number) => i !== pIdx)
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

      {/* ---
          SUB-MODAL FOR AMENITY PRICING PLAN
         --- */}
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
    </>
  );
}
