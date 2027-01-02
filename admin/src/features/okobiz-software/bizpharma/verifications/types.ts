export type TabKey = "registrations" | "demo_requests" | "renewals";
export type DatePreset = "all" | "today" | "7d" | "30d" | "custom";

export interface VerificationsMetrics {
  pendingReview?: number;
  total?: number;
  [key: string]: number | undefined;
}

export interface PharmacyVerification {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  tier?: string;
  isActive?: boolean;
  verificationStatus: string;
  generatedPassword?: string | null;
  hasGeneratedPassword?: boolean;
  nidNumber?: string | null;
  nidDocUrl?: string | null;
  nidFrontUrl?: string | null;
  nidBackUrl?: string | null;
  tradeLicenseNumber?: string | null;
  tradeLicenseDocUrl?: string | null;
  tradeLicenseFrontUrl?: string | null;
  tradeLicenseBackUrl?: string | null;
  drugLicenseNumber?: string | null;
  drugLicenseDocUrl?: string | null;
  drugLicenseFrontUrl?: string | null;
  drugLicenseBackUrl?: string | null;
  pendingPlanId?: string | null;
  pendingBillingCycle?: string | null;
  paymentMethod?: string | null;
  manualPaymentNumber?: string | null;
  manualPaymentTrxId?: string | null;
  manualPaymentDocUrl?: string | null;
  manualPaymentAmount?: string | number | null;
  voucherNumber?: string | null;
  isDemo?: boolean;
  demoExpiresAt?: string | null;
  createdAt?: string;
  owner?: {
    id?: string;
    name?: string;
    email?: string;
    phone?: string | null;
    username?: string;
  } | null;
  payment?: {
    id?: string;
    amount?: string | number;
    currency?: string;
    tranId?: string | null;
    voucherNumber?: string | null;
    status?: string;
    paymentMethod?: string | null;
    senderNumber?: string | null;
    screenshotUrl?: string | null;
    type?: string | null;
  } | null;
  subscription?: {
    id?: string;
    status?: string;
    startDate?: string;
    endDate?: string;
    plan?: {
      id?: string;
      name?: string;
      tier?: string;
      price?: string | number;
      billingCycle?: string;
    } | null;
  } | null;
}

export interface PendingRenewal {
  id: string;
  tenantId?: string;
  amount?: string | number;
  currency?: string;
  tranId?: string | null;
  paymentMethod?: string | null;
  senderNumber?: string | null;
  screenshotUrl?: string | null;
  status?: string;
  type?: string;
  createdAt?: string;
  tenant?: { id?: string; name?: string; email?: string; phone?: string } | null;
  plan?: { id?: string; name?: string; price?: string | number; billingCycle?: string } | null;
}

export function generateRandomPassword(length = 12): string {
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

export function hasAnyKycOrPayment(p: PharmacyVerification): boolean {
  return Boolean(
    p.nidFrontUrl ||
      p.nidBackUrl ||
      p.nidDocUrl ||
      p.tradeLicenseFrontUrl ||
      p.tradeLicenseBackUrl ||
      p.tradeLicenseDocUrl ||
      p.drugLicenseFrontUrl ||
      p.drugLicenseBackUrl ||
      p.drugLicenseDocUrl ||
      p.manualPaymentDocUrl ||
      p.payment?.screenshotUrl
  );
}
