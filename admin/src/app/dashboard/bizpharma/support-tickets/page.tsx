"use client";

import React, { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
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
import { toast } from "@/lib/utils/toast";
import { CrmPagination, paginateList } from "@/components/crm/crm-ui";
import SupportTicketThreadModal from "@/components/biz-shared/SupportTicketThreadModal";
import BizPharmaTicketTable from "./BizPharmaTicketTable";

interface AttachmentItem {
  url: string;
  type?: string;
}

interface TicketReply {
  id: number | string;
  ticket_id?: number | string;
  sender_id?: string;
  sender_type?: string;
  message: string;
  attachments?: Array<AttachmentItem | string> | null;
  created_at?: string;
}

interface SupportTicket {
  id: number | string;
  ticket_no?: string;
  business_id?: string;
  subject: string;
  message: string;
  category?: string;
  priority?: string;
  status: string;
  attachments?: Array<AttachmentItem | string> | null;
  unread_count?: number;
  reply_count?: number;
  tenant?: { id?: string; name?: string; phone?: string; email?: string } | null;
  creator?: { id?: string; name?: string; email?: string; phone?: string } | null;
  updated_at?: string;
  created_at?: string;
}

const TICKET_STATUSES = ["PENDING", "CHECKING", "WORKING", "TESTING", "SOLVED", "CLOSED"];
const TICKET_CATEGORIES = ["BUG", "FEATURE", "QUERY"];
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
  if (s === "WORKING" || s === "TESTING") {
    return "bg-blue-50 text-[#0167D6] border-blue-200";
  }
  if (s === "CHECKING") {
    return "bg-indigo-50 text-indigo-700 border-indigo-200";
  }
  return "bg-amber-50 text-amber-700 border-amber-200";
}

