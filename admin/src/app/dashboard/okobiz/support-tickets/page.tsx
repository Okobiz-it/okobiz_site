"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  LifeBuoy,
  RefreshCw,
  Search,
  Eye,
  X,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CrmPageHeader, CrmPagination, paginateList } from "@/components/crm/crm-ui";
import { extractOkobizList } from "@/lib/okobiz-normalize";

interface OkobizSupportTicket {
  id?: string;
  _id?: string;
  ticket_number?: string;
  subject?: string;
  title?: string;
  description?: string;
  message?: string;
  status?: string;
  priority?: string;
  category?: string;
  business_name?: string;
  customer_name?: string;
  user_email?: string;
  email?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

function getStatusBadgeClass(status: string): string {
  const s = status.toLowerCase();
  if (s === "open" || s === "new") return "bg-blue-50 text-[#0167D6] border-blue-200";
  if (s === "in_progress" || s === "pending") return "bg-amber-50 text-amber-700 border-amber-200";
  if (s === "resolved" || s === "closed") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
}

export default function OkobizSupportTicketsPage() {
  const [tickets, setTickets] = useState<OkobizSupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTicket, setSelectedTicket] = useState<OkobizSupportTicket | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/okobiz/support-tickets");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setApiError(json.message || "Failed to load support tickets from Okobiz backend");
        setTickets([]);
      } else {
        setTickets(
          extractOkobizList<OkobizSupportTicket>(json.data, [
            "tickets",
            "support_tickets",
            "items",
            "data",
            "results",
          ])
        );
      }
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Network error contacting Okobiz proxy");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      const st = String(t.status || "open").toLowerCase();
      if (statusFilter !== "ALL" && st !== statusFilter) return false;
      if (q) {
        const hay = `${t.ticket_number || ""} ${t.subject || t.title || ""} ${t.business_name || t.customer_name || ""} ${t.user_email || t.email || ""} ${t.description || t.message || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [tickets, search, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const pagination = useMemo(() => paginateList(filtered, currentPage, 20), [filtered, currentPage]);

  const openCount = useMemo(
    () =>
      tickets.filter((t) =>
        ["open", "new", "pending", "in_progress"].includes(String(t.status || "open").toLowerCase())
      ).length,
    [tickets]
  );

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={LifeBuoy}
        title="Okobiz Support Tickets"
        subtitle="Monitor customer and business support tickets synced from the Okobiz Super Admin backend."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadTickets}
            className="h-9 text-xs cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
          </Button>
        }
      />

      {apiError && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Okobiz Backend Connection Notice</div>
            <div className="mt-0.5">{apiError}</div>
          </div>
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Total Tickets
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {tickets.length}
              </div>
            </div>
            <LifeBuoy className="w-5 h-5 text-[#0167D6]" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Open / Active
              </div>
              <div className="text-xl font-bold font-mono text-amber-600 mt-0.5">
                {openCount}
              </div>
            </div>
            <Badge className="bg-amber-50 text-amber-700 border-amber-200 text-[10px]">
              Needs Attention
            </Badge>
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Resolved / Closed
              </div>
              <div className="text-xl font-bold font-mono text-emerald-600 mt-0.5">
                {tickets.length - openCount}
              </div>
            </div>
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
              Completed
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by ticket #, subject, business, or email..."
            className="pl-9 h-9 text-xs bg-white dark:bg-slate-900"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs font-medium"
        >
          <option value="ALL">All Statuses</option>
          <option value="open">Open</option>
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Ticket &amp; Subject</th>
                <th className="py-3 px-3">Business / Requester</th>
                <th className="py-3 px-3">Priority</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Created</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Loading support tickets...
                  </td>
                </tr>
              ) : pagination.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No support tickets found.
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((t, idx) => {
                  const id = String(t.id || t._id || idx);
                  const st = String(t.status || "open");
                  return (
                    <tr key={id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4">
                        <div className="font-mono text-[10px] font-bold text-[#0167D6]">
                          {String(t.ticket_number || `#${id.slice(-6)}`)}
                        </div>
                        <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                          {String(t.subject || t.title || "Support Request")}
                        </div>
                        {(t.description || t.message) && (
                          <div className="text-[11px] text-slate-500 line-clamp-1 max-w-md">
                            {String(t.description || t.message)}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {String(t.business_name || t.customer_name || "—")}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {String(t.user_email || t.email || "")}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge className="text-[10px] bg-slate-100 text-slate-700 border-0 capitalize">
                          {String(t.priority || "normal")}
                        </Badge>
                      </td>
                      <td className="py-3 px-3">
                        <Badge className={`text-[10px] capitalize ${getStatusBadgeClass(st)}`}>
                          {st.replace(/_/g, " ")}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        {t.created_at ? new Date(String(t.created_at)).toLocaleDateString() : "—"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedTicket(t)}
                          className="h-7 w-7 text-slate-500 hover:text-[#0167D6] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <CrmPagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          startIndex={pagination.startIndex}
          endIndex={pagination.endIndex}
          itemLabel="tickets"
          onPageChange={setCurrentPage}
        />
      </Card>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="font-mono text-[10px] font-bold text-[#0167D6]">
                  {String(selectedTicket.ticket_number || selectedTicket.id || selectedTicket._id || "")}
                </span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {String(selectedTicket.subject || selectedTicket.title || "Support Ticket")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              <div className="flex flex-wrap gap-2">
                <Badge className={`capitalize ${getStatusBadgeClass(String(selectedTicket.status || "open"))}`}>
                  {String(selectedTicket.status || "open").replace(/_/g, " ")}
                </Badge>
                <Badge className="bg-slate-100 text-slate-700 border-0 capitalize">
                  Priority: {String(selectedTicket.priority || "normal")}
                </Badge>
                {selectedTicket.category && (
                  <Badge className="bg-blue-50 text-[#0167D6] border-blue-200 capitalize">
                    {String(selectedTicket.category)}
                  </Badge>
                )}
              </div>
              <div className="text-slate-600 dark:text-slate-300">
                <div>
                  <strong>Business / Customer:</strong>{" "}
                  {String(selectedTicket.business_name || selectedTicket.customer_name || "—")}
                </div>
                { (selectedTicket.user_email || selectedTicket.email) && (
                  <div>
                    <strong>Email:</strong> {String(selectedTicket.user_email || selectedTicket.email)}
                  </div>
                )}
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-relaxed">
                {String(selectedTicket.description || selectedTicket.message || "No description provided.")}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
