export interface BizPharmaAttachmentItem {
  url: string;
  type?: string;
}

export interface BizPharmaTicketReply {
  id: number | string;
  ticket_id?: number | string;
  sender_id?: string;
  sender_type?: string;
  message: string;
  attachments?: Array<BizPharmaAttachmentItem | string> | null;
  created_at?: string;
}

export interface BizPharmaSupportTicket {
  id: number | string;
  ticket_no?: string;
  business_id?: string;
  subject: string;
  message: string;
  category?: string;
  priority?: string;
  status: string;
  attachments?: Array<BizPharmaAttachmentItem | string> | null;
  unread_count?: number;
  reply_count?: number;
  tenant?: { id?: string; name?: string; phone?: string; email?: string } | null;
  creator?: { id?: string; name?: string; email?: string; phone?: string } | null;
  updated_at?: string;
  created_at?: string;
}

export const BIZPHARMA_TICKET_STATUSES = [
  "PENDING",
  "CHECKING",
  "WORKING",
  "TESTING",
  "SOLVED",
  "CLOSED",
];
export const BIZPHARMA_TICKET_CATEGORIES = ["BUG", "FEATURE", "QUERY"];
export const BIZPHARMA_TICKET_PRIORITIES = ["URGENT", "HIGH", "MEDIUM", "LOW"];

export function getBizPharmaPriorityClass(priority?: string): string {
  const p = String(priority || "").toUpperCase();
  if (p === "URGENT") return "bg-red-50 text-red-700 border-red-200";
  if (p === "HIGH") return "bg-amber-50 text-amber-700 border-amber-200";
  if (p === "MEDIUM") return "bg-blue-50 text-[#0167D6] border-blue-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

export function getBizPharmaStatusClass(status?: string): string {
  const s = String(status || "").toUpperCase();
  if (s === "SOLVED" || s === "RESOLVED" || s === "CLOSED") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s === "WORKING" || s === "TESTING") {
    return "bg-blue-50 text-[#0167D6] border-blue-200";
  }
  if (s === "CHECKING") {
    return "bg-indigo-50 text-indigo-700 border-indigo-200";
  }
  return "bg-amber-50 text-amber-700 border-amber-200";
}
