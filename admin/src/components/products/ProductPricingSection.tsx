"use client";

import React, { useState } from "react";
import { DollarSign, Plus, Edit2, Trash, Trash2, Tag, Star, Check, X } from "lucide-react";
import { toast } from "@/lib/utils/toast";
import { Textarea } from "@/components/ui/textarea";
import type { ProductFormState, PricingPlanForm } from "./types";

interface ProductPricingSectionProps {
  form: ProductFormState;
  setForm: React.Dispatch<React.SetStateAction<ProductFormState>>;
}

export function ProductPricingSection({ form, setForm }: ProductPricingSectionProps) {
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlanIndex, setEditingPlanIndex] = useState<number | null>(null);
  const [planDraft, setPlanDraft] = useState<PricingPlanForm>({
    name: "",
    price: 0,
    period: "/month",
    discountPrice: 0,
    badge: "",
    description: "",
    featuresText: "",
    isPopular: false,
  });

  const handleOpenAddPlan = () => {
    setPlanDraft({
      name: `Tier ${form.pricingPlans.length + 1}`,
      price: 15000,
      discountPrice: 0,
      period: "/month",
      badge: "",
      description: "",
      featuresText: "Core SaaS Module\nCloud Database Setup\nEmail & Chat Support",
      isPopular: false,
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
      toast.error("Please provide a plan name");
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

  const removePricingPlan = (index: number) => {
    setForm((prev) => ({
      ...prev,
      pricingPlans: prev.pricingPlans.filter((_, i) => i !== index),
    }));
  };

  return (
    <>
          {/* Card 3: Pricing Plans & Turn-Key Packages */}
          <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold">
                  3
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <DollarSign className="text-[#0167D6]" size={15} /> Pricing Packages &amp; Plans ({form.pricingPlans.length})
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-gray-400">
                    Define license fees, setup costs, or subscription plans for this software product.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenAddPlan}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <Plus size={14} /> Add Tier Plan
              </button>
            </div>

            {/* Lean Pricing Plans Cards */}
            {form.pricingPlans.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-gray-800 rounded-[4px]">
                <Tag className="mx-auto text-slate-300 dark:text-gray-600 mb-2" size={32} />
                <p className="text-xs font-semibold text-slate-600 dark:text-gray-300">No pricing plans defined yet</p>
                <button
                  type="button"
                  onClick={handleOpenAddPlan}
                  className="mt-3 px-3 py-1.5 bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold rounded-[4px] cursor-pointer shadow-xs"
                >
                  Add Starter Plan
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {form.pricingPlans.map((plan, idx) => {
                  const featuresCount = plan.featuresText
                    ? plan.featuresText.split("\n").filter((f) => f.trim().length > 0).length
                    : 0;

                  return (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-[4px] border flex flex-col justify-between transition shadow-2xs ${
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
                          <div className="flex items-center gap-1">
                            {plan.badge && (
                              <span className="px-2 py-0.5 rounded-[3px] bg-purple-600 text-white text-white-always text-[9.5px] font-bold">
                                {plan.badge}
                              </span>
                            )}
                            {plan.isPopular && (
                              <span className="px-2 py-0.5 rounded-[3px] bg-amber-500 text-white text-white-always text-[9.5px] font-bold">
                                POPULAR
                              </span>
                            )}
                          </div>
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
                          <p className="text-[11px] text-slate-500 dark:text-gray-400 line-clamp-1">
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
                          title="Edit Package"
                        >
                          <Edit2 size={12} />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removePricingPlan(idx)}
                          className="p-1 rounded-[4px] text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
                          title="Delete Package"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pricing Plan Edit / Add Modal */}
            {isPlanModalOpen && (
              <div
                onClick={() => setIsPlanModalOpen(false)}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-50 duration-150 cursor-pointer"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-lg shadow-2xl flex flex-col max-h-[90vh] cursor-default overflow-hidden"
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-5 h-5 text-[#0167D6]" />
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                        {editingPlanIndex !== null ? "Edit Plan Tier" : "Add Plan Tier"}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsPlanModalOpen(false)}
                      className="p-1.5 rounded-[4px] text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-800 transition cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-5 space-y-3.5 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                          Plan Name <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Starter, Pro, Enterprise"
                          value={planDraft.name}
                          onChange={(e) => setPlanDraft({ ...planDraft, name: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                          required
                          autoFocus
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                          Billing Cycle / Duration
                        </label>
                        <input
                          type="text"
                          placeholder="One-Time Setup, /month, /year"
                          value={planDraft.period}
                          onChange={(e) => setPlanDraft({ ...planDraft, period: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                          Price (BDT) <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          placeholder="15000"
                          value={planDraft.price || ""}
                          onChange={(e) => setPlanDraft({ ...planDraft, price: Number(e.target.value) || 0 })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:border-[#0167D6]"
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
                          placeholder="e.g. 20000"
                          value={planDraft.discountPrice || ""}
                          onChange={(e) => setPlanDraft({ ...planDraft, discountPrice: Number(e.target.value) || 0 })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#0167D6]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                          Badge Tag Text (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Best Value, Recommended"
                          value={planDraft.badge || ""}
                          onChange={(e) => setPlanDraft({ ...planDraft, badge: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                        />
                      </div>

                      <div className="flex items-center pt-5">
                        <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-gray-300 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={Boolean(planDraft.isPopular)}
                            onChange={(e) => setPlanDraft({ ...planDraft, isPopular: e.target.checked })}
                            className="rounded text-[#0167D6] focus:ring-0"
                          />
                          <span>Highlight as &ldquo;POPULAR&rdquo; Tier</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                        Short Plan Summary
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Target audience or package overview"
                        value={planDraft.description || ""}
                        onChange={(e) => setPlanDraft({ ...planDraft, description: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                        Included Features (1 per line)
                      </label>
                      <Textarea
                        rows={3}
                        placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                        value={planDraft.featuresText}
                        onChange={(e) => setPlanDraft({ ...planDraft, featuresText: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-[#0167D6]"
                      />
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-[#101114]">
                    <button
                      type="button"
                      onClick={() => setIsPlanModalOpen(false)}
                      className="px-4 py-2 rounded-[4px] bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-700 text-xs font-semibold text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePlanDraft}
                      className="px-4 py-2 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold cursor-pointer shadow-xs"
                    >
                      Save Plan
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
    </>
  );
}
