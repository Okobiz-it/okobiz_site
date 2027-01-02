"use client";

import React from "react";
import { Eye, Trash2, Loader2, UploadCloud } from "lucide-react";
import { MediaShowcase } from "@/components/MediaShowcase";
import { getClientLink } from "@/lib/utils/clientUrl";
import type { ServiceFormData } from "./serviceFormTypes";

interface ServiceMediaSidebarProps {
  form: ServiceFormData;
  setForm: React.Dispatch<React.SetStateAction<ServiceFormData>>;
  bannerInputRef: React.RefObject<HTMLInputElement>;
  uploadingBanner: boolean;
  handleBannerUpload: (file: File) => void;
}

export function ServiceMediaSidebar({
  form,
  setForm,
  bannerInputRef,
  uploadingBanner,
  handleBannerUpload,
}: ServiceMediaSidebarProps) {
  return (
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

              {/* --- HERO BANNER BACKGROUND IMAGE --- */}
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
  );
}
