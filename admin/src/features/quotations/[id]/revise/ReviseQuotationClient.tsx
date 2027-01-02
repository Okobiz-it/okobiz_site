"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { QuotationForm } from "@/features/quotations/components/quotation-form";
import { BillForm } from "@/features/quotations/components/bill-form";
import { RefreshCw, ArrowLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDocId, getNextRevisionRefNo } from "@/lib/quotation/quotation-revisions";
import { apiJson } from "@/lib/utils/query-client";

export default function ReviseQuotationPage({ id: initialId }: { id?: string } = {}) {
  const params = useParams();
  const router = useRouter();

  const rawId = initialId || (params.id as string);
  const quoteId = rawId ? decodeURIComponent(rawId).trim() : "";

  const reviseQuery = useQuery({
    queryKey: ["quotations", "revise", quoteId],
    queryFn: async () => {
      const resData = await apiJson<{ success: boolean; data: any }>(
        `/api/quotations/${encodeURIComponent(quoteId)}`
      );
      const doc = resData.data;
      const docType = doc.doc_type === "BILL" ? "BILL" : "QUOTATION";
      let sameTypeDocs: any[] = [];
      try {
        const listJson = await apiJson<{ success: boolean; data?: any[] }>(
          `/api/quotations?doc_type=${docType}`
        );
        if (Array.isArray(listJson.data)) sameTypeDocs = listJson.data;
      } catch {}

      const docId = getDocId(doc);
      const matchedInList = sameTypeDocs.find((item) => getDocId(item) === docId);
      const isSuperseded = Boolean(doc.is_revised || matchedInList?.is_revised);
      if (isSuperseded) {
        return { sourceDoc: doc, revisedData: null, alreadyRevised: true };
      }

      const nextRefNo = getNextRevisionRefNo(doc.ref_no || "", sameTypeDocs);
      const todayYmd = new Date().toISOString().split("T")[0];
      return {
        sourceDoc: doc,
        alreadyRevised: false,
        revisedData: {
          ...doc,
          _id: undefined,
          id: undefined,
          is_revised: false,
          revised_to_id: null,
          parent_id: docId,
          ref_no: nextRefNo,
          quote_date: todayYmd,
        },
      };
    },
    enabled: Boolean(quoteId),
  });

  const sourceDoc = reviseQuery.data?.sourceDoc ?? null;
  const revisedData = reviseQuery.data?.revisedData ?? null;
  const alreadyRevised = reviseQuery.data?.alreadyRevised ?? false;
  const loading = reviseQuery.isLoading;
  const error = reviseQuery.error instanceof Error ? reviseQuery.error.message : null;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin text-[#0167D6] mb-2" />
        <p className="text-sm font-medium">Preparing revision...</p>
      </div>
    );
  }

  if (error || !sourceDoc) {
    return (
      <div className="max-w-md mx-auto text-center py-16">
        <h2 className="text-lg font-bold text-red-600 mb-2">Error Loading Document</h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">{error || "Document not found"}</p>
        <Button onClick={() => router.push("/dashboard/quotations")}>
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Quotations
        </Button>
      </div>
    );
  }

  const isBill = sourceDoc.doc_type === "BILL";
  const backUrl = isBill ? "/dashboard/quotations/manage-bills" : "/dashboard/quotations";

  if (alreadyRevised || !revisedData) {
    return (
      <div className="max-w-lg mx-auto text-center py-16 space-y-4">
        <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Revision Already Created
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{sourceDoc.ref_no}</span>{" "}
          has already been revised. You can only revise the latest version in the list.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button variant="outline" onClick={() => router.push(backUrl)}>
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
          </Button>
          {sourceDoc.revised_to_id && (
            <Button
              onClick={() =>
                router.push(`/dashboard/quotations/${encodeURIComponent(sourceDoc.revised_to_id)}/revise`)
              }
              className="bg-[#0167D6] hover:bg-blue-700 text-white"
            >
              Open Revised Version
            </Button>
          )}
        </div>
      </div>
    );
  }

  const sourceId = getDocId(sourceDoc);

  return (
    <div className="w-full">
      {isBill ? (
        <BillForm
          initialData={revisedData}
          reviseFromId={sourceId}
          sourceRefNo={sourceDoc.ref_no}
        />
      ) : (
        <QuotationForm
          initialData={revisedData}
          reviseFromId={sourceId}
          sourceRefNo={sourceDoc.ref_no}
        />
      )}
    </div>
  );
}
