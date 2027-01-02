"use client";

import React from "react";
import { Images, Globe, Phone, CheckCircle2, Star, Eye, Sparkles } from "lucide-react";
import { MediaShowcase } from "@/components/MediaShowcase";
import { getClientLink } from "@/lib/utils/clientUrl";
import type { ProductFormState } from "./types";

interface ProductSidebarSectionProps {
  form: ProductFormState;
  setForm: React.Dispatch<React.SetStateAction<ProductFormState>>;
  isEdit?: boolean;
}

export function ProductSidebarSection({ form, setForm, isEdit = false }: ProductSidebarSectionProps) {
  return (
        <div className="lg:col-span-4 space-y-6">
          {/* Card A: Visual Media, Video & Gallery Showcase */}
          <div className="bg-white dark:bg-[#131417] p-5 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
            <MediaShowcase
              title="Media Showcase"
              mediaType={form.mediaType}
              onMediaTypeChange={(type) => setForm((prev) => ({ ...prev, mediaType: type }))}
              images={form.images}
              featuredImage={form.thumbnail}
              onImagesChange={(images, featuredImage) =>
                setForm((prev) => ({ ...prev, images, thumbnail: featuredImage }))
              }
              video={form.video}
              youtubeUrl={form.youtubeUrl}
              videoThumbnail={form.videoThumbnail}
              onVideoChange={(updates) => setForm((prev) => ({ ...prev, ...updates }))}
            />
          </div>

          {/* Card B: Publishing & Commercial Settings */}
          <div className="bg-white dark:bg-[#131417] p-5 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-200 dark:border-gray-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-[4px] bg-blue-50 text-[#0167D6] dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold">
                B
              </span>
              Commercial &amp; Visibility Settings
            </h2>

            {/* Display Order */}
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

            {/* Live Demo URL */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1 flex items-center justify-between">
                <span>Live Demo URL</span>
                <span className="text-[10px] text-slate-500">Opens in preview iframe</span>
              </label>
              <div className="relative">
                <Globe size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="url"
                  placeholder="https://demo.product.okobiz.com"
                  value={form.liveUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, liveUrl: e.target.value }))}
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                />
              </div>
            </div>

            {/* WhatsApp Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-gray-300 mb-1 flex items-center justify-between">
                <span>WhatsApp Inquiry Number</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">Click-to-Chat</span>
              </label>
              <div className="relative">
                <Phone size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="+8801973590937"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
                  className="w-full pl-8 pr-3 py-2 bg-slate-50 dark:bg-[#18191D] border border-slate-300 dark:border-gray-700 rounded-[4px] text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#0167D6]"
                />
              </div>
            </div>

            {/* Status & Badges Strip */}
            <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-gray-800">
              <label className="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 rounded-[4px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.status === "active"}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.checked ? "active" : "draft" }))
                  }
                  className="rounded border-slate-300 text-[#0167D6] focus:ring-0"
                />
                <span className="text-xs font-semibold text-slate-800 dark:text-gray-200">
                  Active &amp; Published on Website
                </span>
              </label>

              <label className="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 rounded-[4px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.popularBadge}
                  onChange={(e) => setForm((prev) => ({ ...prev, popularBadge: e.target.checked }))}
                  className="rounded border-slate-300 text-[#0167D6] focus:ring-0"
                />
                <span className="text-xs font-semibold text-slate-800 dark:text-gray-200 flex items-center gap-1">
                  <Sparkles size={12} className="text-amber-500" /> Highlight as &ldquo;Most Popular&rdquo;
                </span>
              </label>

              <label className="flex items-center gap-2 p-2.5 bg-slate-50 dark:bg-[#18191D] border border-slate-200 dark:border-gray-800 rounded-[4px] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featuredBadge}
                  onChange={(e) => setForm((prev) => ({ ...prev, featuredBadge: e.target.checked }))}
                  className="rounded border-slate-300 text-[#0167D6] focus:ring-0"
                />
                <span className="text-xs font-semibold text-slate-800 dark:text-gray-200 flex items-center gap-1">
                  <Star size={12} className="text-[#0167D6]" /> &ldquo;Ready Turnkey SaaS&rdquo; Badge
                </span>
              </label>
            </div>

            {isEdit && form.slug && (
              <div className="pt-2 border-t border-slate-100 dark:border-gray-800">
                <a
                  href={getClientLink(`/products/${form.slug}`)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 px-3 rounded-[4px] bg-blue-50 dark:bg-blue-900/20 text-[#0167D6] dark:text-blue-300 text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-blue-100 transition"
                >
                  <Eye size={13} /> View Live Product Page
                </a>
              </div>
            )}
          </div>
        </div>
  );
}
