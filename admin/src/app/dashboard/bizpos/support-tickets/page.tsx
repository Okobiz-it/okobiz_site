"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Headphones,
  RefreshCw,
  Search,
  MessageSquare,
  Send,
  X,
  AlertCircle,
  Layers,
  Clock,
  CheckCircle2,
  Wrench,
  Store,
  User,
  Bug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "@/lib/toast";
import { CrmPagination } from "@/components/crm/crm-ui";

interface TicketReply {
  id?: number | string;
  message?: string;
  sender_type?: string; // "SUPER_ADMIN" | "TENANT_USER"
  sender?: { id?: number | string; name?: string; email?: string; role?: string };
  created_at?: string;
}

interface SupportTicket {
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
  replies?: TicketReply[];
  updated_at?: string;
  created_at?: string;
}

const TICKET_STATUSES = ["PENDING", "CHECKING", "WORKING", "TESTING", "SOLVED", "CLOSED"];
const TICKET_PRIORITIES = ["URGENT", "HIGH", "MEDIUM", "LOW"];

function getPriorityClass(priority?: string): string {
  const p = String(priority || "").toUpperCase();
  if (p === "URGENT") return "bg-red-50 text-red-700 border-red-200";
  if (p === "HIGH") return "bg-amber-50 text-amber-700 border-amber-200";
  if (p === "MEDIUM") return "bg-blue-50 text-[#0167D6] border-blue-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

function getStatusClass(status?: string): string {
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

export default function BizPosSupportTicketsPage() {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [businessMap, setBusinessMap] = useState<Record<string, string>>({});
  const [categoryList, setCategoryList] = useState<string[]>([]);

  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const limit = 20;

  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [businessFilter, setBusinessFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Thread Drawer / Modal
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [loadingThread, setLoadingThread] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (businessFilter !== "ALL") params.set("businessId", businessFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      if (priorityFilter !== "ALL") params.set("priority", priorityFilter);
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(`/api/bizpos/support-tickets?${params.toString()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        setApiError(json.message || "Failed to load support tickets");
        setTickets([]);
      } else {
        const list: SupportTicket[] = Array.isArray(json.data) ? json.data : [];
        setTickets(list);
        if (json.counts && typeof json.counts === "object") {
          setCounts(json.counts);
        }
        const pag = json.pagination || {};
        setTotalItems(Number(pag.total ?? list.length));
        setTotalPages(Math.max(1, Number(pag.totalPages ?? 1)));

        // Accumulate known businesses & categories so dropdowns don't go blank when filtering
        setBusinessMap((prev) => {
          const next = { ...prev };
          for (const t of list) {
            const bid = String(t.business_id || t.business?.id || "");
            const bname = t.business?.name || "";
            if (bid && bname) next[bid] = bname;
          }
          return next;
        });
        setCategoryList((prev) => {
          const set = new Set(prev);
          for (const t of list) {
            if (t.category) set.add(t.category);
          }
          return Array.from(set);
        });
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }, [page, businessFilter, statusFilter, categoryFilter, priorityFilter, search]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  useEffect(() => {
    setPage(1);
  }, [businessFilter, statusFilter, categoryFilter, priorityFilter, search]);

  const handleStatusChange = async (ticket: SupportTicket, newStatus: string) => {
    const res = await fetch("/api/bizpos/support-tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId: ticket.id, status: newStatus }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success(`Ticket ${ticket.ticket_no || ticket.id} marked ${newStatus}`);
      loadTickets();
      if (activeTicket && activeTicket.id === ticket.id) {
        setActiveTicket({ ...activeTicket, status: newStatus });
      }
    } else {
      toast.error(json.message || "Failed to update status");
    }
  };

  const handlePriorityChange = async (ticket: SupportTicket, newPriority: string) => {
    const res = await fetch(`/api/bizpos/support-tickets/${encodeURIComponent(String(ticket.id))}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priority: newPriority }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      toast.success(`Priority updated to ${newPriority}`);
      loadTickets();
      if (activeTicket && activeTicket.id === ticket.id) {
        setActiveTicket({ ...activeTicket, priority: newPriority });
      }
    } else {
      toast.error(json.message || "Failed to update priority");
    }
  };

  const openThread = async (ticket: SupportTicket) => {
    setActiveTicket(ticket);
    setLoadingThread(true);
    try {
      const res = await fetch(`/api/bizpos/support-tickets/${encodeURIComponent(String(ticket.id))}`);
      const json = await res.json();
      if (res.ok && json.success && json.data) {
        setActiveTicket(json.data);
      }
    } finally {
      setLoadingThread(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    setSendingReply(true);
    try {
      const res = await fetch(
        `/api/bizpos/support-tickets/${encodeURIComponent(String(activeTicket.id))}/replies`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: replyText.trim() }),
        }
      );
      const json = await res.json();
      if (res.ok && json.success) {
        toast.success("Reply sent");
        setReplyText("");
        openThread(activeTicket);
        loadTickets();
      } else {
        toast.error(json.message || "Failed to send reply");
      }
    } finally {
      setSendingReply(false);
    }
  };

  const kpiCards = [
    {
      key: "ALL",
      label: "ALL TICKETS",
      value: counts.TOTAL ?? counts.ALL ?? totalItems,
      color: "text-slate-900 dark:text-white",
      icon: Layers,
    },
    {
      key: "PENDING",
      label: "PENDING",
      value: counts.PENDING ?? 0,
      color: "text-amber-600",
      icon: Clock,
    },
    {
      key: "CHECKING",
      label: "CHECKING",
      value: counts.CHECKING ?? 0,
      color: "text-[#0167D6]",
      icon: Search,
    },
    {
      key: "WORKING",
      label: "WORKING",
      value: counts.WORKING ?? 0,
      color: "text-indigo-600",
      icon: Wrench,
    },
    {
      key: "SOLVED",
      label: "SOLVED",
      value: counts.SOLVED ?? 0,
      color: "text-emerald-600",
      icon: CheckCircle2,
    },
  ];

  const threadReplies: TicketReply[] = activeTicket?.replies || [];
  const businessEntries = useMemo(() => Object.entries(businessMap), [businessMap]);

  return (
    <div className="space-y-5 w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                Central Support Helpdesk
              </h1>
              <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-semibold">
                Platform Multi-Tenant
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Manage support requests, bugs, and feature queries from all tenant businesses.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={loadTickets}
          className="h-9 text-xs cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh Tickets
        </Button>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">BizPos Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {kpiCards.map((k) => {
          const Icon = k.icon;
          const active = statusFilter === k.key;
          return (
            <button
              key={k.key}
              type="button"
              onClick={() => setStatusFilter(k.key)}
              className={`text-left p-4 rounded-xl border transition cursor-pointer bg-white dark:bg-slate-900 ${
                active
                  ? "border-[#0167D6] ring-1 ring-[#0167D6]/30 shadow-xs"
                  : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  {k.label}
                </span>
                <Icon className="w-4 h-4 text-slate-500" />
              </div>
              <div className={`text-2xl font-bold font-mono mt-1.5 ${k.color}`}>
                {k.value}
              </div>
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket #, business, user..."
              className="pl-9 h-9 text-xs"
            />
          </div>
          <select
            value={businessFilter}
            onChange={(e) => setBusinessFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs"
          >
            <option value="ALL">All Businesses</option>
            {businessEntries.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs"
          >
            <option value="ALL">All Status</option>
            {TICKET_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs"
          >
            <option value="ALL">All Categories</option>
            {categoryList.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs"
          >
            <option value="ALL">All Priorities</option>
            {TICKET_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </Card>

      {/* Tickets Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500">
              <tr>
                <th className="py-3 px-4">Ticket No</th>
                <th className="py-3 px-3">Business Name</th>
                <th className="py-3 px-3">User</th>
                <th className="py-3 px-3">Subject</th>
                <th className="py-3 px-3">Category</th>
                <th className="py-3 px-3">Priority</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Last Updated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    Loading support tickets...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-10 text-center text-slate-400">
                    No support tickets found.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => {
                  const replyCount = t._count?.replies ?? t.replies?.length ?? 0;
                  const unreadCount = Number(t.unread_count || 0);

                  return (
                    <tr
                      key={String(t.id)}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-[#0167D6] whitespace-nowrap">
                        {t.ticket_no || `TCK-${t.id}`}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Store className="w-3.5 h-3.5 text-slate-500" />
                          {t.business?.name || "—"}
                        </div>
                        {t.business?.contact_number && (
                          <div className="text-[10px] text-slate-600 dark:text-slate-400 font-mono">
                            {t.business.contact_number}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-500" />
                          {t.user?.name || "—"}
                        </div>
                        {t.user?.email && (
                          <div className="text-[10px] text-slate-600 dark:text-slate-400">{t.user.email}</div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white max-w-[220px] truncate">
                          {t.subject || "Support Request"}
                        </div>
                        {t.message && (
                          <div className="text-[11px] text-slate-600 dark:text-slate-400 max-w-[220px] truncate">
                            {t.message}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <Badge className="text-[10px] bg-red-50 text-red-700 border-red-200 gap-1">
                          <Bug className="w-2.5 h-2.5" />
                          {t.category || "General"}
                        </Badge>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={String(t.priority || "MEDIUM").toUpperCase()}
                          onChange={(e) => handlePriorityChange(t, e.target.value)}
                          className={`h-7 rounded-full border px-2 text-[10px] font-bold cursor-pointer ${getPriorityClass(
                            t.priority
                          )}`}
                        >
                          {TICKET_PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={String(t.status || "PENDING").toUpperCase()}
                          onChange={(e) => handleStatusChange(t, e.target.value)}
                          className={`h-7 rounded-lg border px-2 text-[11px] font-semibold cursor-pointer ${getStatusClass(
                            t.status
                          )}`}
                        >
                          {TICKET_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {t.updated_at || t.created_at
                          ? new Date(String(t.updated_at || t.created_at)).toLocaleString()
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="relative inline-block">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openThread(t)}
                            className="h-7 px-2.5 text-[11px] border-blue-200 text-[#0167D6] hover:bg-blue-50 cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3 mr-1" /> Reply ({replyCount})
                          </Button>
                          {unreadCount > 0 && (
                            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-rose-600 !text-white text-[9px] font-bold flex items-center justify-center">
                              {unreadCount}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <CrmPagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          startIndex={totalItems === 0 ? 0 : (page - 1) * limit + 1}
          endIndex={Math.min(page * limit, totalItems)}
          itemLabel="tickets"
          onPageChange={setPage}
        />
      </Card>

      {/* Threaded Conversation Modal */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#0167D6]">
                    {activeTicket.ticket_no || `TCK-${activeTicket.id}`}
                  </span>
                  <Badge className={`text-[10px] ${getStatusClass(activeTicket.status)}`}>
                    {activeTicket.status || "PENDING"}
                  </Badge>
                  <Badge className={`text-[10px] ${getPriorityClass(activeTicket.priority)}`}>
                    {activeTicket.priority || "MEDIUM"}
                  </Badge>
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">
                  {activeTicket.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 overflow-y-auto flex-1 min-h-0 text-xs">
              {/* Original Message */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                  <strong className="text-slate-700 dark:text-slate-300">
                    {activeTicket.user?.name || "Tenant User"} (
                    {activeTicket.business?.name || "Business"})
                  </strong>
                  <span>
                    {activeTicket.created_at
                      ? new Date(activeTicket.created_at).toLocaleString()
                      : ""}
                  </span>
                </div>
                <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                  {activeTicket.message || "—"}
                </div>
                {Array.isArray(activeTicket.attachments) && activeTicket.attachments.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {activeTicket.attachments.map((att, idx) => (
                      <a key={idx} href={att} target="_blank" rel="noreferrer">
                        <img
                          src={att}
                          alt={`Attachment ${idx + 1}`}
                          className="h-24 w-32 object-cover rounded-lg border border-slate-200"
                        />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Replies Thread */}
              {loadingThread ? (
                <div className="py-4 text-center text-slate-400">Loading replies...</div>
              ) : threadReplies.length === 0 ? (
                <div className="py-4 text-center text-slate-400">No replies yet.</div>
              ) : (
                threadReplies.map((r, idx) => {
                  const isAdmin =
                    String(r.sender_type || "").toUpperCase() === "SUPER_ADMIN" ||
                    String(r.sender?.role || "").toUpperCase() === "SUPER_ADMIN";
                  return (
                    <div
                      key={String(r.id || idx)}
                      className={`p-3.5 rounded-xl border ${
                        isAdmin
                          ? "bg-blue-50/70 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900 ml-6"
                          : "bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 mr-6"
                      }`}
                    >
                      <div className="flex justify-between text-[10px] text-slate-600 dark:text-slate-400 mb-1">
                        <strong className={isAdmin ? "text-[#0167D6]" : "text-slate-800 dark:text-slate-200"}>
                          {r.sender?.name || (isAdmin ? "Super Admin" : "Customer")}
                        </strong>
                        <span>
                          {r.created_at ? new Date(r.created_at).toLocaleString() : ""}
                        </span>
                      </div>
                      <div className="whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                        {r.message || ""}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSendReply}
              className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 flex gap-2"
            >
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply to this support ticket..."
                className="text-xs bg-white dark:bg-slate-900"
                required
              />
              <Button
                type="submit"
                disabled={sendingReply}
                className="bg-[#0167D6] hover:bg-blue-700 !text-white text-xs cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5 mr-1.5" />
                {sendingReply ? "Sending..." : "Send Reply"}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
