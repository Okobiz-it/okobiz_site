import { numberToWords } from "@/lib/quotation/number-to-words";

export interface BillRow {
  sl?: number | string;
  expense_head: string;
  amount: number | string;
}

export interface BillPrintData {
  id?: string;
  _id?: string;
  ref_no?: string;
  quote_date?: string | Date;
  client_name?: string;
  organization_name?: string;
  address?: string;
  phone?: string;
  email?: string;
  subject?: string;
  bill_rows?: BillRow[];
  software_rows?: any[];
  sub_total?: number;
  has_advance_payment?: boolean;
  advance_amount?: number;
  advance_label?: string;
  grand_total?: number;
  software_amount?: number;
  in_words?: string;
  additional_notes?: string;
  company_phone?: string;
  company_email?: string;
}

export interface BillPageModel {
  pageNumber: number;
  isFirstPage: boolean;
  isLastPage: boolean;
  rows: BillRow[];
  globalStartIdx: number;
}

export const formatBillPrice = (val: number | string | undefined | null): string => {
  if (val === undefined || val === null || val === "") return "0/-";
  const num = typeof val === "string" ? parseFloat(val.replace(/[^0-9.-]/g, "")) : val;
  if (isNaN(num)) return String(val);
  return num.toLocaleString("en-IN") + "/-";
};

// ---
// Resolution helper: when Total Due Amount is 0, "In Words" disappears.
// When client paid something, prioritize TOTAL DUE AMOUNT.
// When client did not pay something, prioritize TOTAL AMOUNT.
// ---
export interface BillInWordsResolution {
  showInWords: boolean;
  inWordsDisplay: string;
}

export function resolveBillInWords(
  data: BillPrintData,
  subTotal: number,
  grandTotal: number
): BillInWordsResolution {
  const hasAdvance = Boolean(
    data.has_advance_payment && Number(data.advance_amount || 0) > 0
  );
  const advanceAmount = Number(data.advance_amount || 0);

  // If client paid something: always prioritize TOTAL DUE AMOUNT
  if (hasAdvance) {
    const dueAmount = Math.max(0, subTotal - advanceAmount);

    // When the total due amount is zero, In Words disappears from the bill (client has fully paid)
    if (dueAmount <= 0) {
      return { showInWords: false, inWordsDisplay: "" };
    }

    const words = numberToWords(dueAmount).replace(" Taka Only", " Taka Only.");
    return { showInWords: true, inWordsDisplay: words };
  }

  // If client did NOT pay something: reflect TOTAL AMOUNT (subTotal)
  const totalAmount = subTotal > 0 ? subTotal : Math.max(0, grandTotal);
  if (totalAmount <= 0) {
    return { showInWords: false, inWordsDisplay: "" };
  }

  const words =
    data.in_words && data.in_words.trim().length > 0 && !data.in_words.includes("Zero")
      ? data.in_words
      : numberToWords(totalAmount).replace(" Taka Only", " Taka Only.");

  return { showInWords: true, inWordsDisplay: words };
}

// ---
// SHARED BILL PAGE SHELL COMPONENT
// - Both real render and sandbox measurement use this exact component!
// ---
