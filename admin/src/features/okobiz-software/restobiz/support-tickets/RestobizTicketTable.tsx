"use client";

import React from "react";
import { Store, User, Bug, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CrmPagination } from "@/components/crm/crm-ui";

export interface RestobizTicketRow {
  _id: string;
  ticket_no?: string;
  subject?: string;
  message?: string;
  category?: string;
  priority?: string;
  status?: string;
  is_admin_read?: boolean;
  created_at?: string;
  updated_at?: string;
  restaurant_id?: { _id?: string; name?: string; contact_number?: string; email?: string } | null;
  user_id?: { _id?: string; name?: string; email?: string } | null;
}

interface RestobizTicketTableProps<T extends RestobizTicketRow = RestobizTicketRow> {
  loading: boolean;
  items: T[];
  statuses: readonly string[];
  priorities: readonly string[];
  getStatusClass: (status?: string) => string;
  getPriorityClass: (priority?: string) => string;
  onStatusChange: (ticket: T, status: string) => void;
  onPriorityChange: (ticket: T, priority: string) => void;
  onOpenThread: (ticket: T) => void;
  currentPage: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
}

export default function RestobizTicketTable<T extends RestobizTicketRow = RestobizTicketRow>({
  loading,
  items,
  statuses,
  priorities,
  getStatusClass,
  getPriorityClass,
  onStatusChange,
  onPriorityChange,
  onOpenThread,
  currentPage,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  onPageChange,
}: RestobizTicketTableProps<T>) {
  return (
    <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-600">
            <tr>
              <th className="py-3 px-4">Ticket No</th>
              <th className="py-3 px-3">Restaurant</th>
              <th className="py-3 px-3">User</th>
              <th className="py-3 px-3">Subject</th>
              <th className="py-3 px-3">Category</th>
              <th className="py-3 px-3">Priority</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Updated</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={9} className="py-10 text-center text-slate-500">
                  Loading support tickets...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-10 text-center text-slate-500">
                  No support tickets found matching your filters.
                </td>
              </tr>
            ) : (
              items.map((t) => (
                <tr key={t._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      {!t.is_admin_read && (
                        <span className="w-2 h-2 rounded-full bg-[#0167D6]" title="Unread" />
                      )}
                      {t.ticket_no || t._id.slice(-6)}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                      <Store className="w-3.5 h-3.5 text-slate-400" />
                      {t.restaurant_id?.name || "—"}
                    </div>
                    {t.restaurant_id?.contact_number && (
                      <div className="text-[10px] font-mono text-slate-500">
                        {t.restaurant_id.contact_number}
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1">
                      <User className="w-3 h-3 text-slate-400" />
                      {t.user_id?.name || "—"}
                    </div>
                    {t.user_id?.email && (
                      <div className="text-[10px] text-slate-500">{t.user_id.email}</div>
                    )}
                  </td>
                  <td className="py-3 px-3 max-w-[220px]">
                    <div className="font-semibold text-slate-900 dark:text-white truncate">
                      {t.subject || "Support Request"}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">{t.message || ""}</div>
                  </td>
                  <td className="py-3 px-3">
                    <Badge className="bg-slate-100 text-slate-700 border-slate-200 text-[10px] font-semibold inline-flex items-center gap-1">
                      {t.category === "BUG" && <Bug className="w-3 h-3 text-red-500" />}
                      {t.category || "QUERY"}
                    </Badge>
                  </td>
                  <td className="py-3 px-3">
                    <select
                      value={t.priority || "MEDIUM"}
                      onChange={(e) => onPriorityChange(t, e.target.value)}
                      className={`h-7 rounded-md border px-2 text-[10px] font-bold cursor-pointer ${getPriorityClass(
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
                      value={t.status || "PENDING"}
                      onChange={(e) => onStatusChange(t, e.target.value)}
                      className={`h-7 rounded-md border px-2 text-[10px] font-bold cursor-pointer ${getStatusClass(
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
                  <td className="py-3 px-3 text-[11px] text-slate-500 whitespace-nowrap">
                    {t.updated_at || t.created_at
                      ? new Date(t.updated_at || t.created_at || "").toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => onOpenThread(t)}
                      className="h-7 px-2.5 text-[11px] border-blue-200 text-[#0167D6] hover:bg-blue-50 cursor-pointer"
                    >
                      <MessageSquare className="w-3 h-3 mr-1" /> Open
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <CrmPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        startIndex={startIndex}
        endIndex={endIndex}
        itemLabel="tickets"
        onPageChange={onPageChange}
      />
    </Card>
  );
}
