"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { QuotationForm } from "@/features/quotations/components/quotation-form";
import { BillForm } from "@/features/quotations/components/bill-form";
import { RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiJson, queryKeys } from "@/lib/utils/query-client";

export default function EditQuotationPage({ id: initialId }: { id?: string } = {}) {
  const params = useParams();
  const router = useRouter();

  const rawId = initialId || (params.id as string);
  const quoteId = rawId ? decodeURIComponent(rawId).trim() : "";

  const docQuery = useQuery({
    queryKey: queryKeys.quotations.detail(quoteId),
    queryFn: () =>
      apiJson<{ success: boolean; data: any }>(
        `/api/quotations/${encodeURIComponent(quoteId)}`
      ),
    enabled: Boolean(quoteId),
  });

  const data = docQuery.data?.data ?? null;
  const loading = docQuery.isLoading;
  const error = docQuery.error instanceof Error ? docQuery.error.message : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin text-[#0167D6] mb-2" />
        <p className="text-sm font-medium">Loading quotation details...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto text-center py-16">
        <h2 className="text-lg font-bold text-red-600 mb-2">Error Loading Quotation</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{error || "Quotation not found"}</p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" onClick={() => void docQuery.refetch()}>
            <RefreshCw className="w-4 h-4 mr-1.5" /> Retry
          </Button>
          <Button onClick={() => router.push("/dashboard/quotations")}>
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Quotations
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {data.doc_type === "BILL" ? (
        <BillForm initialData={data} isEdit={true} />
      ) : (
        <QuotationForm initialData={data} isEdit={true} />
      )}
    </div>
  );
}
