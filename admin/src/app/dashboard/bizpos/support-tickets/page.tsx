"use client";

import React, { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import {
  Headphones, RefreshCw, Search, MessageSquare, Send, X, AlertCircle,
  Layers, Clock, CheckCircle2, Wrench, Store, User, Bug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { CrmPagination } from "@/components/crm/crm-ui";
import SupportTicketThreadModal from "@/components/biz-shared/SupportTicketThreadModal";
import BizPosTicketTable from "./BizPosTicketTable";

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
  const queryClient = useQueryClient();
  const [businessMap, setBusinessMap] = useState<Record<string, string>>({});
  const [categoryList, setCategoryList] = useState<string[]>([]);

  const [page, setPage] = useState(1);
  const limit = 20;

  const [search, setSearch] = useState("");
  const [businessFilter, setBusinessFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Thread Drawer / Modal
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState("");

  const filterParams = useMemo(
    () => ({
      page,
      limit,
      businessFilter,
      statusFilter,
      categoryFilter,
      priorityFilter,
      search: search.trim(),
    }),
    [page, limit, businessFilter, statusFilter, categoryFilter, priorityFilter, search]
  );

  const ticketsQuery = useQuery({
    queryKey: queryKeys.bizpos.tickets(filterParams),
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (businessFilter !== "ALL") params.set("businessId", businessFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      if (priorityFilter !== "ALL") params.set("priority", priorityFilter);
      if (search.trim()) params.set("search", search.trim());
      return apiJson<{
        success: boolean;
        data?: SupportTicket[];
        counts?: Record<string, number>;
        pagination?: { total?: number; totalPages?: number };
      }>(`/api/bizpos/support-tickets?${params.toString()}`);
    },
    placeholderData: keepPreviousData,
  });

  const tickets = ticketsQuery.data?.data ?? [];
  const counts = ticketsQuery.data?.counts ?? {};
  const totalItems = Number(ticketsQuery.data?.pagination?.total ?? tickets.length);
  const totalPages = Math.max(1, Number(ticketsQuery.data?.pagination?.totalPages ?? 1));
  const loading = ticketsQuery.isLoading || (ticketsQuery.isFetching && !ticketsQuery.data);
  const apiError = ticketsQuery.error instanceof Error ? ticketsQuery.error.message : null;

  useEffect(() => {
    if (tickets.length === 0) return;
    setBusinessMap((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const t of tickets) {
        const bid = String(t.business_id || t.business?.id || "");
        const bname = t.business?.name || "";
        if (bid && bname && next[bid] !== bname) {
          next[bid] = bname;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
    setCategoryList((prev) => {
      const set = new Set(prev);
      for (const t of tickets) {
        if (t.category) set.add(t.category);
      }
      return set.size === prev.length ? prev : Array.from(set);
    });
  }, [tickets]);

  const threadQuery = useQuery({
    queryKey: queryKeys.bizpos.ticketDetail(activeTicket?.id ?? ""),
    queryFn: () =>
      apiJson<{ success: boolean; data?: SupportTicket }>(
        `/api/bizpos/support-tickets/${encodeURIComponent(String(activeTicket!.id))}`
      ),
    enabled: Boolean(activeTicket?.id),
  });

  const loadingThread = threadQuery.isFetching && !threadQuery.data;

  useEffect(() => {
    if (activeTicket && threadQuery.data?.data) {
      setActiveTicket(threadQuery.data.data);
    }
  }, [threadQuery.data, activeTicket?.id]);

  useEffect(() => {
    setPage(1);
  }, [businessFilter, statusFilter, categoryFilter, priorityFilter, search]);

  const statusMutation = useMutation({
    mutationFn: ({ ticket, newStatus }: { ticket: SupportTicket; newStatus: string }) =>
      apiJson("/api/bizpos/support-tickets", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: ticket.id, status: newStatus }),
      }),
    onSuccess: (_data, { ticket, newStatus }) => {
      toast.success(`Ticket ${ticket.ticket_no || ticket.id} marked ${newStatus}`);
      if (activeTicket && activeTicket.id === ticket.id) {
        setActiveTicket({ ...activeTicket, status: newStatus });
      }
      void queryClient.invalidateQueries({ queryKey: ["bizpos", "tickets"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.ticketDetail(ticket.id) });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    },
  });

  const priorityMutation = useMutation({
    mutationFn: ({ ticket, newPriority }: { ticket: SupportTicket; newPriority: string }) =>
      apiJson(`/api/bizpos/support-tickets/${encodeURIComponent(String(ticket.id))}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priority: newPriority }),
      }),
    onSuccess: (_data, { ticket, newPriority }) => {
      toast.success(`Priority updated to ${newPriority}`);
      if (activeTicket && activeTicket.id === ticket.id) {
        setActiveTicket({ ...activeTicket, priority: newPriority });
      }
      void queryClient.invalidateQueries({ queryKey: ["bizpos", "tickets"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.ticketDetail(ticket.id) });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update priority");
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ ticketId, message }: { ticketId: number | string; message: string }) =>
      apiJson(`/api/bizpos/support-tickets/${encodeURIComponent(String(ticketId))}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      }),
    onSuccess: (_data, { ticketId }) => {
      toast.success("Reply sent");
      setReplyText("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpos.ticketDetail(ticketId) });
      void queryClient.invalidateQueries({ queryKey: ["bizpos", "tickets"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to send reply");
    },
  });

  const sendingReply = replyMutation.isPending;

  const handleStatusChange = (ticket: SupportTicket, newStatus: string) => {
    statusMutation.mutate({ ticket, newStatus });
  };

  const handlePriorityChange = (ticket: SupportTicket, newPriority: string) => {
    priorityMutation.mutate({ ticket, newPriority });
  };

  const openThread = (ticket: SupportTicket) => {
    setActiveTicket(ticket);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    replyMutation.mutate({ ticketId: activeTicket.id, message: replyText.trim() });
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
          onClick={() => void ticketsQuery.refetch()}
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
      <BizPosTicketTable<SupportTicket>
        loading={loading}
        tickets={tickets}
        statuses={TICKET_STATUSES}
        priorities={TICKET_PRIORITIES}
        getStatusClass={getStatusClass}
        getPriorityClass={getPriorityClass}
        onPriorityChange={handlePriorityChange}
        onStatusChange={handleStatusChange}
        onOpenThread={openThread}
        page={page}
        limit={limit}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={setPage}
      />

      {/* Threaded Conversation Modal */}
      <SupportTicketThreadModal
        ticket={
          activeTicket
            ? {
                id: activeTicket.id,
                ticket_no: activeTicket.ticket_no,
                subject: activeTicket.subject,
                message: activeTicket.message,
                status: activeTicket.status,
                priority: activeTicket.priority,
                created_at: activeTicket.created_at,
                authorLabel: activeTicket.user?.name || "Tenant User",
                tenantLabel: activeTicket.business?.name || "Business",
                attachmentUrls: Array.isArray(activeTicket.attachments)
                  ? activeTicket.attachments
                  : [],
              }
            : null
        }
        replies={threadReplies}
        loadingThread={loadingThread}
        replyText={replyText}
        sendingReply={sendingReply}
        getStatusClass={getStatusClass}
        getPriorityClass={getPriorityClass}
        onReplyTextChange={setReplyText}
        onClose={() => setActiveTicket(null)}
        onSendReply={handleSendReply}
      />
    </div>
  );
}
