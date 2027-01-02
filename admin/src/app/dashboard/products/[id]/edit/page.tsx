"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ProductForm } from "@/components/products/ProductForm";
import { Loader2, ArrowLeft, AlertCircle } from "lucide-react";
import { apiJson, queryKeys } from "@/lib/utils/query-client";

export default function EditProductPage() {
  const params = useParams();
  const id = String(params.id || "");

  const productQuery = useQuery({
    queryKey: queryKeys.cms.product(id),
    queryFn: async () => {
      const resData = await apiJson<{ success: boolean; data?: any; message?: string }>(
        `/api/products/${encodeURIComponent(id)}`
      );
      if (!resData.data) throw new Error(resData.message || "Product not found");
      return resData.data;
    },
    enabled: Boolean(id),
  });

  const data = productQuery.data;
  const loading = productQuery.isLoading;
  const error = productQuery.error instanceof Error ? productQuery.error.message : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-[#0167D6] mb-3" />
        <p className="text-sm font-semibold text-slate-700 dark:text-gray-300">
          Loading product details...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto text-center py-16 bg-white dark:bg-[#131417] p-8 rounded-[4px] border border-slate-200 dark:border-gray-800 shadow-sm mt-8">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-1">
          Product Not Found
        </h2>
        <p className="text-xs text-slate-500 dark:text-gray-400 mb-6">
          {error || "The requested product could not be located."}
        </p>
        <Link
          href="/dashboard/products"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#0167D6] text-white text-xs font-bold hover:bg-blue-600 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <ProductForm initialData={data} isEdit={true} />
    </div>
  );
}

