export type RestobizTabKey = "registrations" | "paid" | "demo_requests";
export type RestobizTimeframe =
  | "all"
  | "today"
  | "yesterday"
  | "this_month"
  | "last_month"
  | "this_year"
  | "custom";

export interface RestaurantVerification {
  _id?: string;
  id?: string;
  name: string;
  owner_name?: string;
  email?: string;
  contact_number?: string;
  address?: string;
  status?: "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED" | string;
  plan_id?: {
    _id?: string;
    name?: string;
    price?: number;
    monthly_price?: number;
    trial_days?: number;
  } | string | null;
  billing_cycle?: "MONTHLY" | "HALF_YEARLY" | "ANNUAL" | string;
  is_demo?: boolean;
  has_paid_license_fee?: boolean;
  demo_approved_at?: string | null;
  demo_expires_at?: string | null;
  subscription_start?: string | null;
  subscription_end?: string | null;
  drug_license_number?: string | null;
  drug_license_doc?: string | null;
  trade_license_number?: string | null;
  trade_license_doc?: string | null;
  nid_number?: string | null;
  nid_front_doc?: string | null;
  nid_back_doc?: string | null;
  payment_method?: string | null;
  payment_trx_id?: string | null;
  payment_amount?: number | string | null;
  payment_screenshot?: string | null;
  sender_number?: string | null;
  rejection_reason?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export function getRestaurantId(r: RestaurantVerification): string {
  return String(r._id || r.id || "");
}

export function getPlanName(r: RestaurantVerification): string {
  if (r.plan_id && typeof r.plan_id === "object" && r.plan_id.name) {
    return r.plan_id.name;
  }
  return r.is_demo ? "Trial / Demo" : "Standard Plan";
}

export function hasAnyRestobizDocs(r: RestaurantVerification): boolean {
  return Boolean(
    r.nid_front_doc ||
      r.nid_back_doc ||
      r.trade_license_doc ||
      r.drug_license_doc ||
      r.payment_screenshot
  );
}

export function generateStrongPassword(length = 12): string {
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
