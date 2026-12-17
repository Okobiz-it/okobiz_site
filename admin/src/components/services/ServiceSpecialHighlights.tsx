"use client";

import React from "react";
import { Film, Plus, Trash2, Sparkles, Calendar } from "lucide-react";
import { MediaShowcase } from "@/components/MediaShowcase";

interface ServiceSpecialHighlightsProps {
  slug: string;
  adMediaHighlights: Array<{
    title: string;
    category: string;
    videoUrl?: string;
    thumbnail?: string;
    description?: string;
  }>;
  onAdMediaChange?: (highlights: any[]) => void;
  eventHighlights: Array<{
    title: string;
    type: string;
    image?: string;
    description?: string;
  }>;
  onEventHighlightsChange?: (highlights: any[]) => void;
}

export function ServiceSpecialHighlights({
  slug,
  adMediaHighlights,
  onAdMediaChange,
  eventHighlights,
  onEventHighlightsChange,
}: ServiceSpecialHighlightsProps) {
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

  // ---
  // EVENT MANAGEMENT SPECIAL VIEW
  // ---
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

  // ---
  // BUSINESS SOFTWARE SPECIAL VIEW
  // ---
  return null;
}
