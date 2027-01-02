export type TabKey = "demo" | "paid" | "manual" | "all";
export type DatePreset = "ALL" | "TODAY" | "YESTERDAY" | "THIS_MONTH" | "THIS_YEAR" | "CUSTOM";

export interface BusinessRecord {
  id: number | string;
  name?: string;
  owner_name?: string;
  email?: string;
  contact_number?: string;
  phone?: string;
  address?: string;
  city?: string;
  business_type?: string;
  status?: string;
  rejection_reason?: string | null;
  initial_password?: string | null;
  nid_number?: string | null;
  nid_front?: string | null;
  nid_back?: string | null;
  trade_license_number?: string | null;
  trade_license_doc?: string | null;
  plan_id?: number;
  billing_cycle?: string;
  payment_method?: string | null;
  payment_sender_number?: string | null;
  payment_trx_id?: string | null;
  payment_screenshot?: string | null;
  payment_amount?: string | number | null;
  is_demo?: boolean;
  demo_approved_at?: string | null;
  demo_expires_at?: string | null;
  plan?: {
    id?: number;
    name?: string;
    price_monthly?: string;
    price_annual?: string;
    trial_days?: number;
    max_branches?: number;
    max_staff?: number;
  } | null;
  created_at?: string;
  updated_at?: string;
  approved_at?: string | null;
}

export function formatDateYMD(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function getDateRange(preset: DatePreset): { start?: string; end?: string } {
  const now = new Date();
  if (preset === "TODAY") {
    const s = formatDateYMD(now);
    return { start: s, end: s };
  }
  if (preset === "YESTERDAY") {
    const y = new Date(now.getTime() - 86400000);
    const s = formatDateYMD(y);
    return { start: s, end: s };
  }
  if (preset === "THIS_MONTH") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    return { start: formatDateYMD(start), end: formatDateYMD(now) };
  }
  if (preset === "THIS_YEAR") {
    const start = new Date(now.getFullYear(), 0, 1);
    return { start: formatDateYMD(start), end: formatDateYMD(now) };
  }
  return {};
}

export function generateRandomPassword(length = 10): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export function normalizeWhatsAppPhone(raw?: string | null): string {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("01") && digits.length === 11) return `88${digits}`;
  return digits;
}

export function isPdfUrl(url?: string | null): boolean {
  if (!url) return false;
  return url.toLowerCase().split("?")[0].endsWith(".pdf");
}

export function hasKycOrPaymentDocs(biz: BusinessRecord): boolean {
  return Boolean(
    biz.nid_front ||
      biz.nid_back ||
      biz.trade_license_doc ||
      biz.payment_screenshot ||
      biz.payment_trx_id ||
      biz.payment_sender_number
  );
}

