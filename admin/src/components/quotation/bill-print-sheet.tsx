"use client";

import React, { useState, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { format } from "@/lib/utils/date";
import { nextFrame } from "@/lib/quotation/quotation-paginator-helpers";
import { QUOTATION_CSS } from "./quotation-print-types";
import {
  type BillRow,
  type BillPrintData,
  type BillPageModel,
  type BillInWordsResolution,
  formatBillPrice,
  resolveBillInWords,
} from "./bill-print-types";
import { BillPageShell } from "./bill-print-shell";
import { buildBillPagesSync, paginateBillMeasured } from "./bill-print-pagination";

export {
  type BillRow,
  type BillPrintData,
  type BillPageModel,
  type BillInWordsResolution,
  formatBillPrice,
  resolveBillInWords,
  BillPageShell,
  buildBillPagesSync,
  paginateBillMeasured,
};

export const BillPrintSheet: React.FC<{ data: BillPrintData }> = ({ data }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const formattedDate = data.quote_date
    ? format(new Date(data.quote_date), "d MMM yyyy")
    : format(new Date(), "d MMM yyyy");

  // Normalize rows
  const allRows: BillRow[] = useMemo(() => {
    if (Array.isArray(data.bill_rows) && data.bill_rows.length > 0) {
      return data.bill_rows.map((r, i) => ({
        sl: r.sl || i + 1,
        expense_head: r.expense_head,
        amount: r.amount,
      }));
    }
    if (Array.isArray(data.software_rows) && data.software_rows.length > 0) {
      return data.software_rows.map((r, i) => ({
        sl: r.sl || i + 1,
        expense_head: r.expense_head || r.scope || "Expense Item",
        amount: r.amount || 0,
      }));
    }
    return [
      {
        sl: 1,
        expense_head: "Website Design & Development",
        amount: 5000,
      },
    ];
  }, [data.bill_rows, data.software_rows]);

  // Calculate Subtotal & Grand Total
  const subTotal = useMemo(() => {
    if (data.sub_total !== undefined && data.sub_total !== null && !isNaN(Number(data.sub_total))) {
      return Number(data.sub_total);
    }
    return allRows.reduce((sum, r) => {
      const val = typeof r.amount === "string" ? parseFloat(r.amount.replace(/[^0-9.-]/g, "")) : r.amount;
      return sum + (isNaN(val) ? 0 : val);
    }, 0);
  }, [data.sub_total, allRows]);

  const hasAdvance = Boolean(
    data.has_advance_payment && Number(data.advance_amount || 0) > 0
  );
  const advanceAmount = Number(data.advance_amount || 0);

  const grandTotal = useMemo(() => {
    if (data.grand_total !== undefined && data.grand_total !== null && !isNaN(Number(data.grand_total))) {
      return Number(data.grand_total);
    }
    return Math.max(0, subTotal - (hasAdvance ? advanceAmount : 0));
  }, [data.grand_total, subTotal, hasAdvance, advanceAmount]);

  const { showInWords, inWordsDisplay } = useMemo(() => {
    return resolveBillInWords(data, subTotal, grandTotal);
  }, [data, subTotal, grandTotal]);

  // Initialize pages with calibrated synchronous layout
  const [pages, setPages] = useState<BillPageModel[]>(() => buildBillPagesSync(allRows, hasAdvance));
  const [ready, setReady] = useState(false);

  // Stable layout dependency key to prevent infinite loops
  const layoutKey = useMemo(() => {
    return JSON.stringify({
      ref_no: data.ref_no,
      date: data.quote_date,
      client: data.client_name,
      org: data.organization_name,
      addr: data.address,
      phone: data.phone,
      email: data.email,
      sub: data.subject,
      sub_total: subTotal,
      has_adv: data.has_advance_payment,
      adv_amt: data.advance_amount,
      adv_lbl: data.advance_label,
      total: grandTotal,
      words: inWordsDisplay,
      show_words: showInWords,
      rows: allRows,
    });
  }, [data, allRows, subTotal, grandTotal, inWordsDisplay, showInWords]);

  // Measured closed-loop pagination
  useLayoutEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
          await document.fonts.ready;
        }

        const nextPages = await paginateBillMeasured(data, allRows);
        if (cancelled) return;

        if (nextPages && nextPages.length > 0) {
          setPages(nextPages);
        }

        await nextFrame();

        if (!cancelled) {
          setReady(true);
        }
      } catch (err) {
        console.warn("[BillPrintSheet] Measured pagination error:", err);
        if (!cancelled) {
          setReady(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [layoutKey]);

  // Handle print events to ensure layout is ready
  useEffect(() => {
    const handleBeforePrint = () => setReady(true);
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

  return (
    <div
      ref={rootRef}
      className="quotation-document font-sans text-zinc-900 bg-transparent w-[210mm] max-w-[210mm] mx-auto p-0 print:p-0 print:w-full print:max-w-full print:m-0 print:mx-0 [&_*]:!rounded-none"
      data-pagination-ready={ready ? "true" : "false"}
    >
      <style dangerouslySetInnerHTML={{ __html: QUOTATION_CSS }} />
      {pages.map((page) => (
        <BillPageShell
          key={`bill-page-${page.pageNumber}`}
          data={data}
          formattedDate={formattedDate}
          subTotal={subTotal}
          grandTotal={grandTotal}
          inWordsDisplay={inWordsDisplay}
          showInWords={showInWords}
          page={page}
          measureMode={false}
        />
      ))}
    </div>
  );
};
