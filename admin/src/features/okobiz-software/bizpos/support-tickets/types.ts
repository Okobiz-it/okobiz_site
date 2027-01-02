export interface BizPosTicketReply {
  id?: number | string;
  message?: string;
  sender_type?: string; // "SUPER_ADMIN" | "TENANT_USER"
  sender?: { id?: number | string; name?: string; email?: string; role?: string };
  created_at?: string;
}

export interface BizPosSupportTicket {
  id: number | string;
  ticket_no?: string;
  business_id?: number | string;
  business?: {
    id?: number | string;
    name?: string;
    email?: string;
    contact_number?: string;
    owner_name?: string;
  };
  user?: {
    id?: number | string;
    name?: string;
    email?: string;
    phone?: string;
    role?: string;
  };
  subject?: string;
  message?: string;
  category?: string;
  priority?: string;
  status?: string;
  attachments?: string[] | null;
  unread_count?: number;
  _count?: { replies?: number };
  replies?: BizPosTicketReply[];
  updated_at?: string;
  created_at?: string;
}

export const BIZPOS_TICKET_STATUSES = [
  "PENDING",
  "CHECKING",
  "WORKING",
  "TESTING",
  "SOLVED",
  "CLOSED",
];

export const BIZPOS_TICKET_PRIORITIES = ["URGENT", "HIGH", "MEDIUM", "LOW"];

export function getBizPosPriorityClass(priority?: string): string {
  const p = String(priority || "").toUpperCase();
  if (p === "URGENT") return "bg-red-50 text-red-700 border-red-200";
  if (p === "HIGH") return "bg-amber-50 text-amber-700 border-amber-200";
  if (p === "MEDIUM") return "bg-blue-50 text-[#0167D6] border-blue-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

export function getBizPosStatusClass(status?: string): string {
  const s = String(status || "").toUpperCase();
  if (s === "SOLVED" || s === "RESOLVED" || s === "CLOSED") {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (s === "WORKING" || s === "IN_PROGRESS" || s === "TESTING") {
    return "bg-blue-50 text-[#0167D6] border-blue-200";
  }
  if (s === "CHECKING") {
    return "bg-indigo-50 text-indigo-700 border-indigo-200";
  }
  return "bg-amber-50 text-amber-700 border-amber-200";
}
