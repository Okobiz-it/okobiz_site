import {
  QuotationColumn,
  SoftwareRow,
  HardwareRow,
} from "./quotation-defaults";

export interface QuotationPrintData {
  id?: number | string;
  _id?: string;
  ref_no: string;
  quote_date: string | Date;
  client_name: string;
  organization_name?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  subject: string;
  software_columns?: QuotationColumn[];
  software_rows?: SoftwareRow[];
  software_amount?: number | string;
  plan_name?: string | null;
  billing_cycle?: string;
  license_fee_title?: string;
  license_fee_amount?: number | string;
  subscription_amount?: number | string;
  recurring_note?: string | null;
  has_hardware?: boolean;
  hardware_columns?: QuotationColumn[];
  hardware_rows?: HardwareRow[];
  hardware_amount?: number | string;
  grand_total: number | string;
  in_words?: string | null;
  project_breakdown?: string | null;
  terms_conditions?: string | null;
  client_requirements?: string | null;
  deliverables?: string | null;
  additional_notes?: string | null;
  company_signatory_name?: string;
  company_signatory_title?: string;
  company_phone?: string;
  company_email?: string;
}

interface QuotationPrintSheetProps {
  data: QuotationPrintData;
  className?: string;
}

export interface QuotationPageModel {
  pageNumber: number;
  isFirstPage: boolean;
  isLastPage: boolean;
  tableChunk?: {
    rows: SoftwareRow[];
    isFirstChunk: boolean;
    isLastChunk: boolean;
  } | null;
  narrativeHtml?: string | null;
  showSignatory?: boolean;
}

export interface AtomicBlock {
  type: string;
  html: string;
  isListItem: boolean;
  listType?: "ol" | "ul";
  itemIndex?: number;
  height: number;
}

// ---
// CALIBRATED METRICS FOR SYNCHRONOUS FALLBACK (SSR & INITIAL PAINT)
// ---
export const METRICS = {
  PARA_CHARS: 112,
  LI_CHARS: 106,
  LINE_H: 12.5 * 1.375, // 17.19px (matched to particulars 12.5px font)
  PARA_MARGIN: 2.0,
  LI_MARGIN: 1.5,
  TABLE_SCOPE_CHARS: 30,
  TABLE_PART_CHARS: 58,
  TABLE_LINE_H: 14.5,
  TABLE_ROW_PAD: 6.0, // py-1 = 4px top + 4px bottom padding
};

export const formatPrice = (val: number | string | undefined | null): string => {
  if (val === undefined || val === null || val === "" || val === 0) return "0/-";
  if (typeof val === "string" && val.includes("/-")) return val;
  const num = typeof val === "string" ? parseFloat(val.replace(/[^0-9.-]/g, "")) : val;
  if (isNaN(num)) return String(val);
  return num.toLocaleString("en-IN") + "/-";
};

// ---
// TOP-LEVEL REUSABLE COMPONENTS
// ---

