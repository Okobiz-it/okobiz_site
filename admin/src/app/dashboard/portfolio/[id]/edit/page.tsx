"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PortfolioForm } from "@/components/portfolio/PortfolioForm";
import { Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import { queryKeys } from "@/lib/utils/query-client";

export default function EditPortfolioPage() {
  const params = useParams();
  const id = String(params.id || "");

  const itemQuery = useQuery({
    queryKey: queryKeys.cms.portfolioItem(id),
    queryFn: async () => {
      const res = await fetch(`/api/themes?id=${encodeURIComponent(id)}`);
      const resData = await res.json();
      if (resData.success && resData.data) return resData.data;
      const slugRes = await fetch(`/api/themes?slug=${encodeURIComponent(id)}`);
      const bySlug = await slugRes.json();
      if (bySlug.success && bySlug.data) return bySlug.data;
      throw new Error(resData.message || "Project not found");
    },
    enabled: Boolean(id),
  });

  const data = itemQuery.data;
  const loading = itemQuery.isLoading;
  const error = itemQuery.error instanceof Error ? itemQuery.error.message : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#0167D6] mb-3" />
        <p className="text-sm font-semibold text-slate-700 dark:text-gray-300">
          Loading portfolio project...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto text-center py-16 bg-white dark:bg-[#131417] p-8 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-sm mt-8">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Project Not Found
        </h2>
        <p className="text-xs text-slate-500 dark:text-gray-400 mb-6">
          {error || "The requested portfolio project could not be located."}
        </p>
        <Link
          href="/dashboard/portfolio"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#0167D6] text-white text-xs font-bold hover:bg-blue-600 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Portfolio
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <PortfolioForm initialData={data} isEdit={true} />
    </div>
  );
}