export default function BizPharmaSupportTicketsPage() {
  const queryClient = useQueryClient();
  const [tenantMap, setTenantMap] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState("");
  const [tenantFilter, setTenantFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Thread Modal
  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState("");

  const filterParams = useMemo(
    () => ({
      tenantFilter,
      statusFilter,
      categoryFilter,
      priorityFilter,
      search: search.trim(),
    }),
    [tenantFilter, statusFilter, categoryFilter, priorityFilter, search]
  );

  const ticketsQuery = useQuery({
    queryKey: queryKeys.bizpharma.tickets(filterParams),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (tenantFilter !== "ALL") params.set("business_id", tenantFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      if (priorityFilter !== "ALL") params.set("priority", priorityFilter);
      if (search.trim()) params.set("search", search.trim());
      return apiJson<{
        success: boolean;
        data?: {
          tickets?: SupportTicket[];
          metrics?: { all?: number; pending?: number; checking?: number; working?: number; solved?: number };
        };
      }>(`/api/bizpharma/support-tickets?${params.toString()}`);
    },
    placeholderData: keepPreviousData,
  });

  const tickets = ticketsQuery.data?.data?.tickets ?? [];
  const metrics = ticketsQuery.data?.data?.metrics ?? {};
  const loading = ticketsQuery.isLoading || (ticketsQuery.isFetching && !ticketsQuery.data);
  const apiError = ticketsQuery.error instanceof Error ? ticketsQuery.error.message : null;

  useEffect(() => {
    if (tickets.length === 0) return;
    setTenantMap((prev) => {
      const next = { ...prev };
      let changed = false;
      for (const t of tickets) {
        const bid = t.business_id || t.tenant?.id;
        const bname = t.tenant?.name;
        if (bid && bname && next[bid] !== bname) {
          next[bid] = bname;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [tickets]);

  const threadQuery = useQuery({
    queryKey: queryKeys.bizpharma.ticketDetail(activeTicket?.id ?? ""),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: {
          ticket?: SupportTicket;
          tenant?: SupportTicket["tenant"];
          creator?: SupportTicket["creator"];
          replies?: TicketReply[];
        };
      }>(`/api/bizpharma/support-tickets/${encodeURIComponent(String(activeTicket!.id))}`),
    enabled: Boolean(activeTicket?.id),
  });

  const activeReplies = threadQuery.data?.data?.replies ?? [];
  const loadingThread = threadQuery.isFetching && !threadQuery.data;

  useEffect(() => {
    if (activeTicket && threadQuery.data?.data?.ticket) {
      const tObj = threadQuery.data.data.ticket;
      setActiveTicket((prev) =>
        prev && prev.id === activeTicket.id
          ? {
              ...prev,
              ...tObj,
              tenant: threadQuery.data!.data!.tenant || prev.tenant,
              creator: threadQuery.data!.data!.creator || prev.creator,
            }
          : prev
      );
    }
  }, [threadQuery.data, activeTicket?.id]);

  useEffect(() => {
    setPage(1);
  }, [tenantFilter, statusFilter, categoryFilter, priorityFilter, search]);

  const pagination = useMemo(() => paginateList(tickets, page, 20), [tickets, page]);
  const tenantEntries = useMemo(() => Object.entries(tenantMap), [tenantMap]);

  const statusMutation = useMutation({
    mutationFn: ({ ticket, newStatus }: { ticket: SupportTicket; newStatus: string }) =>
      apiJson<{ success: boolean; message?: string }>(
        `/api/bizpharma/support-tickets/${encodeURIComponent(String(ticket.id))}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }
      ),
    onSuccess: (json, { ticket, newStatus }) => {
      toast.success(json.message || `Ticket ${ticket.ticket_no || ticket.id} marked ${newStatus}`);
      if (activeTicket && activeTicket.id === ticket.id) {
        setActiveTicket({ ...activeTicket, status: newStatus });
      }
      void queryClient.invalidateQueries({ queryKey: ["bizpharma", "tickets"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpharma.ticketDetail(ticket.id) });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ ticketId, message }: { ticketId: number | string; message: string }) =>
      apiJson<{ success: boolean; message?: string }>(
        `/api/bizpharma/support-tickets/${encodeURIComponent(String(ticketId))}/replies`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, attachments: [] }),
        }
      ),
    onSuccess: (json, { ticketId }) => {
      toast.success(json.message || "Reply sent");
      setReplyText("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.bizpharma.ticketDetail(ticketId) });
      void queryClient.invalidateQueries({ queryKey: ["bizpharma", "tickets"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to send reply");
    },
  });

  const sendingReply = replyMutation.isPending;

  const handleStatusChange = (ticket: SupportTicket, newStatus: string) => {
    statusMutation.mutate({ ticket, newStatus });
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
      value: metrics.all ?? tickets.length,
      color: "text-slate-900 dark:text-white",
      icon: Layers,
    },
    {
      key: "PENDING",
      label: "PENDING",
      value: metrics.pending ?? 0,
      color: "text-amber-600",
      icon: Clock,
    },
    {
      key: "CHECKING",
      label: "CHECKING",
      value: metrics.checking ?? 0,
      color: "text-[#0167D6]",
      icon: Search,
    },
    {
      key: "WORKING",
      label: "WORKING",
      value: metrics.working ?? 0,
      color: "text-indigo-600",
      icon: Wrench,
    },
    {
      key: "SOLVED",
      label: "SOLVED",
      value: metrics.solved ?? 0,
      color: "text-emerald-600",
      icon: CheckCircle2,
    },
  ];

  const getAttachmentUrl = (att: AttachmentItem | string) =>
    typeof att === "string" ? att : att?.url || "";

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
                BizPharma Support Helpdesk
              </h1>
              <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 text-[10px] font-semibold">
                Platform Multi-Tenant
              </Badge>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Manage support requests, bugs, and feature queries from all pharmacy tenants.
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
            <div className="font-bold">BizPharma Backend Connection Notice</div>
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
              placeholder="Search ticket #, pharmacy, subject..."
              className="pl-9 h-9 text-xs"
            />
          </div>
          <select
            value={tenantFilter}
            onChange={(e) => setTenantFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs"
          >
            <option value="ALL">All Pharmacies</option>
            {tenantEntries.map(([id, name]) => (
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
            {TICKET_CATEGORIES.map((c) => (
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
      <BizPharmaTicketTable<SupportTicket>
        loading={loading}
        pageItems={pagination.pageItems}
        statuses={TICKET_STATUSES}
        getStatusClass={getStatusClass}
        getPriorityClass={getPriorityClass}
        onStatusChange={handleStatusChange}
        onOpenThread={openThread}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        startIndex={pagination.startIndex}
        endIndex={pagination.endIndex}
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
                authorLabel: activeTicket.creator?.name || "Pharmacy User",
                tenantLabel: activeTicket.tenant?.name || "Pharmacy",
                attachmentUrls: Array.isArray(activeTicket.attachments)
                  ? activeTicket.attachments
                      .map((att) => getAttachmentUrl(att))
                      .filter((u): u is string => Boolean(u))
                  : [],
              }
            : null
        }
        replies={activeReplies}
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