export const QUOTATION_CSS = `
  /* Core quotation typography & layout */
  .quotation-document {
    --q-page-h: 296.2mm;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
  }
  .quotation-page {
    box-sizing: border-box !important;
    width: 210mm !important;
    min-width: 210mm !important;
    max-width: 210mm !important;
    height: var(--q-page-h, 296.2mm) !important;
    min-height: var(--q-page-h, 296.2mm) !important;
    max-height: var(--q-page-h, 296.2mm) !important;
    overflow: hidden !important;
    position: relative !important;
  }
  .quotation-page-body {
    box-sizing: border-box !important;
    width: 100% !important;
    padding-left: 12mm !important;
    padding-right: 12mm !important;
    padding-bottom: 8px !important;
    padding-top: 0 !important;
    flex: 1 1 0% !important;
    display: flex !important;
    flex-direction: column !important;
    overflow: hidden !important;
  }
  .quotation-table,
  .quotation-table-wrapper {
    table-layout: fixed !important;
    height: auto !important;
    min-height: 0 !important;
    flex-grow: 0 !important;
    flex-shrink: 0 !important;
  }
  .quotation-table,
  .quotation-table tbody,
  .quotation-table tr,
  .quotation-table tfoot {
    border-collapse: collapse !important;
    width: 100% !important;
    background-color: transparent !important;
  }
  .quotation-table tr,
  .quotation-table td,
  .quotation-table th {
    height: auto !important;
    min-height: 0 !important;
    max-height: none !important;
  }
  .quotation-page thead,
  .quotation-page th,
  .quotation-table thead,
  .quotation-table th {
    background-color: #1E65B8 !important;
    color: #ffffff !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
  .quotation-page th *,
  .quotation-table th * {
    color: #ffffff !important;
  }
  .quotation-narrative-flow {
    font-size: 12.5px !important;
    line-height: 1.375 !important;
    color: #27272a !important;
  }
  .quotation-narrative-flow h1 {
    display: block !important;
    font-size: 16px !important;
    font-weight: 800 !important;
    color: #09090b !important;
    margin-top: 8px !important;
    margin-bottom: 3px !important;
    line-height: 1.25 !important;
  }
  .quotation-narrative-flow h2 {
    display: block !important;
    font-size: 14.5px !important;
    font-weight: 700 !important;
    color: #09090b !important;
    margin-top: 6px !important;
    margin-bottom: 2px !important;
    line-height: 1.25 !important;
  }
  .quotation-narrative-flow h3 {
    display: block !important;
    font-size: 13.5px !important;
    font-weight: 700 !important;
    color: #09090b !important;
    margin-top: 5px !important;
    margin-bottom: 2px !important;
    line-height: 1.25 !important;
  }
  .quotation-narrative-flow h4,
  .quotation-narrative-flow h5,
  .quotation-narrative-flow h6 {
    display: block !important;
    font-size: 12.5px !important;
    font-weight: 700 !important;
    color: #09090b !important;
    margin-top: 5px !important;
    margin-bottom: 2px !important;
  }
  .quotation-narrative-flow strong,
  .quotation-narrative-flow b {
    font-weight: 700 !important;
    color: #09090b !important;
  }
  .quotation-narrative-flow em,
  .quotation-narrative-flow i {
    font-style: italic !important;
  }
  .quotation-narrative-flow u {
    text-decoration: underline !important;
    text-underline-offset: 2px !important;
  }
  .quotation-narrative-flow s,
  .quotation-narrative-flow strike,
  .quotation-narrative-flow del {
    text-decoration: line-through !important;
  }
  .quotation-narrative-flow ol {
    display: block !important;
    list-style-type: decimal !important;
    margin: 2px 0 !important;
    padding-left: 20px !important;
  }
  .quotation-narrative-flow ul {
    display: block !important;
    list-style-type: disc !important;
    margin: 2px 0 !important;
    padding-left: 20px !important;
  }
  .quotation-narrative-flow li {
    display: list-item !important;
    margin-bottom: 2.0px !important;
    font-size: 12.5px !important;
    line-height: 1.375 !important;
    color: #27272a !important;
  }
  .quotation-narrative-flow li[data-continued="true"] {
    list-style-type: none !important;
    padding-left: 0 !important;
  }
  .quotation-narrative-flow p {
    margin-bottom: 2.5px !important;
    font-size: 12.5px !important;
    line-height: 1.375 !important;
    color: #27272a !important;
  }
  .quotation-narrative-flow blockquote {
    display: block !important;
    border-left: 3px solid #1E65B8 !important;
    background-color: #f8fafc !important;
    padding: 4px 8px !important;
    margin: 4px 0 !important;
    color: #334155 !important;
    font-style: italic !important;
  }
  .quotation-narrative-flow code {
    display: inline-block !important;
    background-color: #f1f5f9 !important;
    border: 1px solid #cbd5e1 !important;
    border-radius: 2px !important;
    padding: 0 4px !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
    font-size: 10.5px !important;
    color: #0f172a !important;
  }
  .quotation-narrative-flow hr {
    display: block !important;
    border: none !important;
    border-top: 1px solid #cbd5e1 !important;
    margin: 6px 0 !important;
    height: 1px !important;
    width: 100% !important;
  }

  @media print {
    @page {
      size: A4 portrait;
      margin: 0;
    }
    html, body {
      background-color: #ffffff !important;
      color: #000000 !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      margin: 0 !important;
      padding: 0 !important;
      height: auto !important;
      min-height: 100% !important;
      overflow: visible !important;
    }
    .no-print, [data-sonner-toaster], [data-sonner-toast], [aria-live="polite"], [role="status"], header, aside, nav {
      display: none !important;
    }
    .quotation-document {
      --q-page-h: 296.2mm;
      display: block !important;
      margin: 0 !important;
      padding: 0 !important;
      max-width: 210mm !important;
      width: 210mm !important;
      background: #ffffff !important;
    }
    .quotation-page {
      box-sizing: border-box !important;
      width: 210mm !important;
      min-width: 210mm !important;
      max-width: 210mm !important;
      height: var(--q-page-h, 296.2mm) !important;
      min-height: var(--q-page-h, 296.2mm) !important;
      max-height: var(--q-page-h, 296.2mm) !important;
      padding: 0 !important;
      margin: 0 !important;
      box-shadow: none !important;
      border: none !important;
      background: #ffffff !important;
      overflow: hidden !important;
      position: relative !important;
      display: flex !important;
      flex-direction: column !important;
      justify-content: space-between !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    .quotation-page:not(:last-child) {
      page-break-after: always !important;
      break-after: page !important;
    }
    .quotation-page:last-child {
      page-break-after: auto !important;
      break-after: auto !important;
    }
    .quotation-page-body {
      box-sizing: border-box !important;
      width: 100% !important;
      padding-left: 12mm !important;
      padding-right: 12mm !important;
      padding-bottom: 8px !important;
      padding-top: 0 !important;
      flex: 1 1 0% !important;
      display: flex !important;
      flex-direction: column !important;
      overflow: hidden !important;
    }
    .quotation-footer {
      flex-shrink: 0 !important;
      width: 100% !important;
      position: relative !important;
      z-index: 20 !important;
      margin-top: auto !important;
    }
    .quotation-footer,
    .quotation-footer *,
    .text-white-always {
      color: #ffffff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .quotation-footer svg:not(.globe-icon) {
      color: #ffffff !important;
      fill: #ffffff !important;
    }
    .quotation-footer svg.globe-icon {
      fill: none !important;
    }
    .quotation-footer svg.globe-icon circle,
    .quotation-footer svg.globe-icon path.globe-line {
      fill: none !important;
      stroke: #ffffff !important;
      stroke-width: 1.6px !important;
    }
    .quotation-footer svg.globe-icon path.globe-cursor {
      fill: #ffffff !important;
      stroke: #1E65B8 !important;
      stroke-width: 0.8px !important;
    }
  }
`;

// ---
// MAIN QUOTATION PRINT SHEET COMPONENT (INSTRUCTION E)
// ---
