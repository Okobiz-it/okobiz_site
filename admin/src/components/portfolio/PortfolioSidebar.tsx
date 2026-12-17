"use client";

import React from "react";
import { Star, Sparkles, DollarSign } from "lucide-react";
import { MediaShowcase } from "@/components/MediaShowcase";
import type { PortfolioFormData } from "./portfolioFormTypes";

interface PortfolioSidebarProps {
  form: PortfolioFormData;
  setForm: React.Dispatch<React.SetStateAction<PortfolioFormData>>;
}

export function PortfolioSidebar({ form, setForm }: PortfolioSidebarProps) {
  return (
          <div className="lg:col-span-4 bg-slate-50/50 dark:bg-[#15171B]/50 p-6 space-y-6">
            
            {/* Media Assets Showcase */}
            <div className="bg-white dark:bg-[#18191D] p-5 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs">
              <MediaShowcase
                title="Media Assets & Video"
                mediaType={form.mediaType}
                onMediaTypeChange={(type) => setForm((prev) => ({ ...prev, mediaType: type }))}
                images={form.images}
                featuredImage={form.photo}
                onImagesChange={(images, featuredImage) =>
                  setForm((prev) => ({ ...prev, images, photo: featuredImage }))
                }
                video={form.video}
                youtubeUrl={form.youtubeUrl}
                videoThumbnail={form.videoThumbnail}
                onVideoChange={(updates) => setForm((prev) => ({ ...prev, ...updates }))}
              />
            </div>

            {/* Badges & Visibility */}
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-gray-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <Star size={14} className="text-amber-500 fill-amber-500" />
                Badges &amp; Showcase Status
              </h2>

              <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-gray-200 cursor-pointer p-2.5 rounded-[4px] bg-white dark:bg-[#18191D] border border-slate-200 dark:border-gray-800">
                <input
                  type="checkbox"
                  checked={form.featuredBadge}
                  onChange={(e) => setForm({ ...form, featuredBadge: e.target.checked })}
                  className="rounded text-[#0167D6] w-4 h-4"
                />
                <Star size={14} className="text-amber-500 fill-amber-500" />
                <span>Featured Project (Highlighted in Homepage)</span>
              </label>

              <label className="flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-gray-200 cursor-pointer p-2.5 rounded-[4px] bg-white dark:bg-[#18191D] border border-slate-200 dark:border-gray-800">
                <input
                  type="checkbox"
                  checked={form.popularBadge}
                  onChange={(e) => setForm({ ...form, popularBadge: e.target.checked })}
                  className="rounded text-[#0167D6] w-4 h-4"
                />
                <Sparkles size={14} className="text-blue-500" />
                <span>Popular / Trending Badge</span>
              </label>
            </div>

            {/* Commercial & Pricing */}
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-gray-800">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign size={14} className="text-emerald-500" />
                Commercial &amp; Pricing Info
              </h2>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Budget / Price (BDT)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 50000"
                    value={form.price || ""}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) || 0 })}
                    className="w-full px-2.5 py-2 bg-white dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1">
                    Regular Price (Optional)
                  </label>
                  <input
                    type="number"
                    placeholder="Optional"
                    value={form.discountPrice || ""}
                    onChange={(e) => setForm({ ...form, discountPrice: Number(e.target.value) || 0 })}
                    className="w-full px-2.5 py-2 bg-white dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs font-mono text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

          </div>
  );
}
