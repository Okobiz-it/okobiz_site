"use client";

import React from "react";
import { format } from "@/lib/utils/date";
import {
  OkobizHeaderBanner,
  OkobizWatermark,
  OkobizFooterBanner,
} from "./okobiz-letterhead-page";
import {
  type BillRow,
  type BillPrintData,
  type BillPageModel,
  formatBillPrice,
} from "./bill-print-types";

interface BillPageShellProps {
  data: BillPrintData;
  formattedDate: string;
  subTotal: number;
  grandTotal: number;
  inWordsDisplay: string;
  showInWords?: boolean;
  page: BillPageModel;
  measureMode?: boolean;
}

export const BillPageShell: React.FC<BillPageShellProps> = ({
  data,
  formattedDate,
  subTotal,
  grandTotal,
  inWordsDisplay,
  showInWords = true,
  page,
  measureMode = false,
}) => {
  const hasAdvance = Boolean(
    data.has_advance_payment && Number(data.advance_amount || 0) > 0
  );
  const advanceAmount = Number(data.advance_amount || 0);
  const advanceLabel = data.advance_label?.trim() || "Already Paid / Advance";
  const effectiveSubTotal =
    subTotal !== undefined && !isNaN(subTotal) && subTotal > 0
      ? subTotal
      : hasAdvance
      ? grandTotal + advanceAmount
      : grandTotal;
  return (
    <section
      className="quotation-page relative bg-white border border-zinc-200 print:border-none p-0 mb-8 print:mb-0 shadow-sm print:shadow-none w-[210mm] max-w-[210mm] print:w-full print:max-w-full print:m-0 print:mx-0 flex flex-col justify-between overflow-hidden rounded-none"
      style={{
        minHeight: "var(--q-page-h, 296.2mm)",
        height: "var(--q-page-h, 296.2mm)",
        maxHeight: "var(--q-page-h, 296.2mm)",
        pageBreakAfter: page.isLastPage ? "auto" : "always",
        breakAfter: page.isLastPage ? "auto" : "page",
      }}
    >
      {/* Official Okobiz Watermark */}
      <OkobizWatermark />

      {/* Official Header Banner */}
      <OkobizHeaderBanner />

      {/* Content Body */}
      <div
        className="quotation-page-body flex-1 flex flex-col px-[12mm] pb-[8px] print:px-[12mm] print:pb-[8px] relative z-10 bg-transparent"
        style={measureMode ? { overflow: "hidden" } : undefined}
      >
        {/* Header on Page 1 */}
        {page.isFirstPage ? (
          <div className="first-page-header shrink-0 mb-2">
            <div className="flex justify-between items-start text-[13px] font-semibold mb-2.5">
              <div>Date: {formattedDate}</div>
              {data.ref_no && (
                <div className="text-right">
                  <span>Ref. No. </span>
                  <span className="font-bold text-[#1E65B8]">{data.ref_no}</span>
                </div>
              )}
            </div>

            <div className="text-[12px] leading-snug mb-2">
              <div className="font-semibold mb-0.5">To</div>
              {data.client_name && <div className="font-bold text-zinc-900">{data.client_name}</div>}
              {data.organization_name && (
                <div className="text-zinc-800 font-medium">{data.organization_name}</div>
              )}
              {data.address && <div className="text-zinc-600">Location: {data.address}</div>}
              {data.phone && <div className="text-zinc-600">Cell: {data.phone}</div>}
              {data.email && <div className="text-zinc-600">Email: {data.email}</div>}
            </div>

            <div className="text-[13.8px] print:text-[13.8px] font-bold text-zinc-900 mb-3 pb-1 border-b border-zinc-200">
              <span>Sub: </span>
              <span className="underline">{data.subject || "Due Bill for Web & Software Solution"}</span>
            </div>
          </div>
        ) : (
          /* Continuation Header on subsequent pages */
          <div className="continuation-header flex justify-between items-center text-xs font-semibold mb-3.5 pb-1 border-b border-zinc-200 shrink-0">
            <span className="font-bold text-zinc-800">
              Expense Head &amp; Amount (Continued)
            </span>
            <div className="text-right text-zinc-600">
              <span>Ref. No. </span>
              <span className="font-bold text-[#1E65B8]">{data.ref_no}</span>
            </div>
          </div>
        )}

        {/* Bill Table */}
        <div className="quotation-table-wrapper shrink-0 mb-2">
          <div className="border border-zinc-900 overflow-hidden bg-transparent">
            <table
              className="quotation-table w-full text-[12.5px] border-collapse bg-transparent shrink-0"
              style={{ tableLayout: "fixed" }}
            >
              <thead>
                <tr
                  className="bg-[#1E65B8] !text-white font-bold border-b border-zinc-900 print:bg-[#1E65B8] print:text-white"
                  style={{ backgroundColor: "#1E65B8", color: "#ffffff" }}
                >
                  <th
                    style={{ width: "8%", backgroundColor: "#1E65B8", color: "#ffffff" }}
                    className="quotation-th py-2 px-2 text-center text-[12.5px] font-bold uppercase tracking-wider border-r border-white/50 text-white-always !text-white"
                  >
                    <span className="text-white-always !text-white font-bold">SL</span>
                  </th>
                  <th
                    style={{ width: "68%", backgroundColor: "#1E65B8", color: "#ffffff" }}
                    className="quotation-th py-2 px-3 text-left text-[12.5px] font-bold uppercase tracking-wider border-r border-white/50 text-white-always !text-white"
                  >
                    <span className="text-white-always !text-white font-bold">EXPENSE HEAD</span>
                  </th>
                  <th
                    style={{ width: "24%", backgroundColor: "#1E65B8", color: "#ffffff" }}
                    className="quotation-th py-2 px-2 text-center text-[12.5px] font-bold uppercase tracking-wider text-white-always !text-white"
                  >
                    <span className="text-white-always !text-white font-bold">AMOUNT</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-400 bg-transparent">
                {page.rows.map((row, index) => {
                  const slDisplay = row.sl || page.globalStartIdx + index + 1;
                  return (
                    <tr key={index} className="bg-transparent align-top">
                      <td className="py-2 px-2 text-center text-zinc-900 font-semibold border-r border-zinc-900 align-top">
                        {slDisplay}
                      </td>
                      <td className="py-2 px-3 text-left text-zinc-900 font-medium border-r border-zinc-900 whitespace-pre-line leading-snug align-top">
                        {row.expense_head}
                      </td>
                      <td className="py-2 px-2 text-center text-zinc-900 font-semibold align-top">
                        Tk. {formatBillPrice(row.amount)}
                      </td>
                    </tr>
                  );
                })}

                {/* Total & Advance Payment Breakdown (Only on final page) */}
                {page.isLastPage && (
                  hasAdvance ? (
                    <>
                      {/* 1. Subtotal / Total Amount before deduction */}
                      <tr className="border-t-2 border-zinc-900 bg-zinc-50/70 font-bold">
                        <td
                          colSpan={2}
                          className="py-1.5 px-3 text-center text-zinc-900 font-bold border-r border-zinc-900 tracking-wider text-[12.5px]"
                        >
                          Total Amount
                        </td>
                        <td className="py-1.5 px-2 text-center text-zinc-900 font-bold text-[12.5px]">
                          Tk. {formatBillPrice(effectiveSubTotal)}
                        </td>
                      </tr>

                      {/* 2. Less: Already Paid / Advance Amount (Green Color) */}
                      <tr className="border-t border-zinc-400 bg-emerald-50/30 font-bold">
                        <td
                          colSpan={2}
                          className="py-1.5 px-3 text-center font-bold border-r border-zinc-900 tracking-wider text-[12.5px]"
                          style={{ color: "#047857" }}
                        >
                          {advanceLabel}
                        </td>
                        <td
                          className="py-1.5 px-2 text-center font-bold text-[12.5px]"
                          style={{ color: "#059669" }}
                        >
                          Tk. {formatBillPrice(advanceAmount)}
                        </td>
                      </tr>

                      {/* 3. Net Payable Total Due Amount */}
                      <tr className="border-t-2 border-zinc-900 bg-zinc-100 font-bold">
                        <td
                          colSpan={2}
                          className="py-2 px-3 text-center text-zinc-950 font-bold border-r border-zinc-900 tracking-wider uppercase text-[12.5px]"
                        >
                          Total Due Amount
                        </td>
                        <td className="py-2 px-2 text-center text-zinc-950 font-extrabold text-[13px]">
                          Tk. {formatBillPrice(grandTotal)}
                        </td>
                      </tr>
                    </>
                  ) : (
                    <tr className="border-t-2 border-zinc-900 bg-zinc-50/60 font-bold">
                      <td
                        colSpan={2}
                        className="py-2 px-3 text-center text-zinc-900 font-bold border-r border-zinc-900 tracking-wider"
                      >
                        Total Amount
                      </td>
                      <td className="py-2 px-2 text-center text-zinc-900 font-bold">
                        Tk. {formatBillPrice(grandTotal)}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>

          {/* Scope Continues Note (if not last page) */}
          {!page.isLastPage && (
            <div className="table-continues-note text-[10px] text-zinc-500 font-semibold italic text-right mt-1 pb-1 shrink-0">
              Expense items continue on next page
            </div>
          )}
        </div>

        {/* In Words & Bottom-Left Closing Block (Only on final page) */}
        {page.isLastPage && (
          <>
            {showInWords && inWordsDisplay && inWordsDisplay.trim().length > 0 && (
              <div className="text-[13px] font-bold text-zinc-900 mt-2 shrink-0">
                In Words: {inWordsDisplay.endsWith(".") ? inWordsDisplay : `${inWordsDisplay}.`}
              </div>
            )}

            {/* BOTTOM LEFT CLOSING BLOCK (Exact dark bold typography) */}
            <div className="mt-auto pt-6 pb-0.5 select-none shrink-0">
              <div className="text-left">
                <p className="text-[14px] font-extrabold text-zinc-950 dark:text-black mb-3" style={{ color: "#09090b" }}>
                  Thank you
                </p>
                <p className="text-[14px] font-extrabold text-zinc-950 dark:text-black leading-snug" style={{ color: "#09090b" }}>
                  Admin &amp; Accounts
                </p>
                <p className="text-[13.5px] font-bold text-zinc-900 dark:text-black leading-snug" style={{ color: "#09090b" }}>
                  Okobiz
                </p>
              </div>
              <div className="mt-2 text-center text-[11px] print:text-[11px] text-zinc-500 italic select-none">
                *System generated bill. No need to sign
              </div>
            </div>
          </>
        )}
      </div>

      {/* Official Okobiz Footer Banner */}
      <OkobizFooterBanner phone={data.company_phone} email={data.company_email} />
    </section>
  );
};

// ---
// CALIBRATED SYNCHRONOUS INITIALIZER
// Provides instant zero-layout-shift SSR and initial paint
// ---
