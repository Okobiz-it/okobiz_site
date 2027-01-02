"use client";

import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { format } from "@/lib/utils/date";
import { numberToWords } from "@/lib/quotation/number-to-words";
import {
  OkobizHeaderBanner,
  OkobizWatermark,
  OkobizFooterBanner,
  OkobizLetterheadPage,
} from "./okobiz-letterhead-page";
import { paginateMeasured, nextFrame } from "@/lib/quotation/quotation-paginator";
import {
  type QuotationPrintData,
  type QuotationPageModel,
  type AtomicBlock,
  METRICS,
  formatPrice,
  QUOTATION_CSS,
} from "./quotation-print-types";
import {
  SignatoryBlock,
  FirstPageHeader,
  ContinuationHeader,
  TableContinuesNote,
  SoftwareTable,
  QuotationPageShell,
} from "./quotation-print-blocks";
import {
  compileNarrativeText,
  estimateBlockHeight,
  estimateTableRowHeight,
  splitBlockForAvailableHeight,
} from "./quotation-print-text";
import {
  tokenizeHtmlBlocks,
  assembleBlocks,
  buildQuotationPages,
} from "./quotation-print-builder";

export {
  OkobizHeaderBanner,
  OkobizWatermark,
  OkobizFooterBanner,
  OkobizLetterheadPage,
  type QuotationPrintData,
  type QuotationPageModel,
  type AtomicBlock,
  METRICS,
  formatPrice,
  QUOTATION_CSS,
  SignatoryBlock,
  FirstPageHeader,
  ContinuationHeader,
  TableContinuesNote,
  SoftwareTable,
  QuotationPageShell,
  compileNarrativeText,
  estimateBlockHeight,
  estimateTableRowHeight,
  splitBlockForAvailableHeight,
  tokenizeHtmlBlocks,
  assembleBlocks,
  buildQuotationPages,
};

interface QuotationPrintSheetProps {
  data: QuotationPrintData;
  className?: string;
}

export const QuotationPrintSheet: React.FC<QuotationPrintSheetProps> = ({
  data,
  className = "",
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<QuotationPageModel[]>(() => buildQuotationPages(data));
  const [ready, setReady] = useState(false);

  // Stable layout dependency key to prevent infinite re-renders on object identity change
  const layoutKey = useMemo(() => {
    return JSON.stringify({
      ref_no: data.ref_no,
      quote_date: data.quote_date,
      client_name: data.client_name,
      org: data.organization_name,
      addr: data.address,
      phone: data.phone,
      email: data.email,
      subject: data.subject,
      grand_total: data.grand_total,
      in_words: data.in_words,
      rows: data.software_rows,
      terms: data.terms_conditions,
      breakdown: data.project_breakdown,
      reqs: data.client_requirements,
      deliv: data.deliverables,
      notes: data.additional_notes,
      sig_name: data.company_signatory_name,
      sig_title: data.company_signatory_title,
      sig_phone: data.company_phone,
      sig_email: data.company_email,
    });
  }, [data]);

  // Step E: Single-pass real layout pagination with localized element verification
  useLayoutEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }

        const nextPages = await paginateMeasured(data);
        if (cancelled) return;

        if (nextPages && nextPages.length > 0) {
          setPages(nextPages);
        }

        await nextFrame();

        // Check overflow and gap strictly within THIS instance's DOM (no global query contamination!)
        if (rootRef.current) {
          const bodyEls = Array.from(
            rootRef.current.querySelectorAll<HTMLElement>(".quotation-page-body")
          );

          bodyEls.forEach((body, idx) => {
            const overflow = body.scrollHeight - body.clientHeight;
            if (process.env.NODE_ENV === "development" && overflow > 0.5) {
              console.warn(`[QuotationPrintSheet] Page ${idx + 1} overflow: ${overflow.toFixed(1)}px`);
            }

            // Check bottom gap on non-last pages
            if (idx < bodyEls.length - 1) {
              const narrative = body.querySelector<HTMLElement>(".quotation-narrative-flow");
              if (narrative) {
                const freeSpace = narrative.clientHeight - narrative.scrollHeight;
                if (process.env.NODE_ENV === "development" && freeSpace > 24) {
                  console.info(`[QuotationPrintSheet] Page ${idx + 1} bottom gap: ${freeSpace.toFixed(1)}px`);
                }
              }
            }
          });
        }

        if (!cancelled) {
          setReady(true);
        }
      } catch (err) {
        console.warn("[QuotationPrintSheet] Measured pagination error:", err);
        if (!cancelled) {
          setReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [layoutKey]);

  // Re-verify on print event
  useEffect(() => {
    const handleBeforePrint = () => {
      setReady(true);
    };

    window.addEventListener("beforeprint", handleBeforePrint);
    const mediaQuery = window.matchMedia ? window.matchMedia("print") : null;
    const handleMediaChange = (mql: MediaQueryListEvent) => {
      if (mql.matches) setReady(true);
    };
    if (mediaQuery?.addEventListener) {
      mediaQuery.addEventListener("change", handleMediaChange);
    }

    return () => {
      window.removeEventListener("beforeprint", handleBeforePrint);
      if (mediaQuery?.removeEventListener) {
        mediaQuery.removeEventListener("change", handleMediaChange);
      }
    };
  }, []);

  const formattedDate = data.quote_date
    ? format(new Date(data.quote_date), "d MMMM, yyyy")
    : format(new Date(), "d MMMM, yyyy");

  const grandTotalValue = data.grand_total || data.software_amount || 0;
  const formattedGrandTotal = formatPrice(grandTotalValue);
  const inWordsDisplay =
    data.in_words && data.in_words.trim().length > 0
      ? data.in_words
      : numberToWords(grandTotalValue).replace(" Taka Only", " Taka Only.");

  return (
    <div
      ref={rootRef}
      className={`quotation-document font-sans text-zinc-900 bg-white w-[794px] max-w-[794px] mx-auto p-0 print:p-0 print:w-full print:max-w-full print:m-0 print:mx-0 [&_*]:!rounded-none ${className}`}
      data-pagination-ready={ready ? "true" : "false"}
    >
      <style dangerouslySetInnerHTML={{ __html: QUOTATION_CSS }} />

      {/* ------------------------------------------------------------------------ REAL A4 QUOTATION PAGES (SHARED SHELL) ------------------------------------------------------------------------ */}
      {pages.map((page) => (
        <QuotationPageShell
          key={`quotation-page-${page.pageNumber}`}
          data={data}
          formattedDate={formattedDate}
          formattedGrandTotal={formattedGrandTotal}
          inWordsDisplay={inWordsDisplay}
          page={page}
          measureMode={false}
        />
      ))}
    </div>
  );
};
