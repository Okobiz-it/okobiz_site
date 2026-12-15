"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  MessagesSquare,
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
import { CrmAvatar, CrmPageHeader, CrmPagination, paginateList } from "@/components/crm/crm-ui";
import { extractOkobizList } from "@/lib/okobiz-normalize";

interface ChatMessage {
  id?: string;
  sender?: string;
  sender_type?: string;
  message?: string;
  text?: string;
  content?: string;
  created_at?: string;
}

interface OkobizChatSession {
  id?: string;
  _id?: string;
  session_id?: string;
  visitor_name?: string;
  customer_name?: string;
  business_name?: string;
  visitor_email?: string;
  email?: string;
  phone?: string;
  status?: string;
  last_message?: string;
  message_count?: number;
  messages?: ChatMessage[];
  created_at?: string;
  updated_at?: string;
  [key: string]: unknown;
}

export default function OkobizLiveChatPage() {
  const [sessions, setSessions] = useState<OkobizChatSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSession, setSelectedSession] = useState<OkobizChatSession | null>(null);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch("/api/okobiz/live-chat/sessions");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setApiError(json.message || "Failed to load live chat sessions from Okobiz backend");
        setSessions([]);
      } else {
        setSessions(
          extractOkobizList<OkobizChatSession>(json.data, [
            "sessions",
            "chat_sessions",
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
    loadSessions();
  }, [loadSessions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sessions.filter((s) => {
      const st = String(s.status || "active").toLowerCase();
      if (statusFilter !== "ALL" && st !== statusFilter) return false;
      if (q) {
        const hay = `${s.visitor_name || s.customer_name || ""} ${s.business_name || ""} ${s.visitor_email || s.email || ""} ${s.phone || ""} ${s.last_message || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sessions, search, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const pagination = useMemo(() => paginateList(filtered, currentPage, 20), [filtered, currentPage]);

  const activeCount = useMemo(
    () =>
      sessions.filter((s) =>
        ["active", "open", "waiting"].includes(String(s.status || "active").toLowerCase())
      ).length,
    [sessions]
  );

  return (
    <div className="space-y-5 w-full">
      <CrmPageHeader
        icon={MessagesSquare}
        title="Okobiz Live Chat Enquiries"
        subtitle="View live chat enquiry sessions and visitor transcripts from the Okobiz Super Admin backend."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={loadSessions}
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
                Total Chat Sessions
              </div>
              <div className="text-xl font-bold font-mono text-slate-900 dark:text-white mt-0.5">
                {sessions.length}
              </div>
            </div>
            <MessagesSquare className="w-5 h-5 text-[#0167D6]" />
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Active / Open Chats
              </div>
              <div className="text-xl font-bold font-mono text-emerald-600 mt-0.5">
                {activeCount}
              </div>
            </div>
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]">
              Live
            </Badge>
          </CardContent>
        </Card>
        <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Closed / Archived
              </div>
              <div className="text-xl font-bold font-mono text-slate-700 dark:text-slate-300 mt-0.5">
                {sessions.length - activeCount}
              </div>
            </div>
            <Badge className="bg-slate-100 text-slate-600 border-0 text-[10px]">
              History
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
            placeholder="Search visitor, business, email, or message..."
            className="pl-9 h-9 text-xs bg-white dark:bg-slate-900"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-xs font-medium"
        >
          <option value="ALL">All Statuses</option>
          <option value="active">Active</option>
          <option value="open">Open</option>
          <option value="waiting">Waiting</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Sessions Table */}
      <Card className="border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50/90 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Visitor / Business</th>
                <th className="py-3 px-3">Contact</th>
                <th className="py-3 px-3">Last Message</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Updated</th>
                <th className="py-3 px-4 text-right">Transcript</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Loading live chat sessions...
                  </td>
                </tr>
              ) : pagination.pageItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    No live chat enquiries found.
                  </td>
                </tr>
              ) : (
                pagination.pageItems.map((s, idx) => {
                  const id = String(s.id || s._id || s.session_id || idx);
                  const displayName = String(
                    s.visitor_name || s.customer_name || s.business_name || "Visitor"
                  );
                  const st = String(s.status || "active");
                  return (
                    <tr key={id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <CrmAvatar name={displayName} size="sm" tone="blue" />
                          <div>
                            <div className="font-bold text-slate-900 dark:text-white">
                              {displayName}
                            </div>
                            {s.business_name && s.visitor_name && (
                              <div className="text-[11px] text-slate-400">
                                {String(s.business_name)}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                        <div>{String(s.visitor_email || s.email || "—")}</div>
                        {s.phone && <div className="text-[10px] text-slate-400">{String(s.phone)}</div>}
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-slate-700 dark:text-slate-300 line-clamp-1 max-w-xs">
                          {String(s.last_message || "—")}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <Badge
                          className={`text-[10px] capitalize ${
                            ["active", "open"].includes(st.toLowerCase())
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {st}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        {s.updated_at || s.created_at
                          ? new Date(String(s.updated_at || s.created_at)).toLocaleString()
                          : "—"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedSession(s)}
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
          itemLabel="sessions"
          onPageChange={setCurrentPage}
        />
      </Card>

      {/* Transcript Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  {String(
                    selectedSession.visitor_name ||
                      selectedSession.customer_name ||
                      "Chat Session"
                  )}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {String(selectedSession.visitor_email || selectedSession.email || "")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-2.5 text-xs overflow-y-auto">
              {Array.isArray(selectedSession.messages) && selectedSession.messages.length > 0 ? (
                selectedSession.messages.map((m, i) => (
                  <div
                    key={m.id || i}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                      <span className="font-bold text-slate-700 dark:text-slate-300 capitalize">
                        {String(m.sender || m.sender_type || "Participant")}
                      </span>
                      <span>
                        {m.created_at ? new Date(String(m.created_at)).toLocaleString() : ""}
                      </span>
                    </div>
                    <div className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                      {String(m.message || m.text || m.content || "")}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300">
                  <div>
                    <strong>Last Message:</strong>{" "}
                    {String(selectedSession.last_message || "No transcript messages available.")}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
