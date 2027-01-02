"use client";

import React from "react";
import Link from "next/link";
import { Edit2, Trash2, ExternalLink, Play, Star, Sparkles, ImageIcon } from "lucide-react";
import { isYouTubeUrl, getYouTubeThumbnailUrl } from "@/lib/utils/youtube";

interface PortfolioGridCardProps {
  item: any;
  cleanSnippet: (text: string, max?: number) => string;
  handleDelete: (id: string) => void;
}

export function PortfolioGridCard({ item, cleanSnippet, handleDelete }: PortfolioGridCardProps) {
  const isVideo = item.mediaType === "video" || Boolean(item.video);
  const previewThumb = isVideo
    ? item.videoThumbnail ||
      (isYouTubeUrl(item.video) ? getYouTubeThumbnailUrl(item.video) : "") ||
      item.photo ||
      "/assets/bdhajj-D468QQtK.png"
    : item.photo || "/assets/bdhajj-D468QQtK.png";

  return (
                <div
                  key={item._id}
                  className="bg-white dark:bg-[#131417] border border-slate-200 dark:border-gray-800 rounded-[6px] overflow-hidden group hover:border-[#0167D6] dark:hover:border-[#3368B2]/60 transition shadow-xs hover:shadow-md flex flex-col justify-between h-[355px]"
                >
                  {/* Media Thumbnail (Fixed aspect-video / 190px matching Services & Products) */}
                  <div className="h-[190px] aspect-video w-full bg-slate-100 dark:bg-black relative overflow-hidden flex items-center justify-center shrink-0">
                    <img
                      src={previewThumb}
                      alt={item.websiteTitle}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      onError={(e: any) => {
                        e.target.src = "/assets/bdhajj-D468QQtK.png";
                      }}
                    />

                    {/* Video or Image badge overlay */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      {isVideo ? (
                        <span className="px-2 py-0.5 rounded-[4px] bg-rose-600 text-white text-white-always text-[10px] font-bold flex items-center gap-1 shadow-sm border border-rose-500/30">
                          <Play size={10} className="fill-white text-white text-white-always" />
                          <span className="text-white text-white-always">VIDEO</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-[4px] bg-white/95 dark:bg-black/75 text-slate-800 dark:text-white backdrop-blur-md text-[10px] font-bold flex items-center gap-1 shadow-sm border border-slate-300/80 dark:border-white/15">
                          <ImageIcon size={10} className="text-slate-700 dark:text-slate-200" />
                          <span>IMAGE</span>
                        </span>
                      )}

                      {item.featuredBadge && (
                        <span className="px-2.5 py-0.5 rounded-[4px] bg-amber-500 text-white text-white-always text-[10px] font-bold flex items-center gap-1 shadow-sm border border-amber-400/40">
                          <Star size={10} className="fill-white text-white text-white-always" />
                          <span className="text-white text-white-always">FEATURED</span>
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-2.5 right-2.5">
                      <span className="px-2.5 py-0.5 rounded-[4px] bg-white/95 dark:bg-black/75 text-slate-800 dark:text-gray-200 backdrop-blur-md text-[10px] font-mono font-semibold border border-slate-300/80 dark:border-white/15 shadow-sm">
                        {item.category || "Web App"}
                      </span>
                    </div>
                  </div>

                  {/* Content Body (Flexible container with guaranteed min-height snippet) */}
                  <div className="p-4 flex-1 flex flex-col justify-between min-h-0 space-y-2">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-gray-400">
                        <span className="font-medium text-slate-600 dark:text-gray-300 truncate max-w-[150px]">
                          {item.clientName || "Proprietary Project"}
                        </span>
                        {item.price > 0 && (
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            ৳ {item.price.toLocaleString()}
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-[#0167D6] transition">
                        {item.websiteTitle}
                      </h3>

                      <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                        {cleanSnippet(item.description, 260) || (
                          <span className="italic text-slate-400 dark:text-gray-600">No project description provided</span>
                        )}
                      </p>
                    </div>

                    {/* Tech Stack Chips */}
                    {Array.isArray(item.techStack) && item.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1.5 border-t border-slate-100 dark:border-gray-800/60">
                        {item.techStack.slice(0, 3).map((tech: string, i: number) => (
                          <span
                            key={i}
                            className="text-[10px] px-1.5 py-0.5 rounded-[4px] bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-gray-400 border border-slate-200 dark:border-gray-800"
                          >
                            {tech}
                          </span>
                        ))}
                        {item.techStack.length > 3 && (
                          <span className="text-[10px] px-1 py-0.5 text-slate-400 dark:text-gray-500">
                            +{item.techStack.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Card Footer Actions (Fixed height h-[52px]) */}
                  <div className="p-3.5 bg-slate-50/80 dark:bg-[#181A1F]/80 border-t border-slate-200 dark:border-gray-800/80 flex items-center justify-between shrink-0 h-[52px]">
                    {item.websiteLink ? (
                      <a
                        href={item.websiteLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-[#0167D6] dark:text-[#3368B2] hover:underline flex items-center gap-1 font-semibold"
                      >
                        <span>Live Preview</span>
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-400 dark:text-gray-500 font-medium">Case Study</span>
                    )}

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/dashboard/portfolio/${item._id}/edit`}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] bg-slate-100 dark:bg-white/5 hover:bg-[#0167D6] hover:text-white text-slate-700 dark:text-gray-300 dark:hover:text-white text-xs font-medium border border-slate-200 dark:border-transparent transition"
                        title="Edit Project"
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </Link>
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="p-1.5 rounded-[4px] bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-transparent transition cursor-pointer"
                        title="Delete Project (Purges cloud assets)"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
  );
}
