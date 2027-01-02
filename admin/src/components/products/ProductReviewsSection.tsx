"use client";

import React, { useState } from "react";
import { Quote, Plus, Edit2, Trash, Trash2, Star, X } from "lucide-react";
import { toast } from "@/lib/utils/toast";
import { Textarea } from "@/components/ui/textarea";
import type { ProductFormState, ProductReviewForm } from "./types";

interface ProductReviewsSectionProps {
  form: ProductFormState;
  setForm: React.Dispatch<React.SetStateAction<ProductFormState>>;
}

export function ProductReviewsSection({ form, setForm }: ProductReviewsSectionProps) {
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [editingReviewIndex, setEditingReviewIndex] = useState<number | null>(null);
  const [reviewDraft, setReviewDraft] = useState<ProductReviewForm>({
    name: "",
    designation: "Managing Director",
    company: "",
    location: "Dhaka, Bangladesh",
    rating: 5,
    comment: "",
    tag: "Verified Client",
  });

  const handleOpenAddReview = () => {
    setReviewDraft({
      name: "",
      designation: "Managing Director",
      company: "",
      location: "Dhaka, Bangladesh",
      rating: 5,
      comment: "",
      tag: "Verified Client",
    });
    setEditingReviewIndex(null);
    setIsReviewModalOpen(true);
  };

  const handleOpenEditReview = (idx: number) => {
    setReviewDraft({ ...form.reviews[idx] });
    setEditingReviewIndex(idx);
    setIsReviewModalOpen(true);
  };

  const handleSaveReviewDraft = () => {
    if (!reviewDraft.name.trim()) {
      toast.error("Please provide client name");
      return;
    }
    if (!reviewDraft.comment.trim()) {
      toast.error("Please provide testimonial / review text");
      return;
    }
    setForm((prev) => {
      const nextReviews = [...prev.reviews];
      if (editingReviewIndex !== null && editingReviewIndex >= 0) {
        nextReviews[editingReviewIndex] = reviewDraft;
      } else {
        nextReviews.push(reviewDraft);
      }
      return { ...prev, reviews: nextReviews };
    });
    setIsReviewModalOpen(false);
  };

  const removeReview = (index: number) => {
    setForm((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((_, i) => i !== index),
    }));
  };

  return (
    <>
          {/* Card 4: Client Reviews & Success Stories */}
          <div className="bg-white dark:bg-[#131417] p-6 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold">
                  4
                </span>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Quote className="text-[#0167D6]" size={15} /> Client Reviews &amp; Testimonials ({form.reviews.length})
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-gray-400">
                    Rendered in the public review marquee and social proof sections.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleOpenAddReview}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold transition shadow-xs cursor-pointer"
              >
                <Plus size={14} /> Add Review
              </button>
            </div>

            {form.reviews.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-gray-800 rounded-[4px]">
                <Quote size={28} className="mx-auto text-slate-400 dark:text-gray-600 mb-1" />
                <p className="text-xs font-semibold text-slate-800 dark:text-gray-300">No client reviews added yet</p>
                <button
                  type="button"
                  onClick={handleOpenAddReview}
                  className="mt-3 px-3 py-1.5 bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold rounded-[4px] cursor-pointer"
                >
                  Add First Review
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {form.reviews.map((rev, revIdx) => (
                  <div
                    key={revIdx}
                    className="p-3.5 rounded-[4px] border border-slate-200 dark:border-gray-800 bg-white dark:bg-[#15171B] flex flex-col justify-between transition shadow-2xs hover:border-slate-300 dark:hover:border-gray-700"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 dark:text-gray-500 uppercase tracking-wider">
                          Review #{revIdx + 1}
                        </span>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <Star
                              key={starVal}
                              size={11}
                              className={
                                starVal <= rev.rating
                                  ? "text-amber-400 fill-amber-400"
                                  : "text-slate-200 dark:text-gray-700"
                              }
                            />
                          ))}
                        </div>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate" title={rev.name}>
                        {rev.name || "Untitled Client"}
                      </h4>

                      {(rev.designation || rev.company) && (
                        <p className="text-[11px] text-[#0167D6] dark:text-blue-400 font-medium truncate" title={[rev.designation, rev.company].filter(Boolean).join(" • ")}>
                          {[rev.designation, rev.company].filter(Boolean).join(" • ")}
                        </p>
                      )}

                      {rev.comment && (
                        <p className="text-[11px] text-slate-500 dark:text-gray-400 line-clamp-2 italic pt-0.5" title={rev.comment}>
                          &ldquo;{rev.comment}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-3 mt-3 border-t border-slate-100 dark:border-gray-800/80">
                      <button
                        type="button"
                        onClick={() => handleOpenEditReview(revIdx)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-slate-100 dark:bg-white/5 hover:bg-[#0167D6] hover:text-white text-slate-700 dark:text-gray-300 dark:hover:text-white text-xs font-semibold border border-slate-200 dark:border-transparent transition cursor-pointer"
                        title="Edit Review"
                      >
                        <Edit2 size={12} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeReview(revIdx)}
                        className="p-1 rounded-[4px] text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
                        title="Delete Review"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Client Review Edit / Add Modal */}
            {isReviewModalOpen && (
              <div
                onClick={() => setIsReviewModalOpen(false)}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in-50 duration-150 cursor-pointer"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-lg shadow-2xl flex flex-col max-h-[90vh] cursor-default overflow-hidden"
                >
                  {/* Modal Header */}
                  <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                      <Quote className="w-5 h-5 text-[#0167D6]" />
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                        {editingReviewIndex !== null ? "Edit Client Review" : "Add Client Review"}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsReviewModalOpen(false)}
                      className="p-1.5 rounded-[4px] text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-gray-800 transition cursor-pointer"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  {/* Modal Body */}
                  <div className="p-5 space-y-3.5 overflow-y-auto">
                    {/* Star Rating Selector */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1.5">
                        Rating Score <span className="text-red-500">*</span>
                      </label>
                      <div className="flex items-center gap-3 p-2.5 rounded-[4px] bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((starVal) => (
                            <button
                              key={starVal}
                              type="button"
                              onClick={() => setReviewDraft({ ...reviewDraft, rating: starVal })}
                              className="p-1 hover:scale-125 transition cursor-pointer focus:outline-none"
                              title={`${starVal} Star${starVal > 1 ? "s" : ""}`}
                            >
                              <Star
                                size={20}
                                className={
                                  starVal <= reviewDraft.rating
                                    ? "text-amber-400 fill-amber-400 drop-shadow-xs"
                                    : "text-slate-300 dark:text-gray-600"
                                }
                              />
                            </button>
                          ))}
                        </div>
                        <span className="text-xs font-bold text-slate-700 dark:text-gray-300 font-mono">
                          {reviewDraft.rating} of 5 Stars
                        </span>
                      </div>
                    </div>

                    {/* Client Name */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                        Client Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Dr. Rafiqul Islam, Tanvir Ahmed"
                        value={reviewDraft.name}
                        onChange={(e) => setReviewDraft({ ...reviewDraft, name: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                        required
                        autoFocus
                      />
                    </div>

                    {/* Designation & Company */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                          Designation / Role
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Managing Director"
                          value={reviewDraft.designation}
                          onChange={(e) => setReviewDraft({ ...reviewDraft, designation: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                          Company / Business
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Al-Madina Pharma Care Ltd."
                          value={reviewDraft.company}
                          onChange={(e) => setReviewDraft({ ...reviewDraft, company: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                        />
                      </div>
                    </div>

                    {/* Location & Tag */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                          Location (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Dhaka, Bangladesh"
                          value={reviewDraft.location || ""}
                          onChange={(e) => setReviewDraft({ ...reviewDraft, location: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                          Badge / Tag (Optional)
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Verified Client, Enterprise"
                          value={reviewDraft.tag || ""}
                          onChange={(e) => setReviewDraft({ ...reviewDraft, tag: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white font-medium focus:outline-none focus:border-[#0167D6]"
                        />
                      </div>
                    </div>

                    {/* Testimonial Text */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                        Review / Testimonial Text <span className="text-red-500">*</span>
                      </label>
                      <Textarea
                        rows={3}
                        placeholder="Write what the client said about the product, key metrics improved, or workflow solved..."
                        value={reviewDraft.comment}
                        onChange={(e) => setReviewDraft({ ...reviewDraft, comment: e.target.value })}
                        className="w-full px-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                        required
                      />
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-slate-200 dark:border-gray-800 bg-slate-50 dark:bg-[#101114]">
                    <button
                      type="button"
                      onClick={() => setIsReviewModalOpen(false)}
                      className="px-4 py-2 rounded-[4px] bg-white dark:bg-gray-800 border border-slate-300 dark:border-gray-700 text-xs font-semibold text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-700 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveReviewDraft}
                      className="px-4 py-2 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-xs font-bold cursor-pointer shadow-xs"
                    >
                      Save Review
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
    </>
  );
}
