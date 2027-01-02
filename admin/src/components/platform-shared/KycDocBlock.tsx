"use client";

import React from "react";
import { FileText, ExternalLink, Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface KycDocBlockProps {
  title: string;
  docNumber?: string | null;
  frontUrl?: string | null;
  backUrl?: string | null;
  fallbackDocUrl?: string | null;
  showPdfState: boolean;
  togglePdfState: () => void;
}

function isPdfUrl(url?: string | null): boolean {
  if (!url) return false;
  return url.toLowerCase().split("?")[0].endsWith(".pdf");
}

export default function KycDocBlock({
  title,
  docNumber,
  frontUrl,
  backUrl,
  fallbackDocUrl,
  showPdfState,
  togglePdfState,
}: KycDocBlockProps) {
  const primaryUrl = frontUrl || fallbackDocUrl;
  const isPdf = isPdfUrl(primaryUrl);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#0167D6]" />
          <span className="font-bold text-slate-900 dark:text-white">{title}</span>
          {primaryUrl && (
            <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-bold">
              {isPdf ? "PDF DOCUMENT" : "IMAGE"}
            </Badge>
          )}
        </div>
        {docNumber && (
          <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
            No #: <strong>{docNumber}</strong>
          </span>
        )}
      </div>

      {!primaryUrl && !backUrl ? (
        <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 text-center text-slate-500">
          Not uploaded.
        </div>
      ) : isPdf && primaryUrl ? (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <div className="w-16 h-20 rounded-md border border-slate-200 bg-white flex flex-col items-center justify-center shrink-0">
              <FileText className="w-7 h-7 text-rose-500" />
              <span className="text-[9px] font-bold mt-1 text-slate-600">PDF</span>
            </div>
            <div className="space-y-2 flex-1">
              <div className="font-bold text-slate-900 dark:text-white">{title} Scan</div>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(primaryUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-[#0167D6] hover:bg-blue-700 !text-white text-[11px] font-semibold transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> View / Read Full PDF
                </a>
                <a
                  href={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(primaryUrl)}&download=1`}
                  download
                  className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </a>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={togglePdfState}
            className="text-[#0167D6] font-semibold text-[11px] hover:underline cursor-pointer"
          >
            {showPdfState ? "Hide Embedded PDF Viewer" : "Open Embedded PDF Viewer"}
          </button>
          {showPdfState && (
            <iframe
              src={`/api/bizpos/pdf-proxy?url=${encodeURIComponent(primaryUrl)}`}
              title={title}
              className="w-full h-72 rounded-lg border border-slate-200"
            />
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {primaryUrl && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-600">Front / Document</div>
              <img
                src={primaryUrl}
                alt={`${title} Front`}
                className="w-full h-40 object-cover rounded-lg border border-slate-200 bg-slate-50"
              />
              <a
                href={primaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0167D6] font-semibold hover:underline"
              >
                <ExternalLink className="w-3 h-3" /> Open Full Image
              </a>
            </div>
          )}
          {backUrl && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-slate-600">Back Side</div>
              <img
                src={backUrl}
                alt={`${title} Back`}
                className="w-full h-40 object-cover rounded-lg border border-slate-200 bg-slate-50"
              />
              <a
                href={backUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#0167D6] font-semibold hover:underline"
              >
                <ExternalLink className="w-3 h-3" /> Open Full Image
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
