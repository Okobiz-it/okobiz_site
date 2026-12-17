import type { QuotationColumn, SoftwareRow } from "./quotation-defaults";

export function normalizeTermsHtml(val: string): string {
  return (val || "").trim().replace(/\s+/g, " ");
}

export function buildQuotationPayload(fields: {
  id?: string | number;
  refNo: string;
  quoteDate: string;
  clientName: string;
  organizationName: string;
  address: string;
  phone: string;
  email: string;
  subject: string;
  softwareColumns: QuotationColumn[];
  softwareRows: SoftwareRow[];
  grandTotal: number;
  inWords: string;
  termsContent: string;
  signatoryName: string;
  signatoryTitle: string;
  signatoryPhone: string;
}) {
  return {
    id: fields.id,
    ref_no: fields.refNo.trim(),
    quote_date: fields.quoteDate,
    client_name: fields.clientName.trim(),
    organization_name: fields.organizationName.trim(),
    address: fields.address.trim(),
    phone: fields.phone.trim(),
    email: fields.email.trim(),
    subject: fields.subject.trim(),
    software_columns: fields.softwareColumns,
    software_rows: fields.softwareRows,
    software_amount: fields.grandTotal,
    plan_name: "",
    billing_cycle: "",
    license_fee_title: "",
    license_fee_amount: 0,
    subscription_amount: 0,
    recurring_note: "",
    has_hardware: false,
    hardware_columns: [],
    hardware_rows: [],
    hardware_amount: 0,
    grand_total: fields.grandTotal,
    in_words: fields.inWords,
    project_breakdown: null,
    terms_conditions: fields.termsContent,
    client_requirements: null,
    deliverables: null,
    company_signatory_name: fields.signatoryName,
    company_signatory_title: fields.signatoryTitle,
    company_phone: fields.signatoryPhone,
  };
}

export async function persistQuotationTerms(params: {
  isEdit: boolean;
  quoteId?: string | number;
  termsContent: string;
}): Promise<void> {
  const { isEdit, quoteId, termsContent } = params;

  if (isEdit && quoteId) {
    const resQuote = await fetch(`/api/quotations/${encodeURIComponent(quoteId)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ terms_conditions: termsContent }),
    });
    const resDataQuote = await resQuote.json();
    if (!resQuote.ok || !resDataQuote.success) {
      throw new Error(resDataQuote.message || "Failed to update quotation terms");
    }
  }

  await fetch("/api/quotations/default-terms", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ defaultTerms: termsContent }),
  });
}
