"use client";

import React from "react";
import {
  QuotationColumn,
  SoftwareRow,
  HardwareRow,
  DEFAULT_SOFTWARE_COLUMNS,
  DEFAULT_HARDWARE_COLUMNS,
} from "./quotation-defaults";
import {
  OkobizHeaderBanner,
  OkobizWatermark,
  OkobizFooterBanner,
} from "./okobiz-letterhead-page";
import { type QuotationPrintData, type QuotationPageModel, formatPrice } from "./quotation-print-types";
import { sanitizeHtml } from "@/lib/utils/sanitizeHtml";

export const SignatoryBlock: React.FC<{ data: QuotationPrintData }> = ({ data }) => {
  const signatoryTitleDisplay = (() => {
    const raw = (data.company_signatory_title || "CEO").trim();
    if (/okobiz/i.test(raw)) {
      return raw.replace(/,\s*okobiz/i, " | Okobiz").replace(/\|\s*okobiz/i, "| Okobiz");
    }
    return `${raw} | Okobiz`;
  })();

  return (
    <div className="pt-2 mt-auto pb-0.5 select-none shrink-0 signatory-block">
      <div className="flex justify-between items-end">
        <div>
          <div className="font-bold text-zinc-900 mb-0.5 text-[14px] print:text-[14px]">Thanks &amp; Regards</div>
          <div className="h-10" />
          <div className="font-bold text-zinc-900 text-[14px] print:text-[14px] leading-snug">
            {data.company_signatory_name || "Md. Sorower Jahan"}
          </div>
          <div className="font-semibold text-zinc-700 text-[13px] print:text-[13px] leading-snug">
            {signatoryTitleDisplay}
          </div>
          <div className="text-zinc-600 text-[12.2px] print:text-[12.2px] leading-snug">
            Contact No: {data.company_phone || "+880 1973590937"}
          </div>
        </div>

        <div className="text-right">
          <div className="font-bold text-zinc-900 text-[14px] print:text-[14px] pb-1">
            Client Signature
          </div>
        </div>
      </div>

      <div className="mt-2 text-center text-[11px] print:text-[11px] text-zinc-500 italic select-none">
        *System generated quotation. No need to sign
      </div>
    </div>
  );
};

export const FirstPageHeader: React.FC<{ data: QuotationPrintData; formattedDate: string }> = ({
  data,
  formattedDate,
}) => (
  <div className="first-page-header shrink-0">
    <div className="flex justify-between items-start text-[13px] font-semibold mb-1.5">
      <div>{formattedDate}</div>
      {data.ref_no && (
        <div className="text-right">
          <span>Ref No. </span>
          <span className="font-bold text-[#1E65B8]">{data.ref_no}</span>
        </div>
      )}
    </div>

    <div className="text-[12px] leading-snug mb-1">
      <div className="font-semibold mb-0.5">To</div>
      {data.client_name && <div className="font-bold text-zinc-900">{data.client_name}</div>}
      {data.organization_name && (
        <div className="text-zinc-700 font-medium">{data.organization_name}</div>
      )}
      {data.address && <div className="text-zinc-600">{data.address}</div>}
      {data.phone && <div className="text-zinc-600">Cell: {data.phone}</div>}
      {data.email && <div className="text-zinc-600">Email: {data.email}</div>}
    </div>

    <div className="text-[13.5px] print:text-[13.5px] font-bold text-zinc-900 mb-1.5 pb-0.5 border-b border-zinc-200">
      <span>Subject: </span>
      <span className="underline">{data.subject || "Quotation for Web & Software Solution"}</span>
    </div>
  </div>
);

export const ContinuationHeader: React.FC<{ data: QuotationPrintData }> = ({ data }) => (
  <div className="continuation-header flex justify-between items-center text-xs font-semibold mb-3.5 pb-1 border-b border-zinc-200 shrink-0">
    <span className="font-bold text-zinc-800">
      Scope of Work &amp; Deliverables (Continued)
    </span>
    <div className="text-right text-zinc-600">
      <span>Ref No. </span>
      <span className="font-bold text-[#1E65B8]">{data.ref_no}</span>
    </div>
  </div>
);

