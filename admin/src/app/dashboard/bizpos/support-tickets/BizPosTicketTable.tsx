"use client";

import React from "react";
import { Store, User, Bug, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CrmPagination } from "@/components/crm/crm-ui";

export interface BizPosTicketRow {
  id: number | string;
  ticket_no?: string;
  subject?: string;
  message?: string;
  category?: string;
  priority?: string;
  status?: string;
  unread_count?: number;
  created_at?: string;
  updated_at?: string;
  _count?: { replies?: number };
  replies?: Array<{ id?: number | string }>;
  business?: { name?: string; contact_number?: string } | null;
  user?: { name?: string; email?: string } | null;
}

interface BizPosTicketTableProps<T extends BizPosTicketRow = BizPosTicketRow> {
  loading: boolean;
  tickets: T[];
  statuses: readonly string[];
  priorities: readonly string[];
  getStatusClass: (status?: string) => string;
  getPriorityClass: (priority?: string) => string;
  onPriorityChange: (ticket: T, priority: string) => void;
  onStatusChange: (ticket: T, status: string) => void;
  onOpenThread: (ticket: T) => void;
  page: number;
  limit: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

export default function BizPosTicketTable<T extends BizPosTicketRow = BizPosTicketRow>({
  loading,
  tickets,
  statuses,
  priorities,
  getStatusClass,
  getPriorityClass,
  onPriorityChange,
  onStatusChange,
  onOpenThread,
  page,
  limit,
  totalPages,
  totalItems,
  onPageChange,
}: BizPosTicketTableProps<T>) {
  return (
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
                        onChange={(e) => onPriorityChange(t, e.target.value)}
                        className={`h-7 rounded-full border px-2 text-[10px] font-bold cursor-pointer ${getPriorityClass(
                          t.priority
                        )}`}
                      >
                        {priorities.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={String(t.status || "PENDING").toUpperCase()}
                        onChange={(e) => onStatusChange(t, e.target.value)}
                        className={`h-7 rounded-lg border px-2 text-[11px] font-semibold cursor-pointer ${getStatusClass(
                          t.status
                        )}`}
                      >
                        {statuses.map((s) => (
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
                          onClick={() => onOpenThread(t)}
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
        onPageChange={onPageChange}
      />
    </Card>
  );
}
