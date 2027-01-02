"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  Edit2,
  Server,
  ExternalLink,
  Loader2,
  Layers,
  Sparkles,
  ArrowRight,
  Play,
  CheckCircle2,
  Eye,
  EyeOff,
  ShieldCheck
} from "lucide-react";
import { cleanSnippet } from "@/lib/utils/richText";
import { isYouTubeUrl, getYouTubeThumbnailUrl } from "@/lib/utils/youtube";
import { getClientLink } from "@/lib/utils/clientUrl";
import { toast } from "@/lib/utils/toast";

export default function ServicesPage() {
  const queryClient = useQueryClient();
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const servicesQuery = useQuery({
    queryKey: queryKeys.cms.services(),
    queryFn: () => apiJson<{ success: boolean; data: any[] }>("/api/services?all=true"),
  });
  const services = Array.isArray(servicesQuery.data?.data) ? servicesQuery.data.data : [];
  const loading = servicesQuery.isLoading;

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiJson("/api/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ _id: id, isActive }),
      }),
    onMutate: async ({ id, isActive }) => {
      setTogglingId(id);
      await queryClient.cancelQueries({ queryKey: queryKeys.cms.services() });
      const prev = queryClient.getQueryData<{ success: boolean; data: any[] }>(queryKeys.cms.services());
      if (prev?.data) {
        queryClient.setQueryData(queryKeys.cms.services(), {
          ...prev,
          data: prev.data.map((s) => (s._id === id ? { ...s, isActive } : s)),
        });
      }
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(queryKeys.cms.services(), ctx.prev);
      toast.error(err instanceof Error ? err.message : "Failed to update service status");
    },
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.cms.services() });
    },
    onSettled: () => {
      setTogglingId(null);
    },
  });

  const handleToggleActive = (srv: any) => {
    const newActive = srv.isActive === false ? true : false;
    toggleMutation.mutate(
      { id: srv._id, isActive: newActive },
      {
        onSuccess: () => {
          toast.success(
            newActive
              ? `"${srv.title}" is now LIVE on client site.`
              : `"${srv.title}" is now HIDDEN from client site.`
          );
        },
      }
    );
  };

  return (
    <div className="w-full space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
            <Server className="text-[#0167D6] dark:text-[#3368B2]" size={24} />
            6 Core Services &amp; Landing Pages
          </h1>
          <p className="text-slate-500 dark:text-gray-400 text-xs mt-1">
            Manage your 6 core service offerings, customize their landing pages and amenities, and use the On/Off toggle to control client visibility.
          </p>
        </div>

        {/* Informational badge showing creation is standardized */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-[11px] font-semibold text-[#0167D6] dark:text-blue-300">
          <ShieldCheck size={14} />
          <span>6 Standard Core Pillars</span>
        </div>
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="text-center py-20 text-gray-500 text-xs">
          <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#3368B2]" />
          Loading canonical services...
        </div>
      ) : services.length === 0 ? (
        <div className="bg-[#131417] border border-gray-800 rounded-[6px] p-12 text-center text-gray-400 text-sm">
          <Server className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="font-semibold text-white">Initializing Services...</p>
          <p className="text-xs text-gray-500 mt-1 mb-5">Please refresh the page to populate the 6 standard core services.</p>
          <button
            onClick={() => void servicesQuery.refetch()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#3368B2] text-white text-xs font-bold cursor-pointer"
          >
            Refresh Services
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((srv) => {
            const isActive = srv.isActive !== false;
            const hasVideo = Boolean(srv.video && srv.video.trim());
            const isYt = isYouTubeUrl(srv.video);
            const ytThumb = isYt ? getYouTubeThumbnailUrl(srv.video) : null;
            const isVideoFirst = srv.mediaType === "video" && hasVideo;
            const displayImage = isVideoFirst
              ? (srv.videoThumbnail || ytThumb || srv.thumbnail || srv.image || srv.bannerImage || "/assets/website-app-DOXr3sR7.webp")
              : (srv.thumbnail || srv.image || srv.videoThumbnail || ytThumb || srv.bannerImage || "/assets/website-app-DOXr3sR7.webp");

            const amenitiesCount = Array.isArray(srv.amenities) ? srv.amenities.length : 0;
            const isToggling = togglingId === srv._id;

            return (
              <div
                key={srv._id}
                className={`bg-white dark:bg-[#131417] border rounded-[6px] overflow-hidden group transition shadow-xs hover:shadow-md flex flex-col justify-between h-[395px] ${
                  isActive
                    ? "border-slate-200 dark:border-gray-800 hover:border-[#0167D6] dark:hover:border-[#3368B2]/60"
                    : "border-slate-300/80 dark:border-gray-800/60 opacity-85 bg-slate-50/50 dark:bg-[#111215]"
                }`}
              >
                {/* Media Header (Fixed aspect-video / 190px) */}
                <div className="h-[190px] aspect-video w-full bg-slate-100 dark:bg-black relative overflow-hidden flex items-center justify-center shrink-0">
                  {displayImage ? (
                    <img
                      src={displayImage}
                      alt={srv.title}
                      className={`w-full h-full object-cover group-hover:scale-105 transition duration-300 ${
                        !isActive ? "grayscale-[30%]" : ""
                      }`}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-[#15171D] dark:to-[#0D0E12] flex items-center justify-center">
                      <Server className="w-12 h-12 text-[#0167D6]/60 dark:text-[#3368B2]/50" />
                    </div>
                  )}

                  {/* Top-left Badges */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-[4px] bg-[#0167D6] text-white text-white-always text-[10px] font-bold shadow-sm">
                      #{srv.order || 1}
                    </span>
                    {amenitiesCount > 0 && (
                      <span className="px-2.5 py-0.5 rounded-[4px] bg-indigo-600 text-white text-white-always text-[10px] font-bold shadow-sm">
                        {amenitiesCount} {amenitiesCount === 1 ? "AMENITY" : "AMENITIES"}
                      </span>
                    )}
                    {srv.slug === "business-software" && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-purple-600 text-white text-white-always text-[10px] font-bold shadow-sm">
                        SaaS Products
                      </span>
                    )}
                    {srv.slug === "ad-media" && (
                      <span className="px-2 py-0.5 rounded-[4px] bg-rose-600 text-white text-white-always text-[10px] font-bold shadow-sm">
                        TVC / OVC
                      </span>
                    )}
                  </div>

                  {/* Top-right Visibility Badge */}
                  <div className="absolute top-2.5 right-2.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-sm ${
                        isActive
                          ? "bg-emerald-600 text-white text-white-always"
                          : "bg-slate-700 text-slate-200 border border-slate-600"
                      }`}
                    >
                      {isActive ? <Eye size={11} /> : <EyeOff size={11} />}
                      <span>{isActive ? "Visible" : "Hidden"}</span>
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between min-h-0 space-y-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-gray-400">
                      <span className="font-semibold text-[#0167D6] dark:text-[#3368B2] tracking-wider uppercase text-[10px]">
                        Core Pillar
                      </span>
                      {isActive && (
                        <a
                          href={getClientLink(`/services/${srv.slug}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0167D6] dark:text-[#3368B2] hover:underline flex items-center gap-1 text-[11px] font-medium"
                        >
                          <span>Preview Live</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>

                    <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-[#0167D6] transition">
                      {srv.title}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-gray-400 line-clamp-2 leading-relaxed">
                      {cleanSnippet(srv.shortDesc || srv.fullDesc, 260) || (
                        <span className="italic text-slate-400 dark:text-gray-600">No short description set</span>
                      )}
                    </p>
                  </div>

                  {/* Quick Active / Inactive Switch Bar */}
                  <div className="pt-2 border-t border-slate-100 dark:border-gray-800/60 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-600 dark:text-gray-400 flex items-center gap-1.5">
                      <span>Client Visibility:</span>
                      <strong className={isActive ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500 dark:text-gray-500"}>
                        {isActive ? "ON" : "OFF"}
                      </strong>
                    </span>

                    <button
                      type="button"
                      disabled={isToggling}
                      onClick={() => handleToggleActive(srv)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isActive ? "bg-emerald-600" : "bg-slate-300 dark:bg-slate-700"
                      } ${isToggling ? "opacity-50 cursor-wait" : ""}`}
                      title={isActive ? "Turn OFF (Hide from client)" : "Turn ON (Show on client)"}
                    >
                      <span className="sr-only">Toggle service visibility</span>
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                          isActive ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="p-3.5 bg-slate-50/80 dark:bg-[#181A1F]/80 border-t border-slate-200 dark:border-gray-800/80 flex items-center justify-between shrink-0 h-[52px]">
                  <a
                    href={getClientLink(`/services/${srv.slug}`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-slate-600 hover:text-[#0167D6] dark:text-gray-400 dark:hover:text-white transition font-medium"
                  >
                    <ArrowRight size={13} className="text-[#0167D6] dark:text-[#3368B2]" />
                    <span>View Page</span>
                  </a>

                  <div className="flex items-center gap-2">
                    {srv.slug === "business-software" && (
                      <Link
                        href="/dashboard/products"
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800 text-xs font-semibold hover:bg-purple-100 transition"
                      >
                        <Layers size={13} />
                        <span>Manage Products</span>
                      </Link>
                    )}
                    <Link
                      href={`/dashboard/services/${srv._id || srv.slug}/edit`}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-[4px] bg-[#0167D6] hover:bg-blue-600 text-white text-white-always text-xs font-bold shadow-xs transition"
                    >
                      <Edit2 size={13} />
                      <span>Edit Landing Page</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
