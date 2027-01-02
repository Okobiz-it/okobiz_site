"use client";

import React, { useEffect, useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Headphones,
  RefreshCw,
  Search,
  AlertCircle,
  Layers,
  Clock,
  CheckCircle2,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { toast } from "@/lib/utils/toast";
import { paginateList } from "@/components/crm/crm-ui";
import { apiJson, queryKeys } from "@/lib/utils/query-client";
import SupportTicketThreadModal from "@/components/platform-shared/SupportTicketThreadModal";
import RestobizTicketTable, { type RestobizTicketRow } from "./RestobizTicketTable";

interface TicketAttachment {
  url: string;
  name?: string;
  size?: number;
  type?: string;
}

interface SupportTicket extends RestobizTicketRow {
  attachments?: Array<TicketAttachment | string>;
}

interface TicketReply {
  _id?: string;
  id?: string;
  sender_type?: string;
  message?: string;
  created_at?: string;
}

interface RestaurantOption {
  _id: string;
  name: string;
  email?: string;
}

const TICKET_STATUSES = ["PENDING", "CHECKING", "WORKING", "TESTING", "SOLVED", "CLOSED"] as const;
const TICKET_CATEGORIES = ["BUG", "FEATURE", "QUERY"] as const;
const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;

function getPriorityClass(priority?: string): string {
  const p = String(priority || "").toUpperCase();
  if (p === "URGENT") return "bg-red-50 text-red-700 border-red-200";
  if (p === "HIGH") return "bg-amber-50 text-amber-800 border-amber-200";
  if (p === "MEDIUM") return "bg-blue-50 text-[#0167D6] border-blue-200";
  return "bg-slate-100 text-slate-600 border-slate-200";
}

function getStatusClass(status?: string): string {
  const s = String(status || "").toUpperCase();
  if (s === "SOLVED" || s === "CLOSED") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (s === "WORKING" || s === "TESTING") return "bg-blue-50 text-[#0167D6] border-blue-200";
  if (s === "CHECKING") return "bg-indigo-50 text-indigo-700 border-indigo-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

export default function RestobizSupportTicketsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [restaurantFilter, setRestaurantFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const [activeTicket, setActiveTicket] = useState<SupportTicket | null>(null);
  const [replyText, setReplyText] = useState("");

  const filterParams = useMemo(
    () => ({ restaurantFilter, statusFilter, categoryFilter, priorityFilter, search: search.trim() }),
    [restaurantFilter, statusFilter, categoryFilter, priorityFilter, search]
  );

  const statsQuery = useQuery({
    queryKey: queryKeys.restobiz.ticketsStats(),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: { totalTickets?: number; pending?: number; inProgress?: number; solved?: number };
      }>("/api/restobiz/support-tickets/stats"),
  });

  const restaurantsQuery = useQuery({
    queryKey: queryKeys.restobiz.ticketRestaurants(),
    queryFn: () =>
      apiJson<{ success: boolean; data?: RestaurantOption[] }>(
        "/api/restobiz/support-tickets/restaurants"
      ),
  });

  const ticketsQuery = useQuery({
    queryKey: queryKeys.restobiz.tickets(filterParams),
    queryFn: async () => {
      const params = new URLSearchParams();
      if (restaurantFilter !== "ALL") params.set("restaurant_id", restaurantFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      if (priorityFilter !== "ALL") params.set("priority", priorityFilter);
      if (search.trim()) params.set("search", search.trim());
      return apiJson<{ success: boolean; data?: SupportTicket[] }>(
        `/api/restobiz/support-tickets?${params.toString()}`
      );
    },
    placeholderData: keepPreviousData,
  });

  const threadQuery = useQuery({
    queryKey: queryKeys.restobiz.ticketDetail(activeTicket?._id ?? ""),
    queryFn: () =>
      apiJson<{
        success: boolean;
        data?: { ticket?: SupportTicket; replies?: TicketReply[] };
      }>(`/api/restobiz/support-tickets/${encodeURIComponent(activeTicket!._id)}`),
    enabled: Boolean(activeTicket?._id),
  });

  const tickets = Array.isArray(ticketsQuery.data?.data) ? ticketsQuery.data.data : [];
  const stats = statsQuery.data?.data ?? {};
  const restaurants = Array.isArray(restaurantsQuery.data?.data) ? restaurantsQuery.data.data : [];
  const activeReplies = (threadQuery.data?.data?.replies ?? []).map((r) => ({
    id: r._id || r.id,
    sender_type: r.sender_type,
    message: r.message,
    created_at: r.created_at,
  }));
  const loading = ticketsQuery.isLoading || (ticketsQuery.isFetching && !ticketsQuery.data);
  const loadingThread = threadQuery.isFetching && !threadQuery.data;
  const apiError = ticketsQuery.error instanceof Error ? ticketsQuery.error.message : null;

  useEffect(() => {
    setPage(1);
  }, [restaurantFilter, statusFilter, categoryFilter, priorityFilter, search]);

  const pagination = useMemo(() => paginateList(tickets, page, 20), [tickets, page]);

  const statusMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: { status?: string; priority?: string } }) =>
      apiJson<{ success: boolean; message?: string }>(
        `/api/restobiz/support-tickets/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      ),
    onSuccess: (json, { id, body }) => {
      toast.success(json.message || "Ticket updated");
      if (activeTicket && activeTicket._id === id) {
        setActiveTicket({ ...activeTicket, ...body });
      }
      void queryClient.invalidateQueries({ queryKey: ["restobiz", "tickets"] });
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.ticketDetail(id) });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to update ticket");
    },
  });

  const replyMutation = useMutation({
    mutationFn: ({ id, message }: { id: string; message: string }) =>
      apiJson<{ success: boolean; message?: string }>(
        `/api/restobiz/support-tickets/${encodeURIComponent(id)}/replies`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, attachments: [] }),
        }
      ),
    onSuccess: (json, { id }) => {
      toast.success(json.message || "Reply sent");
      setReplyText("");
      void queryClient.invalidateQueries({ queryKey: queryKeys.restobiz.ticketDetail(id) });
      void queryClient.invalidateQueries({ queryKey: ["restobiz", "tickets"] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Failed to send reply");
    },
  });

  const kpiCards = [
    { key: "ALL", label: "ALL TICKETS", value: stats.totalTickets ?? tickets.length, color: "text-slate-900 dark:text-white", icon: Layers },
    { key: "PENDING", label: "PENDING", value: stats.pending ?? 0, color: "text-amber-600", icon: Clock },
    { key: "WORKING", label: "IN PROGRESS", value: stats.inProgress ?? 0, color: "text-[#0167D6]", icon: Wrench },
    { key: "SOLVED", label: "SOLVED", value: stats.solved ?? 0, color: "text-emerald-600", icon: CheckCircle2 },
  ];

  const attachmentUrls = useMemo(() => {
    if (!activeTicket || !Array.isArray(activeTicket.attachments)) return [];
    return activeTicket.attachments
      .map((a) => (typeof a === "string" ? a : a?.url))
      .filter((u): u is string => Boolean(u));
  }, [activeTicket]);

  return (
    <div className="space-y-5 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-xl p-5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0167D6] border border-blue-200 flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Restobiz Support Tickets
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Manage bug reports, feature requests, and queries from all restaurant tenants.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            void ticketsQuery.refetch();
            void statsQuery.refetch();
            void restaurantsQuery.refetch();
            if (activeTicket?._id) void threadQuery.refetch();
          }}
          className="h-9 text-xs cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
        </Button>
      </div>

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Restobiz Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          const active = statusFilter === c.key;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => setStatusFilter(c.key)}
              className={`text-left p-4 rounded-xl border transition cursor-pointer bg-white dark:bg-slate-900 ${
                active ? "border-[#0167D6] ring-1 ring-[#0167D6]/30" : "border-slate-200/90 dark:border-slate-800 hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500">
                <span>{c.label}</span>
                <Icon className="w-4 h-4 text-slate-400" />
              </div>
              <div className={`text-2xl font-bold font-mono mt-1.5 ${c.color}`}>{c.value}</div>
            </button>
          );
        })}
      </div>

      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ticket #, subject, message..."
              className="pl-9 h-9 text-xs bg-white dark:bg-slate-950"
            />
          </div>
          <select
            value={restaurantFilter}
            onChange={(e) => setRestaurantFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium"
          >
            <option value="ALL">All Restaurants</option>
            {restaurants.map((r) => (
              <option key={r._id} value={r._id}>
                {r.name} {r.email ? `(${r.email})` : ""}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium"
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
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium"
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
            className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-2.5 text-xs font-medium"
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

      <RestobizTicketTable<SupportTicket>
        loading={loading}
        items={pagination.pageItems}
        statuses={TICKET_STATUSES}
        priorities={TICKET_PRIORITIES}
        getStatusClass={getStatusClass}
        getPriorityClass={getPriorityClass}
        onStatusChange={(ticket, status) => statusMutation.mutate({ id: ticket._id, body: { status } })}
        onPriorityChange={(ticket, priority) => statusMutation.mutate({ id: ticket._id, body: { priority } })}
        onOpenThread={(ticket) => {
          setReplyText("");
          setActiveTicket(ticket);
        }}
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        startIndex={pagination.startIndex}
        endIndex={pagination.endIndex}
        onPageChange={setPage}
      />

      <SupportTicketThreadModal
        ticket={
          activeTicket
            ? {
                id: activeTicket._id,
                ticket_no: activeTicket.ticket_no,
                subject: activeTicket.subject,
                message: activeTicket.message,
                status: activeTicket.status,
                priority: activeTicket.priority,
                created_at: activeTicket.created_at,
                authorLabel: activeTicket.user_id?.name || "Restaurant User",
                tenantLabel: activeTicket.restaurant_id?.name || "Restaurant",
                attachmentUrls,
              }
            : null
        }
        replies={activeReplies}
        loadingThread={loadingThread}
        replyText={replyText}
        sendingReply={replyMutation.isPending}
        getStatusClass={getStatusClass}
        getPriorityClass={getPriorityClass}
        onReplyTextChange={setReplyText}
        onClose={() => {
          setReplyText("");
          setActiveTicket(null);
        }}
        onSendReply={(e) => {
          e.preventDefault();
          if (!activeTicket || !replyText.trim()) return;
          replyMutation.mutate({ id: activeTicket._id, message: replyText.trim() });
        }}
      />
    </div>
  );
}