export const TableContinuesNote = () => (
  <div className="table-continues-note text-[10px] text-zinc-500 font-semibold italic text-right mt-1 pb-1 shrink-0">
    Scope of work continues on next page â†’
  </div>
);

export const SoftwareTable: React.FC<{
  rows: SoftwareRow[];
  isLast: boolean;
  formattedGrandTotal?: string;
  inWordsDisplay?: string;
}> = ({ rows, isLast, formattedGrandTotal, inWordsDisplay }) => {
  if (!rows || rows.length === 0) return null;
  return (
    <div className="shrink-0 mb-2 quotation-table-wrapper">
      <div className="border border-zinc-900 overflow-hidden bg-transparent">
        <table
          className="quotation-table w-full text-[12.5px] border-collapse bg-transparent shrink-0"
          style={{ tableLayout: "fixed", height: "auto" }}
        >
          <thead>
            <tr
              className="bg-[#1E65B8] !text-white font-bold border-b border-zinc-900 print:bg-[#1E65B8] print:text-white"
              style={{ backgroundColor: "#1E65B8", color: "#ffffff" }}
            >
              <th
                style={{ width: "7%", backgroundColor: "#1E65B8", color: "#ffffff" }}
                className="quotation-th py-1 px-2 text-center text-[12.5px] font-bold uppercase tracking-wider border-r border-white/50 text-white-always !text-white"
              >
                <span className="text-white-always !text-white font-bold">SL</span>
              </th>
              <th
                style={{ width: "28%", backgroundColor: "#1E65B8", color: "#ffffff" }}
                className="quotation-th py-1 px-3 text-left text-[12.5px] font-bold uppercase tracking-wider border-r border-white/50 text-white-always !text-white"
              >
                <span className="text-white-always !text-white font-bold">SCOPE OF WORK</span>
              </th>
              <th
                style={{ width: "51%", backgroundColor: "#1E65B8", color: "#ffffff" }}
                className="quotation-th py-1 px-3 text-left text-[12.5px] font-bold uppercase tracking-wider border-r border-white/50 text-white-always !text-white"
              >
                <span className="text-white-always !text-white font-bold">PARTICULARS</span>
              </th>
              <th
                style={{ width: "14%", backgroundColor: "#1E65B8", color: "#ffffff" }}
                className="quotation-th py-1 px-2 text-center text-[12.5px] font-bold uppercase tracking-wider text-white-always !text-white"
              >
                <span className="text-white-always !text-white font-bold">AMOUNT</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-400 bg-transparent" style={{ backgroundColor: "transparent" }}>
            {rows.map((row, index) => (
              <tr
                key={index}
                className="bg-transparent"
                style={{ backgroundColor: "transparent", height: "auto" }}
              >
                <td
                  className="py-1 px-2 text-center font-bold text-zinc-900 align-top border-r border-zinc-500 w-[7%] bg-transparent text-[12.5px]"
                  style={{ backgroundColor: "transparent" }}
                >
                  {row.sl || index + 1}
                </td>
                <td
                  className="py-1 px-3 font-bold text-zinc-900 align-top border-r border-zinc-500 w-[28%] bg-transparent whitespace-pre-line leading-snug text-[12.5px]"
                  style={{ backgroundColor: "transparent" }}
                >
                  {row.scope}
                </td>
                <td
                  className="py-1 px-3 text-zinc-800 leading-snug align-top border-r border-zinc-500 w-[51%] bg-transparent whitespace-pre-line text-[12.5px]"
                  style={{ backgroundColor: "transparent" }}
                >
                  {row.particulars}
                </td>
                {index === 0 && (
                  <td
                    rowSpan={rows.length}
                    className="py-1 px-2 text-center font-bold text-zinc-900 text-[15px] align-middle bg-transparent w-[14%]"
                    style={{ backgroundColor: "transparent" }}
                  >
                    {formattedGrandTotal}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
          {isLast && (
            <tfoot className="border-t-2 border-zinc-900 bg-transparent" style={{ backgroundColor: "transparent" }}>
              <tr className="bg-transparent font-bold border-b border-zinc-800" style={{ backgroundColor: "transparent" }}>
                <td
                  colSpan={3}
                  className="py-1 px-3.5 text-right text-[12.5px] font-bold text-zinc-900 border-r border-zinc-800 uppercase tracking-wide bg-transparent"
                  style={{ backgroundColor: "transparent" }}
                >
                  Grand Total =
                </td>
                <td
                  className="py-1 px-2.5 text-center text-[13px] font-bold text-zinc-900 bg-transparent"
                  style={{ backgroundColor: "transparent" }}
                >
                  {formattedGrandTotal}
                </td>
              </tr>
              <tr className="bg-transparent font-bold" style={{ backgroundColor: "transparent" }}>
                <td
                  colSpan={4}
                  className="py-1 px-3.5 text-left text-[12.5px] font-bold text-zinc-900 bg-transparent"
                  style={{ backgroundColor: "transparent" }}
                >
                  In Word: {inWordsDisplay}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};

// ---
// SHARED PAGE SHELL COMPONENT (INSTRUCTION B)
// - Both real render and sandbox measure using this EXACT SAME component!
// ---
export const QuotationPageShell: React.FC<{
  data: QuotationPrintData;
  formattedDate: string;
  formattedGrandTotal: string;
  inWordsDisplay: string;
  page: QuotationPageModel;
  measureMode?: boolean;
}> = ({
  data,
  formattedDate,
  formattedGrandTotal,
  inWordsDisplay,
  page,
  measureMode = false,
}) => {
  return (
    <section
      className="quotation-page relative bg-white border border-zinc-200 print:border-none p-0 mb-8 print:mb-0 shadow-sm print:shadow-none w-[210mm] max-w-[210mm] print:w-full print:max-w-full print:m-0 print:mx-0 flex flex-col justify-between overflow-hidden rounded-none"
    >
      <OkobizWatermark />
      <OkobizHeaderBanner />

      <div
        className="quotation-page-body flex-1 flex flex-col px-[12mm] pb-[6px] print:px-[12mm] print:pb-[6px] relative z-10 bg-transparent"
      >
        {page.isFirstPage ? (
          <FirstPageHeader data={data} formattedDate={formattedDate} />
        ) : page.tableChunk ? (
          <ContinuationHeader data={data} />
        ) : null}

        {/* Table Chunk (if any on this page) */}
        {page.tableChunk && (
          <div className="mt-0.5">
            <SoftwareTable
              rows={page.tableChunk.rows}
              isLast={page.tableChunk.isLastChunk}
              formattedGrandTotal={formattedGrandTotal}
              inWordsDisplay={inWordsDisplay}
            />
            {!page.tableChunk.isLastChunk && <TableContinuesNote />}
          </div>
        )}

        {/* Narrative Content */}
        {(measureMode || (page.narrativeHtml && page.narrativeHtml.trim().length > 0)) && (
          <div
            className={`quotation-narrative-flow ${page.tableChunk ? "mt-2.5" : "mt-0"} text-[12.5px] text-zinc-800 leading-snug`}
            style={measureMode ? { flex: "none" } : { flex: "1 1 0%" }}
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(page.narrativeHtml || "") }}
          />
        )}

        {/* Signatory Block */}
        {page.showSignatory && <SignatoryBlock data={data} />}
      </div>

      <OkobizFooterBanner
        phone={data.company_phone}
        email={data.company_email}
      />
    </section>
  );
};

// ---
// DE-DUPLICATED NARRATIVE COMPILER
// ---
