"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ServiceForm } from "@/components/services/ServiceForm";
import { Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import { queryKeys } from "@/lib/utils/query-client";

export default function EditServicePage() {
  const params = useParams();
  const id = String(params.id || "");

  const serviceQuery = useQuery({
    queryKey: queryKeys.cms.service(id),
    queryFn: async () => {
      const res = await fetch(`/api/services?id=${encodeURIComponent(id)}`);
      const resData = await res.json();
      if (resData.success && resData.data) return resData.data;
      const slugRes = await fetch(`/api/services?slug=${encodeURIComponent(id)}`);
      const bySlug = await slugRes.json();
      if (bySlug.success && bySlug.data) return bySlug.data;
      throw new Error(resData.message || "Service not found");
    },
    enabled: Boolean(id),
  });

  const data = serviceQuery.data;
  const loading = serviceQuery.isLoading;
  const error = serviceQuery.error instanceof Error ? serviceQuery.error.message : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#0167D6] mb-3" />
        <p className="text-sm font-semibold text-slate-700 dark:text-gray-300">
          Loading service details...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto text-center py-16 bg-white dark:bg-[#131417] p-8 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-sm mt-8">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Service Not Found
        </h2>
        <p className="text-xs text-slate-500 dark:text-gray-400 mb-6">
          {error || "The requested service could not be located."}
        </p>
        <Link
          href="/dashboard/services"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#0167D6] text-white text-xs font-bold hover:bg-blue-600 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Services
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ServiceForm initialData={data} isEdit={true} />
    </div>
  );
}

