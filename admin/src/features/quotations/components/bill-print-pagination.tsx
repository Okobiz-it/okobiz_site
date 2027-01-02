import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { numberToWords } from "@/lib/quotation/number-to-words";
import { format } from "@/lib/utils/date";
import { QUOTATION_CSS } from "./quotation-print-types";
import { createSandbox, nextFrame } from "@/lib/quotation/quotation-paginator-helpers";
import {
  type BillRow,
  type BillPrintData,
  type BillPageModel,
  resolveBillInWords,
} from "./bill-print-types";
import { BillPageShell } from "./bill-print-shell";

export function buildBillPagesSync(allRows: BillRow[], hasAdvance: boolean = false): BillPageModel[] {
  if (allRows.length === 0) {
    return [
      {
        pageNumber: 1,
        isFirstPage: true,
        isLastPage: true,
        rows: [],
        globalStartIdx: 0,
      },
    ];
  }

  // If <= 17 rows (or 15 with advance breakdown), fits on 1 page completely with total + closing block
  const maxFirstFinal = hasAdvance ? 15 : 17;
  if (allRows.length <= maxFirstFinal) {
    return [
      {
        pageNumber: 1,
        isFirstPage: true,
        isLastPage: true,
        rows: allRows,
        globalStartIdx: 0,
      },
    ];
  }

  const pages: BillPageModel[] = [];
  let remaining = [...allRows];
  let pageNumber = 1;
  let globalStartIdx = 0;

  while (remaining.length > 0) {
    const isFirstPage = pageNumber === 1;

    // Check if remaining rows fit on this page as final page
    const maxOnFinalPage = isFirstPage ? maxFirstFinal : (hasAdvance ? 18 : 20);
    if (remaining.length <= maxOnFinalPage) {
      pages.push({
        pageNumber,
        isFirstPage,
        isLastPage: true,
        rows: remaining,
        globalStartIdx,
      });
      break;
    }

    // Otherwise, pack maximum rows for non-final page
    const maxNonFinal = isFirstPage ? 22 : 25;
    const count = Math.min(remaining.length, maxNonFinal);
    const pageRows = remaining.slice(0, count);
    remaining = remaining.slice(count);

    pages.push({
      pageNumber: pageNumber++,
      isFirstPage,
      isLastPage: false,
      rows: pageRows,
      globalStartIdx,
    });
    globalStartIdx += count;
  }

  return pages;
}

// ---
// REAL CLOSED-LOOP MEASURED PAGINATION ENGINE FOR BILLS
// - Measures real rendered DOM heights in a 210mm isolated sandbox
// - Binary-searches the maximum number of rows that fit without overflowing
// - Eliminates bottom gaps: fills every page right down to the 8px padding!
// ---
export async function paginateBillMeasured(
  data: BillPrintData,
  allRows: BillRow[]
): Promise<BillPageModel[]> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return buildBillPagesSync(allRows, Boolean(data.has_advance_payment && Number(data.advance_amount || 0) > 0));
  }

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const sandbox = createSandbox();
  const host = document.createElement("div");
  sandbox.root.appendChild(host);
  const reactRoot = createRoot(host);

  try {
    const formattedDate = data.quote_date
      ? format(new Date(data.quote_date), "d MMM yyyy")
      : format(new Date(), "d MMM yyyy");

    const subTotal =
      data.sub_total !== undefined && data.sub_total !== null && !isNaN(Number(data.sub_total))
        ? Number(data.sub_total)
        : allRows.reduce((sum, r) => {
            const val = typeof r.amount === "string" ? parseFloat(r.amount.replace(/[^0-9.-]/g, "")) : r.amount;
            return sum + (isNaN(val) ? 0 : val);
          }, 0);

    const hasAdvance = Boolean(
      data.has_advance_payment && Number(data.advance_amount || 0) > 0
    );
    const advanceAmount = Number(data.advance_amount || 0);

    const grandTotal =
      data.grand_total !== undefined && data.grand_total !== null && !isNaN(Number(data.grand_total))
        ? Number(data.grand_total)
        : Math.max(0, subTotal - (hasAdvance ? advanceAmount : 0));

    const { showInWords, inWordsDisplay } = resolveBillInWords(data, subTotal, grandTotal);

    const fits = (body: HTMLElement) => body.scrollHeight - body.clientHeight <= 0;

    const renderCandidate = (pageModel: BillPageModel): HTMLElement => {
      flushSync(() => {
        reactRoot.render(
          <BillPageShell
            data={data}
            formattedDate={formattedDate}
            subTotal={subTotal}
            grandTotal={grandTotal}
            inWordsDisplay={inWordsDisplay}
            showInWords={showInWords}
            page={pageModel}
            measureMode={true}
          />
        );
      });
      return host.querySelector(".quotation-page-body") as HTMLElement;
    };

    // Render initial candidate shell first so letterhead watermark images are mounted
    renderCandidate({
      pageNumber: 1,
      isFirstPage: true,
      isLastPage: true,
      rows: allRows.slice(0, 1),
      globalStartIdx: 0,
    });

    // Await decoding of all letterhead images
    await Promise.all(
      Array.from(sandbox.root.querySelectorAll("img")).map((img) =>
        img.decode ? img.decode().catch(() => {}) : Promise.resolve()
      )
    );

    const pages: BillPageModel[] = [];
    let unallocatedRows = [...allRows];
    let pageNumber = 1;
    let globalStartIdx = 0;

    while (unallocatedRows.length > 0) {
      const isFirstPage = pageNumber === 1;

      // 1. First test: can ALL remaining rows fit on this page as the LAST page (with Total Amount + In Words + Closing block)?
      const testLastBody = renderCandidate({
        pageNumber,
        isFirstPage,
        isLastPage: true,
        rows: unallocatedRows,
        globalStartIdx,
      });

      if (fits(testLastBody)) {
        // Fits completely!
        pages.push({
          pageNumber,
          isFirstPage,
          isLastPage: true,
          rows: unallocatedRows,
          globalStartIdx,
        });
        break;
      }

      // 2. Doesn't fit as last page: this page is a non-last page.
      // Binary search for the MAXIMUM rows that fit on this page with isLastPage: false (with TableContinuesNote)
      let low = 1;
      let high = unallocatedRows.length - 1;
      let bestK = 1;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        const candidateRows = unallocatedRows.slice(0, mid);
        const body = renderCandidate({
          pageNumber,
          isFirstPage,
          isLastPage: false,
          rows: candidateRows,
          globalStartIdx,
        });

        if (fits(body)) {
          bestK = mid;
          low = mid + 1; // Try fitting more rows!
        } else {
          high = mid - 1; // Overflows, reduce!
        }
      }

      const chunk = unallocatedRows.slice(0, bestK);
      unallocatedRows = unallocatedRows.slice(bestK);

      pages.push({
        pageNumber: pageNumber++,
        isFirstPage,
        isLastPage: false,
        rows: chunk,
        globalStartIdx,
      });
      globalStartIdx += bestK;
    }

    // Safety: ensure last page is marked isLastPage
    if (pages.length > 0) {
      pages[pages.length - 1].isLastPage = true;
    }

    return pages;
  } finally {
    try {
      reactRoot.unmount();
      sandbox.dispose();
    } catch {}
  }
}

// ---
// MAIN BILL PRINT SHEET COMPONENT
// ---
